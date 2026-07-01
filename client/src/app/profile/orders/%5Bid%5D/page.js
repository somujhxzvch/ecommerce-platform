'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FileText, ArrowLeft, Trash2, CheckCircle, Package, Truck, Gift, RefreshCw } from 'lucide-react';
import { fetchOrderDetails, cancelOrder, clearOrderErrors } from '../../../../redux/orderSlice';
import { useToast } from '../../../../components/Toast';
import API from '../../../../services/api';

export default function OrderDetails({ params }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const { id } = params;
  const { showToast } = useToast();

  const { order, loading, error } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchOrderDetails(id));
  }, [dispatch, id]);

  const handleDownloadInvoice = async () => {
    if (!order) return;

    try {
      showToast('Preparing invoice PDF...', 'info');
      const response = await API.get(`/orders/${id}/invoice`, {
        responseType: 'blob',
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `invoice-${id.substring(0, 8).toUpperCase()}.pdf`;
      link.click();
      
      showToast('Invoice downloaded successfully!', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to download invoice. Please try again.', 'error');
    }
  };

  const handleCancelOrder = () => {
    if (window.confirm('Are you sure you want to cancel this order? This will restore product inventory.')) {
      dispatch(cancelOrder(id))
        .unwrap()
        .then(() => {
          showToast('Order cancelled successfully!', 'success');
          dispatch(fetchOrderDetails(id)); // reload details
        })
        .catch((err) => {
          showToast(err || 'Failed to cancel order', 'error');
        });
    }
  };

  if (loading || !order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4 animate-pulse">
        <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin mx-auto" />
        <p className="text-slate-400 text-sm">Retrieving order shipment logs...</p>
      </div>
    );
  }

  // Tracking index mapping
  const statusSteps = ['Processing', 'Shipped', 'Delivered'];
  const activeIndex = statusSteps.indexOf(order.orderStatus);

  const getStepIcon = (idx) => {
    switch (idx) {
      case 0: return <Gift className="w-5 h-5" />;
      case 1: return <Truck className="w-5 h-5" />;
      default: return <CheckCircle className="w-5 h-5" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fadeIn">
      
      {/* Back button */}
      <div>
        <Link href="/profile/orders" className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-indigo-500 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to My Orders
        </Link>
      </div>

      {/* Header logs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm">
        <div>
          <span className="text-3xs font-extrabold text-slate-400 uppercase tracking-widest">Order Details</span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white mt-1">
            INV-{order._id.toString().substring(0, 8).toUpperCase()}
          </h1>
          <p className="text-xs text-slate-400 font-medium mt-0.5">Placed on {new Date(order.createdAt).toLocaleString()}</p>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          <button
            onClick={handleDownloadInvoice}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 transition-all"
          >
            <FileText className="w-4 h-4" /> Invoice PDF
          </button>

          {order.orderStatus === 'Processing' && (
            <button
              onClick={handleCancelOrder}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 border border-red-200 hover:bg-red-50 dark:border-red-950/20 dark:hover:bg-red-950/30 rounded-xl text-xs font-bold text-red-600 transition-all"
            >
              <Trash2 className="w-4 h-4" /> Cancel Order
            </button>
          )}
        </div>
      </div>

      {/* Tracking timeline */}
      {order.orderStatus !== 'Cancelled' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm">
          <h3 className="font-extrabold text-sm text-slate-800 dark:text-white mb-6 uppercase tracking-wider">Shipment Tracking</h3>
          <div className="flex flex-col sm:flex-row justify-between items-center relative gap-8 sm:gap-4">
            
            {statusSteps.map((step, idx) => {
              const isCompleted = activeIndex >= idx;
              const isActive = activeIndex === idx;

              return (
                <div key={step} className="flex flex-col items-center relative z-10 flex-1 w-full text-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${isCompleted ? 'bg-indigo-600 border-indigo-650 text-white shadow-md' : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-400'}`}>
                    {getStepIcon(idx)}
                  </div>
                  <h4 className={`text-xs font-extrabold mt-3 ${isCompleted ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>{step}</h4>
                  <span className="text-3xs text-slate-400 font-semibold block mt-0.5">
                    {step === 'Delivered' && order.isDelivered && order.deliveredAt
                      ? new Date(order.deliveredAt).toLocaleDateString()
                      : step === 'Processing'
                      ? 'In distribution'
                      : 'Pending logistics'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-red-50 dark:bg-red-950/15 border border-red-200 dark:border-red-950/30 p-6 rounded-3xl shadow-sm text-center space-y-2">
          <Trash2 className="w-8 h-8 text-red-500 mx-auto" />
          <h3 className="font-extrabold text-sm text-red-800 dark:text-red-400 uppercase tracking-wider">Order Cancelled</h3>
          <p className="text-xs text-slate-500">This order was cancelled and inventory stocks were restored.</p>
        </div>
      )}

      {/* Grid: Items & summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        
        {/* Ordered items list */}
        <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
          <h3 className="font-extrabold text-base text-slate-850 dark:text-white border-b border-slate-50 dark:border-slate-800 pb-3 uppercase tracking-wider">
            Order Items
          </h3>

          <div className="divide-y divide-slate-50 dark:divide-slate-850">
            {order.orderItems.map((item, index) => {
              const variantText = item.selectedVariant && (item.selectedVariant.size || item.selectedVariant.color)
                ? `Variant: ${[item.selectedVariant.color, item.selectedVariant.size].filter(Boolean).join(' / ')}`
                : '';

              return (
                <div key={index} className="flex gap-4 py-4 first:pt-0 last:pb-0 items-center text-sm font-semibold text-slate-700 dark:text-slate-200">
                  <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover bg-slate-50 border border-slate-100 dark:border-slate-850 flex-shrink-0" />
                  
                  <div className="flex-grow min-w-0">
                    <Link href={`/product/${item.product}`} className="hover:text-indigo-600 transition-colors truncate block">
                      {item.name}
                    </Link>
                    {variantText && (
                      <span className="text-3xs text-slate-400 block font-semibold mt-0.5">{variantText}</span>
                    )}
                    <span className="text-2xs text-slate-400 block mt-1 font-normal">Qty: {item.quantity} x ${item.price.toFixed(2)}</span>
                  </div>

                  <span className="font-extrabold text-slate-850 dark:text-white">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Checkout detail totals and addresses */}
        <div className="space-y-6">
          
          {/* Shipping & Payment details */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4 text-xs font-semibold text-slate-500">
            <h3 className="font-extrabold text-sm text-slate-850 dark:text-white border-b border-slate-50 dark:border-slate-800 pb-3 uppercase tracking-wider">
              Delivery Details
            </h3>

            <div className="space-y-1">
              <span className="text-3xs text-slate-400 font-bold block uppercase">Shipment Address</span>
              <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-semibold">
                {order.shippingAddress.street}, <br />
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}, <br />
                {order.shippingAddress.country}
              </p>
            </div>

            <div className="space-y-1 pt-2 border-t border-slate-50 dark:border-slate-850">
              <span className="text-3xs text-slate-400 font-bold block uppercase">Transaction Detail</span>
              <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-semibold">
                Gateway: {order.paymentMethod} <br />
                Status: <span className={order.isPaid ? 'text-green-600 font-bold' : 'text-amber-500 font-bold'}>
                  {order.isPaid ? 'Paid & Verified' : 'Pending Cash on Delivery'}
                </span>
                {order.paidAt && (
                  <span className="text-slate-400 text-3xs font-medium block mt-0.5">Paid: {new Date(order.paidAt).toLocaleDateString()}</span>
                )}
              </p>
            </div>
          </div>

          {/* Pricing totals */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4 text-xs font-semibold text-slate-500">
            <h3 className="font-extrabold text-sm text-slate-850 dark:text-white border-b border-slate-50 dark:border-slate-800 pb-3 uppercase tracking-wider">
              Totals Summary
            </h3>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-slate-800 dark:text-white">${order.itemsPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (15%)</span>
                <span className="text-slate-800 dark:text-white">${order.taxPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-slate-800 dark:text-white">${order.shippingPrice.toFixed(2)}</span>
              </div>
              {order.discountPrice > 0 && (
                <div className="flex justify-between text-green-600 font-bold">
                  <span>Discount Applied</span>
                  <span>-${order.discountPrice.toFixed(2)}</span>
                </div>
              )}
              
              <div className="flex justify-between items-baseline pt-3 border-t border-slate-50 dark:border-slate-800 text-slate-800 dark:text-white">
                <span className="text-xs font-extrabold">Grand Total</span>
                <span className="text-base font-black text-indigo-600 dark:text-indigo-400">${order.totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
