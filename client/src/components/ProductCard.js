'use client';

import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { Star, ShoppingCart, Heart } from 'lucide-react';
import { toggleWishlist } from '../redux/wishlistSlice';
import { addToCart } from '../redux/cartSlice';
import { useToast } from './Toast';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  
  const wishlistItems = useSelector((state) => state.wishlist.wishlistItems);
  const isInWishlist = wishlistItems.some((item) => item._id === product._id);

  const discount = product.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlist(product));
    showToast(
      isInWishlist ? 'Removed from Wishlist' : 'Added to Wishlist',
      isInWishlist ? 'info' : 'success'
    );
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    // Default variant if available
    const selectedVariant = product.variants && product.variants.length > 0
      ? { size: product.variants[0].size, color: product.variants[0].color }
      : null;

    dispatch(
      addToCart({
        product: product._id,
        name: product.name,
        image: product.images[0],
        price: product.price,
        stock: product.stock,
        quantity: 1,
        selectedVariant,
      })
    );
    showToast('Added to Cart successfully', 'success');
  };

  return (
    <div className="group relative bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-slate-100 dark:border-slate-800 flex flex-col h-full">
      
      {/* Image Gallery Wrapper */}
      <Link href={`/product/${product._id}`} className="zoom-img-container block aspect-square bg-slate-50 dark:bg-slate-950 relative">
        
        {/* Discount Badge */}
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-red-500 text-white font-bold text-2xs px-2.5 py-1 rounded-full z-10 shadow-sm">
            -{discount}% OFF
          </span>
        )}

        {/* Wishlist Heart */}
        <button
          onClick={handleToggleWishlist}
          className="absolute top-3 right-3 p-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md hover:bg-white dark:hover:bg-slate-800 rounded-full shadow z-10 transition-colors"
          aria-label="Wishlist Toggle"
        >
          <Heart className={`w-4 h-4 ${isInWishlist ? 'fill-red-500 text-red-500' : 'text-slate-600 dark:text-slate-300'}`} />
        </button>

        {/* Product Image */}
        <img
          src={product.images[0]}
          alt={product.name}
          className="zoom-img w-full h-full object-cover"
        />

        {/* Stock Banner Overlay */}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center text-white font-bold text-xs uppercase tracking-wide">
            Out of Stock
          </div>
        )}
      </Link>

      {/* Info Content */}
      <div className="p-4 flex flex-col flex-1">
        <span className="text-3xs font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase mb-1">
          {product.brand}
        </span>
        
        <Link href={`/product/${product._id}`} className="text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-semibold text-sm line-clamp-1 mb-2">
          {product.name}
        </Link>

        {/* Ratings */}
        <div className="flex items-center gap-1.5 mb-3">
          <div className="flex text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${i < Math.round(product.ratings) ? 'fill-amber-400' : 'text-slate-200 dark:text-slate-700'}`}
              />
            ))}
          </div>
          <span className="text-3xs text-slate-400 font-semibold">
            ({product.numOfReviews})
          </span>
        </div>

        {/* Prices & Action Button */}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-50 dark:border-slate-800/60">
          <div>
            <span className="text-base font-bold text-slate-800 dark:text-white">
              ${product.price.toFixed(2)}
            </span>
            {product.compareAtPrice > product.price && (
              <span className="text-xs text-slate-400 line-through ml-2 font-medium">
                ${product.compareAtPrice.toFixed(2)}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="p-2 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-600 dark:hover:bg-indigo-500 text-indigo-600 dark:text-indigo-400 hover:text-white rounded-lg transition-all duration-300 disabled:opacity-50 disabled:bg-slate-100 disabled:text-slate-400"
            aria-label="Add to Cart"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
}
