'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, FileText, ShoppingBag, ArrowRight } from 'lucide-react';
import API from '../../services/api';
import { useToast } from '../../components/Toast';

export default function OrderSuccess() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('id');
  const { showToast } = useToast();

  const handleDownloadInvoice = async () => {
    if (!orderId) return;

    try {
      showToast('Preparing invoice PDF...', 'info');
      
      // Trigger download using direct window/anchor node to handle attachment streams
      const response = await API.get(`/orders/${orderId}/invoice`, {
        responseType: 'blob', // key for file downloads
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `invoice-${orderId.substring(0, 8).toUpperCase()}.pdf`;
      link.click();
      
      showToast('Invoice downloaded successfully!', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to download invoice. Please try again from profile.', 'error');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-8 animate-fadeIn">
      
      {/* Icon checkmark */}
      <div className="relative flex justify-center">
        <div className="absolute inset-0 bg-green-150 dark:bg-green-950/20 rounded-full w-24 h-24 mx-auto animate-ping opacity-25" />
        <div className="relative w-24 h-24 bg-green-50 dark:bg-green-900/30 text-green-500 rounded-full flex items-center justify-center mx-auto border border-green-200">
          <CheckCircle className="w-12 h-12" />
        </div>
      </div>

      <div className="space-y-3">
        <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">Order Placed Successfully!</h1>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          Thank you for your purchase. Your order has been registered and is now being processed by our distribution center.
        </p>
      </div>

      {orderId && (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl max-w-sm mx-auto shadow-sm text-xs font-semibold text-slate-500 flex justify-between items-center">
          <span>Order Reference ID:</span>
          <span className="text-slate-800 dark:text-white font-bold">{orderId}</span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4 max-w-md mx-auto">
        <button
          onClick={handleDownloadInvoice}
          disabled={!orderId}
          className="flex items-center justify-center gap-2 px-6 py-3 border border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400 font-bold rounded-xl hover:bg-indigo-50 dark:hover:bg-slate-850 transition-all text-sm"
        >
          <FileText className="w-4 h-4" /> Download PDF Invoice
        </button>

        <Link
          href="/profile/orders"
          className="btn-gradient flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-white shadow-md text-sm"
        >
          Track My Order <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div>
        <Link href="/shop" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-500 font-semibold transition-colors">
          <ShoppingBag className="w-4 h-4" /> Return to Shop
        </Link>
      </div>

    </div>
  );
}
