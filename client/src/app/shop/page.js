'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams, useRouter } from 'next/navigation';
import { SlidersHorizontal, ArrowUpDown, RefreshCw, Star, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { fetchProducts, fetchCategories } from '../../redux/productSlice';
import ProductCard from '../../components/ProductCard';
import { ShopGridSkeleton } from '../../components/SkeletonLoader';

export default function Shop() {
  const dispatch = useDispatch();
  const searchParams = useSearchParams();
  const router = useRouter();

  const { products, brands, categories, totalProductsCount, pages, currentPage, loading } = useSelector(
    (state) => state.products
  );

  // Read URL search params
  const paramKeyword = searchParams.get('keyword') || '';
  const paramCategory = searchParams.get('category') || '';
  const paramBrand = searchParams.get('brand') || '';
  const paramSort = searchParams.get('sort') || '';
  const paramMinPrice = searchParams.get('minPrice') || '';
  const paramMaxPrice = searchParams.get('maxPrice') || '';
  const paramRatings = searchParams.get('ratings') || '';
  const paramPage = searchParams.get('page') || '1';

  // Filters State
  const [minPrice, setMinPrice] = useState(paramMinPrice);
  const [maxPrice, setMaxPrice] = useState(paramMaxPrice);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      fetchProducts({
        keyword: paramKeyword,
        category: paramCategory,
        brand: paramBrand,
        sort: paramSort,
        minPrice: paramMinPrice,
        maxPrice: paramMaxPrice,
        ratings: paramRatings,
        page: paramPage,
      })
    );
  }, [
    dispatch,
    paramKeyword,
    paramCategory,
    paramBrand,
    paramSort,
    paramMinPrice,
    paramMaxPrice,
    paramRatings,
    paramPage,
  ]);

  const updateUrlParams = (newParams) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    
    Object.keys(newParams).forEach((key) => {
      const val = newParams[key];
      if (val === null || val === '') {
        current.delete(key);
      } else {
        current.set(key, val);
      }
    });

    // Reset to page 1 on filter changes unless changing page directly
    if (!newParams.page) {
      current.set('page', '1');
    }

    const search = current.toString();
    const query = search ? `?${search}` : '';
    router.push(`/shop${query}`);
  };

  const handlePriceApply = (e) => {
    e.preventDefault();
    updateUrlParams({ minPrice, maxPrice });
  };

  const handleClearFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    router.push('/shop');
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pages) {
      updateUrlParams({ page: newPage.toString() });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Search Header Banner */}
      {paramKeyword && (
        <div className="mb-8 p-6 bg-indigo-50/50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-900/20 rounded-2xl">
          <p className="text-slate-500 text-sm">Showing search results for:</p>
          <h2 className="text-xl font-bold text-slate-800 dark:text-indigo-300">"{paramKeyword}"</h2>
        </div>
      )}

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-4 rounded-2xl mb-8 gap-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-indigo-500" />
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            {totalProductsCount} Products Found
          </span>
        </div>

        <div className="flex items-center gap-4 w-full sm:w-auto">
          {/* Sorting */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <ArrowUpDown className="w-4 h-4 text-slate-400" />
            <select
              value={paramSort}
              onChange={(e) => updateUrlParams({ sort: e.target.value })}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-indigo-500 w-full sm:w-auto"
            >
              <option value="">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="ratings">Ratings: High to Low</option>
            </select>
          </div>

          <button
            onClick={() => setIsFilterDrawerOpen(!isFilterDrawerOpen)}
            className="md:hidden px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50"
          >
            Filters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* FILTERS COLUMN - Desktop */}
        <aside className={`${isFilterDrawerOpen ? 'fixed inset-0 z-50 bg-white dark:bg-slate-900 p-6 overflow-y-auto' : 'hidden'} md:block md:col-span-1 space-y-6`}>
          
          <div className="flex justify-between items-center md:hidden mb-6">
            <h3 className="font-bold text-lg">Filters</h3>
            <button onClick={() => setIsFilterDrawerOpen(false)} className="text-slate-500">Close</button>
          </div>

          {/* Categories Filter */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl space-y-3">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 border-b border-slate-50 dark:border-slate-800 pb-2">
              Categories
            </h4>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => updateUrlParams({ category: '' })}
                className={`text-left text-sm font-medium transition-colors ${!paramCategory ? 'text-indigo-600 font-bold' : 'text-slate-500 hover:text-indigo-500'}`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => updateUrlParams({ category: cat._id })}
                  className={`text-left text-sm font-medium pl-2 border-l border-slate-100 dark:border-slate-800 transition-colors ${paramCategory === cat._id ? 'text-indigo-600 font-bold border-indigo-500' : 'text-slate-500 hover:text-indigo-500'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Brands Filter */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl space-y-3">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 border-b border-slate-50 dark:border-slate-800 pb-2">
              Brands
            </h4>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => updateUrlParams({ brand: '' })}
                className={`text-left text-sm font-medium transition-colors ${!paramBrand ? 'text-indigo-600 font-bold' : 'text-slate-500 hover:text-indigo-500'}`}
              >
                All Brands
              </button>
              {brands.map((b) => (
                <button
                  key={b}
                  onClick={() => updateUrlParams({ brand: b })}
                  className={`text-left text-sm font-medium pl-2 border-l border-slate-100 dark:border-slate-800 transition-colors ${paramBrand === b ? 'text-indigo-600 font-bold border-indigo-500' : 'text-slate-500 hover:text-indigo-500'}`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Filter */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl space-y-3">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 border-b border-slate-50 dark:border-slate-800 pb-2">
              Price ($)
            </h4>
            <form onSubmit={handlePriceApply} className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-2 py-1.5 rounded-lg text-sm"
                />
                <span className="text-slate-400 font-semibold">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-2 py-1.5 rounded-lg text-sm"
                />
              </div>
              <button type="submit" className="w-full btn-gradient py-2 rounded-xl text-xs font-semibold">
                Apply Price
              </button>
            </form>
          </div>

          {/* Ratings Filter */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl space-y-3">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 border-b border-slate-50 dark:border-slate-800 pb-2">
              Ratings
            </h4>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => updateUrlParams({ ratings: '' })}
                className={`text-left text-sm font-medium transition-colors ${!paramRatings ? 'text-indigo-600 font-bold' : 'text-slate-500 hover:text-indigo-500'}`}
              >
                All Ratings
              </button>
              {[4, 3, 2].map((stars) => (
                <button
                  key={stars}
                  onClick={() => updateUrlParams({ ratings: stars.toString() })}
                  className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${paramRatings === stars.toString() ? 'text-indigo-600 font-bold' : 'text-slate-500 hover:text-indigo-500'}`}
                >
                  <span className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < stars ? 'fill-amber-400' : 'text-slate-200'}`} />
                    ))}
                  </span>
                  <span>& Up</span>
                </button>
              ))}
            </div>
          </div>

          {/* Clear Filters */}
          <button
            onClick={handleClearFilters}
            className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold py-2.5 rounded-2xl text-xs transition-colors flex items-center justify-center gap-2 border border-transparent dark:border-slate-700"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Clear All Filters
          </button>

        </aside>

        {/* PRODUCTS GRID */}
        <main className="col-span-1 md:col-span-3 space-y-8">
          {loading ? (
            <ShopGridSkeleton count={6} />
          ) : products && products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((prod) => (
                  <ProductCard key={prod._id} product={prod} />
                ))}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div className="flex justify-center items-center gap-2 pt-6 border-t border-slate-100 dark:border-slate-800">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                    className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    aria-label="Previous Page"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  {[...Array(pages)].map((_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-9 h-9 rounded-lg font-semibold text-sm transition-all ${currentPage === pageNum ? 'bg-indigo-600 text-white' : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    disabled={currentPage === pages}
                    onClick={() => handlePageChange(currentPage + 1)}
                    className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    aria-label="Next Page"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6">
              <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">No Products Found</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                We couldn't find any products matching your filters. Try clearing your search keyword or adjusting price ranges.
              </p>
              <button
                onClick={handleClearFilters}
                className="btn-gradient px-6 py-2.5 rounded-xl text-xs font-semibold mt-4 shadow"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </main>

      </div>
    </div>
  );
}
