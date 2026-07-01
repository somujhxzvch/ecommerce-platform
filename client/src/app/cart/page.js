'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { useState, useEffect } from 'react';
import { Trash2, ShoppingCart, Tag, X, ArrowRight, ArrowLeft } from 'lucide-react';
import { removeFromCart, updateQuantity, applyCoupon, removeCoupon, clearCartErrors } from '../../redux/cartSlice';
import { useToast } from '../../components/Toast';

export default function Cart() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const { cartItems, coupon, itemsPrice, shippingPrice, taxPrice, discountPrice, totalPrice, loading, error, success } = useSelector(
    (state) => state.cart
  );
  const { userInfo } = useSelector((state) => state.auth);

  const [couponCode, setCouponCode] = useState('');

  useEffect(() => {
    if (success && coupon) {
      showToast('Coupon code applied successfully!', 'success');
      setCouponCode('');
      dispatch(clearCartErrors());
    }
    if (error) {
      showToast(error, 'error');
      dispatch(clearCartErrors());
    }
  }, [success, error, coupon, dispatch]);

  const handleQtyChange = (product, selectedVariant, currentQty, amount, stock) => {
    const nextQty = currentQty + amount;
    if (nextQty >= 1 && nextQty <= stock) {
      dispatch(updateQuantity({ product, selectedVariant, quantity: nextQty }));
    }
  };

  const handleRemove = (product, selectedVariant) => {
    dispatch(removeFromCart({ product, selectedVariant }));
    showToast('Item removed from cart', 'info');
  };

  const handleCouponSubmit = (e) => {
    e.preventDefault();
    if (!couponCode.trim()) {
      showToast('Please enter a coupon code', 'error');
      return;
    }
    dispatch(applyCoupon(couponCode.trim()));
  };

  const handleRemoveCoupon = () => {
    dispatch(removeCoupon());
    showToast('Coupon discount removed', 'info');
  };

  const handleCheckoutRedirect = () => {
    if (!userInfo) {
      showToast('Please sign in to proceed to checkout', 'info');
      router.push('/login?redirect=checkout');
    } else {
      router.push('/checkout');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center mx-auto shadow-sm">
          <ShoppingCart className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Your Shopping Cart is Empty</h2>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">
            Looks like you haven't added anything to your cart yet. Browse our shop for awesome collections.
          </p>
        </div>
        <Link href="/shop" className="btn-gradient inline-flex items-center gap-2 px-8 py-3 rounded-xl font-semibold shadow-md">
          <ArrowLeft className="w-4 h-4" /> Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white mb-8">
        Shopping Cart
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Cart items list */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item, idx) => {
            const variantText = item.selectedVariant && (item.selectedVariant.size || item.selectedVariant.color)
              ? `Variant: ${[item.selectedVariant.color, item.selectedVariant.size].filter(Boolean).join(' / ')}`
              : '';

            return (
              <div
                key={`${item.product}-${idx}`}
                className="flex flex-col sm:flex-row items-center justify-between bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-4 rounded-2xl shadow-sm gap-4"
              >
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="w-20 h-20 bg-slate-50 dark:bg-slate-950 rounded-xl overflow-hidden flex-shrink-0 border border-slate-100 dark:border-slate-850">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <Link
                      href={`/product/${item.product}`}
                      className="font-bold text-sm text-slate-800 dark:text-white hover:text-indigo-600 transition-colors line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    {variantText && (
                      <span className="text-3xs text-slate-400 block font-semibold mt-0.5">{variantText}</span>
                    )}
                    <span className="text-xs font-semibold text-slate-500 block mt-1">Price: ${item.price.toFixed(2)}</span>
                  </div>
                </div>

                {/* Quantity counters */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 border-slate-100 dark:border-slate-800 pt-3 sm:pt-0">
                  <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 bg-slate-50 dark:bg-slate-950">
                    <button
                      onClick={() => handleQtyChange(item.product, item.selectedVariant, item.quantity, -1, item.stock)}
                      className="w-7 h-7 rounded flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 font-bold"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold text-slate-800 dark:text-white px-3">{item.quantity}</span>
                    <button
                      onClick={() => handleQtyChange(item.product, item.selectedVariant, item.quantity, 1, item.stock)}
                      className="w-7 h-7 rounded flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 font-bold"
                    >
                      +
                    </button>
                  </div>

                  <span className="font-bold text-sm text-slate-800 dark:text-white min-w-[70px] text-right">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>

                  <button
                    onClick={() => handleRemove(item.product, item.selectedVariant)}
                    className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/15 transition-all"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
          
          <Link href="/shop" className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" /> Continue Shopping
          </Link>
        </div>

        {/* Order Summary Panel */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-6 rounded-3xl shadow-sm space-y-6">
            <h3 className="font-extrabold text-lg text-slate-800 dark:text-white border-b border-slate-50 dark:border-slate-800 pb-3">
              Order Summary
            </h3>

            <div className="space-y-3 text-sm text-slate-500 font-medium">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-slate-800 dark:text-white font-semibold">${itemsPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Tax (15%)</span>
                <span className="text-slate-800 dark:text-white font-semibold">${taxPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-slate-800 dark:text-white font-semibold">
                  {shippingPrice === 0 ? 'Free' : `$${shippingPrice.toFixed(2)}`}
                </span>
              </div>

              {coupon && (
                <div className="flex justify-between text-green-600 font-bold bg-green-50 dark:bg-green-950/20 p-2.5 rounded-lg border border-green-100 dark:border-green-900/10">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" /> Code: {coupon.code}
                  </span>
                  <span>-${discountPrice.toFixed(2)}</span>
                </div>
              )}
            </div>

            {/* Total */}
            <div className="flex justify-between items-baseline border-t border-slate-50 dark:border-slate-800 pt-4">
              <span className="font-extrabold text-base text-slate-800 dark:text-white">Grand Total</span>
              <span className="font-black text-2xl text-indigo-600 dark:text-indigo-400">${totalPrice.toFixed(2)}</span>
            </div>

            <button
              onClick={handleCheckoutRedirect}
              className="w-full btn-gradient py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg"
            >
              Proceed to Secure Checkout <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Coupon Entry Form */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-3xl shadow-sm space-y-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-white">Apply Discount Coupon</h4>
            {coupon ? (
              <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-950 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                <span className="font-bold text-indigo-600 dark:text-indigo-400">"{coupon.code}" Applied</span>
                <button
                  onClick={handleRemoveCoupon}
                  className="p-1 hover:bg-slate-250 dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleCouponSubmit} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Coupon code (e.g. WELCOME10)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-grow bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-sm transition-colors"
                >
                  Apply
                </button>
              </form>
            )}
            <p className="text-3xs text-slate-400 font-semibold uppercase leading-normal">
              Try entering "WELCOME10" (10% Off) or "SUPER50" ($50 Off) to test the coupon system.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
