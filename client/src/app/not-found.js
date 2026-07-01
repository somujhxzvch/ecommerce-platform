'use client';

import Link from 'next/link';
import { HelpCircle, ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-8 animate-fadeIn">
      
      {/* Icon 404 */}
      <div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-full flex items-center justify-center mx-auto border border-indigo-150 shadow-sm animate-pulse">
        <HelpCircle className="w-12 h-12" />
      </div>

      <div className="space-y-3">
        <h1 className="text-5xl font-black text-slate-800 dark:text-white">404</h1>
        <h2 className="text-xl font-bold text-slate-700 dark:text-slate-200">Page Not Found</h2>
        <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
          The page you are looking for doesn't exist, was renamed, or is temporarily offline. Check the spelling or navigate using the buttons below.
        </p>
      </div>

      <div className="flex gap-4 justify-center max-w-sm mx-auto">
        <Link
          href="/"
          className="btn-gradient flex-1 py-3 rounded-xl font-bold text-white shadow-md text-sm flex items-center justify-center gap-1.5"
        >
          <Home className="w-4 h-4" /> Go Home
        </Link>
        <Link
          href="/shop"
          className="flex-1 py-3 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850 transition-all text-sm flex items-center justify-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Go to Shop
        </Link>
      </div>

    </div>
  );
}
