'use client';

export function ProductCardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 p-4 flex flex-col h-full space-y-4 animate-pulse">
      <div className="aspect-square bg-slate-200 dark:bg-slate-800 rounded-xl w-full" />
      <div className="space-y-2">
        <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
        <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
      </div>
      <div className="flex justify-between items-center pt-2 border-t border-slate-50 dark:border-slate-850">
        <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
        <div className="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-lg" />
      </div>
    </div>
  );
}

export function ShopGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {[...Array(count)].map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="aspect-square bg-slate-200 dark:bg-slate-800 rounded-2xl w-full" />
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-square bg-slate-200 dark:bg-slate-800 rounded-lg" />
            ))}
          </div>
        </div>
        {/* Info */}
        <div className="space-y-6">
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
          <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
          <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
          <div className="border-t border-b border-slate-100 dark:border-slate-800 py-6 space-y-2">
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full" />
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-5/6" />
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-4/6" />
          </div>
          <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-1/2" />
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 4 }) {
  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-6 animate-pulse">
      <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/5 mb-6" />
      <div className="space-y-4">
        {[...Array(rows)].map((_, r) => (
          <div key={r} className="flex gap-4 border-b border-slate-50 dark:border-slate-850 pb-4">
            {[...Array(cols)].map((_, c) => (
              <div key={c} className="h-5 bg-slate-200 dark:bg-slate-800 rounded flex-1" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
