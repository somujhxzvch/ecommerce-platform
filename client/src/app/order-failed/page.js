'use client';

import Link from 'next/link';
import { XCircle, ShoppingBag, RotateCcw } from 'lucide-react';

export default function OrderFailed() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-8 animate-fadeIn">
      
      {/* Icon failed */}
      <div className="w-24 h-24 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-full flex items-center justify-center mx-auto border border-red-200 shadow-sm">
        <XCircle className="w-12 h-12" />
      </div>

      <div className="space-y-3">
        <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">Payment Transaction Failed</h1>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          We were unable to process your payment. This could be due to incorrect card credentials, insufficient funds, or a network timeout.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4 max-w-sm mx-auto">
        <Link
          href="/checkout"
          className="btn-gradient flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-white shadow-md text-sm"
        >
          <RotateCcw className="w-4 h-4" /> Retry Checkout
        </Link>
        
        <Link
          href="/cart"
          className="flex items-center justify-center gap-2 px-6 py-3 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850 transition-all text-sm"
        >
          View Shopping Cart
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
