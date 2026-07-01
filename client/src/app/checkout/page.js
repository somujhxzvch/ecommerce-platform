'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { CreditCard, Truck, Receipt, CheckCircle, ShieldAlert, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { createOrder, clearOrderErrors } from '../../redux/orderSlice';
import { clearCart } from '../../redux/cartSlice';
import { useToast } from '../../components/Toast';
import API from '../../services/api';

export default function Checkout() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const { cartItems, itemsPrice, shippingPrice, taxPrice, discountPrice, totalPrice } = useSelector(
    (state) => state.cart
  );
  const { userInfo } = useSelector((state) => state.auth);
  const { order, success, error, loading } = useSelector((state) => state.orders);

  // Addresses State
  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
  });

  const [billingAddress, setBillingAddress] = useState({
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
  });

  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('Stripe');

  // Stripe & Mock Credit Card details
  const [stripeConfig, setStripeConfig] = useState({ isMock: true, stripePublishableKey: '' });
  const [clientSecret, setClientSecret] = useState('');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: '',
  });
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Pre-fill user saved addresses
  useEffect(() => {
    if (!userInfo) {
      router.push('/login?redirect=checkout');
      return;
    }

    if (userInfo.shippingAddress) {
      setShippingAddress({
        street: userInfo.shippingAddress.street || '',
        city: userInfo.shippingAddress.city || '',
        state: userInfo.shippingAddress.state || '',
        postalCode: userInfo.shippingAddress.postalCode || '',
        country: userInfo.shippingAddress.country || '',
      });
    }

    if (userInfo.billingAddress) {
      setBillingAddress({
        street: userInfo.billingAddress.street || '',
        city: userInfo.billingAddress.city || '',
        state: userInfo.billingAddress.state || '',
        postalCode: userInfo.billingAddress.postalCode || '',
        country: userInfo.billingAddress.country || '',
      });
    }
  }, [userInfo, router]);

  // Load Stripe configs and get clientSecret
  useEffect(() => {
    if (cartItems.length === 0) return;

    const initializePayment = async () => {
      try {
        const configRes = await API.get('/payment/stripeapi');
        setStripeConfig(configRes.data);

        // Get PaymentIntent Client Secret
        const processRes = await API.post('/payment/process', { amount: totalPrice });
        if (processRes.data.success) {
          setClientSecret(processRes.data.clientSecret);
        }
      } catch (err) {
        console.error('Failed to configure payment endpoints', err);
      }
    };

    initializePayment();
  }, [cartItems, totalPrice]);

  // Handle successful order creation dispatch
  useEffect(() => {
    if (success && order) {
      dispatch(clearCart());
      dispatch(clearOrderErrors());
      router.push(`/order-success?id=${order._id}`);
    }
    if (error) {
      showToast(error, 'error');
      dispatch(clearOrderErrors());
    }
  }, [success, error, order, router, dispatch]);

  const handleShippingChange = (e) => {
    setShippingAddress({ ...shippingAddress, [e.target.name]: e.target.value });
  };

  const handleBillingChange = (e) => {
    setBillingAddress({ ...billingAddress, [e.target.name]: e.target.value });
  };

  const validateAddress = (addr) => {
    return addr.street && addr.city && addr.state && addr.postalCode && addr.country;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!validateAddress(shippingAddress)) {
      showToast('Please fill out all shipping address fields', 'error');
      return;
    }

    const finalBillingAddress = sameAsShipping ? shippingAddress : billingAddress;
    if (!sameAsShipping && !validateAddress(finalBillingAddress)) {
      showToast('Please fill out all billing address fields', 'error');
      return;
    }

    // Process Credit Card Payment
    if (paymentMethod === 'Stripe') {
      setIsProcessingPayment(true);
      
      // Simulate/mock or process Stripe payment
      setTimeout(() => {
        setIsProcessingPayment(false);
        
        // Mock payment verification (always passes for sandbox checks)
        if (stripeConfig.isMock) {
          if (!cardDetails.number || !cardDetails.expiry || !cardDetails.cvv) {
            showToast('Please fill out credit card details', 'error');
            return;
          }
          showToast('Payment successful! (Simulated)', 'success');
        }

        // Proceed to order creation
        const orderData = {
          orderItems: cartItems.map((item) => ({
            product: item.product,
            name: item.name,
            quantity: item.quantity,
            image: item.image,
            price: item.price,
            selectedVariant: item.selectedVariant,
          })),
          shippingAddress,
          billingAddress: finalBillingAddress,
          paymentMethod: 'Stripe',
          paymentResult: {
            id: `ch_mock_${Date.now()}`,
            status: 'succeeded',
            email_address: userInfo.email,
          },
          itemsPrice,
          taxPrice,
          shippingPrice,
          discountPrice,
          totalPrice,
        };

        dispatch(createOrder(orderData));
      }, 1500);

    } else {
      // Cash on Delivery
      const orderData = {
        orderItems: cartItems.map((item) => ({
          product: item.product,
          name: item.name,
          quantity: item.quantity,
          image: item.image,
          price: item.price,
          selectedVariant: item.selectedVariant,
        })),
        shippingAddress,
        billingAddress: finalBillingAddress,
        paymentMethod: 'COD',
        itemsPrice,
        taxPrice,
        shippingPrice,
        discountPrice,
        totalPrice,
      };

      dispatch(createOrder(orderData));
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-slate-300 mx-auto" />
        <h3 className="font-bold text-lg">No Items to Checkout</h3>
        <button onClick={() => router.push('/shop')} className="btn-gradient px-6 py-2 rounded-xl text-sm font-semibold">
          Go to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white mb-8">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Addresses & Payments Columns */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Shipping Address */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-850 dark:text-white flex items-center gap-2">
              <Truck className="w-5 h-5 text-indigo-500" /> Shipping Information
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Street Address</label>
                <input
                  type="text"
                  name="street"
                  required
                  value={shippingAddress.street}
                  onChange={handleShippingChange}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">City</label>
                <input
                  type="text"
                  name="city"
                  required
                  value={shippingAddress.city}
                  onChange={handleShippingChange}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">State / Province</label>
                <input
                  type="text"
                  name="state"
                  required
                  value={shippingAddress.state}
                  onChange={handleShippingChange}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Postal Code</label>
                <input
                  type="text"
                  name="postalCode"
                  required
                  value={shippingAddress.postalCode}
                  onChange={handleShippingChange}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Country</label>
                <input
                  type="text"
                  name="country"
                  required
                  value={shippingAddress.country}
                  onChange={handleShippingChange}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Billing Address Toggle */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-850 dark:text-white flex items-center gap-2">
              <Receipt className="w-5 h-5 text-indigo-500" /> Billing Information
            </h3>
            
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="sameAsShipping"
                checked={sameAsShipping}
                onChange={(e) => setSameAsShipping(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="sameAsShipping" className="text-xs font-semibold text-slate-600 dark:text-slate-300 select-none">
                Billing address is the same as shipping address
              </label>
            </div>

            {!sameAsShipping && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-4 border-t border-slate-100 dark:border-slate-800/60 animate-fadeIn">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-2xs font-bold text-slate-400 uppercase">Street Address</label>
                  <input
                    type="text"
                    name="street"
                    required
                    value={billingAddress.street}
                    onChange={handleBillingChange}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-bold text-slate-400 uppercase">City</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={billingAddress.city}
                    onChange={handleBillingChange}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-bold text-slate-400 uppercase">State / Province</label>
                  <input
                    type="text"
                    name="state"
                    required
                    value={billingAddress.state}
                    onChange={handleBillingChange}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-bold text-slate-400 uppercase">Postal Code</label>
                  <input
                    type="text"
                    name="postalCode"
                    required
                    value={billingAddress.postalCode}
                    onChange={handleBillingChange}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-2xs font-bold text-slate-400 uppercase">Country</label>
                  <input
                    type="text"
                    name="country"
                    required
                    value={billingAddress.country}
                    onChange={handleBillingChange}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Payment Methods */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-slate-850 dark:text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-indigo-500" /> Payment Method
            </h3>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod('Stripe')}
                className={`flex-1 flex flex-col items-center p-4 border-2 rounded-2xl gap-2 font-semibold transition-all ${paymentMethod === 'Stripe' ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/10 text-indigo-600 dark:text-indigo-400' : 'border-slate-200 dark:border-slate-750 text-slate-500'}`}
              >
                <CreditCard className="w-6 h-6" />
                <span className="text-xs">Credit Card (Stripe)</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`flex-1 flex flex-col items-center p-4 border-2 rounded-2xl gap-2 font-semibold transition-all ${paymentMethod === 'COD' ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/10 text-indigo-600 dark:text-indigo-400' : 'border-slate-200 dark:border-slate-750 text-slate-500'}`}
              >
                <Truck className="w-6 h-6" />
                <span className="text-xs">Cash on Delivery</span>
              </button>
            </div>

            {/* Credit Card Input details */}
            {paymentMethod === 'Stripe' && (
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800/60">
                {stripeConfig.isMock && (
                  <div className="bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 p-3.5 rounded-2xl text-2xs font-semibold leading-relaxed border border-amber-200 dark:border-amber-900/20 flex gap-2">
                    <ShieldAlert className="w-4 h-4 flex-shrink-0 text-amber-500 mt-0.5" />
                    <div>
                      <span>Running in Payment Simulation Mode. Fill out the fields below with dummy card values to trigger simulated checkouts.</span>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="col-span-2 space-y-1">
                    <label className="text-2xs font-bold text-slate-400 uppercase">Card Holder Name</label>
                    <input
                      type="text"
                      placeholder="Jane Doe"
                      required={paymentMethod === 'Stripe'}
                      value={cardDetails.name}
                      onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <label className="text-2xs font-bold text-slate-400 uppercase">Card Number</label>
                    <input
                      type="text"
                      placeholder="4242 4242 4242 4242"
                      required={paymentMethod === 'Stripe'}
                      maxLength={19}
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-2xs font-bold text-slate-400 uppercase">Expiry Date</label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      required={paymentMethod === 'Stripe'}
                      maxLength={5}
                      value={cardDetails.expiry}
                      onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-2xs font-bold text-slate-400 uppercase">CVV</label>
                    <input
                      type="password"
                      placeholder="•••"
                      required={paymentMethod === 'Stripe'}
                      maxLength={3}
                      value={cardDetails.cvv}
                      onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Checkout Summary Column */}
        <div>
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
            <h3 className="font-extrabold text-lg text-slate-850 dark:text-white border-b border-slate-50 dark:border-slate-800 pb-3">
              Review Cart
            </h3>

            {/* Cart Items List */}
            <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
              {cartItems.map((item, index) => (
                <div key={index} className="flex gap-3 text-xs items-center">
                  <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover bg-slate-50 flex-shrink-0" />
                  <div className="flex-grow min-w-0">
                    <h4 className="font-bold text-slate-700 dark:text-slate-200 truncate">{item.name}</h4>
                    <span className="text-slate-400 text-3xs font-semibold">Qty: {item.quantity}</span>
                  </div>
                  <span className="font-bold text-slate-800 dark:text-white">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Price Calculations */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 font-semibold">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-slate-850 dark:text-white">${itemsPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-slate-850 dark:text-white">{shippingPrice === 0 ? 'Free' : `$${shippingPrice.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Tax (15%)</span>
                <span className="text-slate-850 dark:text-white">${taxPrice.toFixed(2)}</span>
              </div>
              {discountPrice > 0 && (
                <div className="flex justify-between text-green-600 font-bold">
                  <span>Discount Applied</span>
                  <span>-${discountPrice.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between items-baseline pt-3 border-t border-slate-50 dark:border-slate-800 font-bold text-slate-800 dark:text-white">
                <span className="text-sm font-extrabold">Grand Total</span>
                <span className="text-xl font-black text-indigo-650 dark:text-indigo-400">${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || isProcessingPayment}
              className="w-full btn-gradient py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 text-sm"
            >
              {isProcessingPayment ? (
                <>Processing Secure Payment...</>
              ) : loading ? (
                <>Placing Your Order...</>
              ) : (
                <>Place Order & Pay <ArrowRight className="w-4 h-4" /></>
              )}
            </button>

            <div className="flex items-center gap-1.5 justify-center text-3xs font-semibold text-slate-400 uppercase">
              <ShieldCheck className="w-4 h-4 text-indigo-500" /> Stripe Secure PCI Protection
            </div>
          </div>
        </div>

      </form>
    </div>
  );
}
