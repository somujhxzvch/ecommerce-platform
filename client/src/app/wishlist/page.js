'use client';

import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, Trash2, ShoppingCart, ArrowLeft } from 'lucide-react';
import { removeFromWishlist } from '../../redux/wishlistSlice';
import { addToCart } from '../../redux/cartSlice';
import { useToast } from '../../components/Toast';

export default function Wishlist() {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  
  const wishlistItems = useSelector((state) => state.wishlist.wishlistItems);

  const handleRemove = (id) => {
    dispatch(removeFromWishlist(id));
    showToast('Removed from Wishlist', 'info');
  };

  const handleAddToCart = (product) => {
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

  if (wishlistItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-pink-50 dark:bg-pink-950/20 text-pink-500 rounded-full flex items-center justify-center mx-auto shadow-sm">
          <Heart className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Your Wishlist is Empty</h2>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">
            You haven't saved any products to your wishlist yet. Explore our shop and tap the heart icon to save products!
          </p>
        </div>
        <Link href="/shop" className="btn-gradient inline-flex items-center gap-2 px-8 py-3 rounded-xl font-semibold shadow-md">
          <ArrowLeft className="w-4 h-4" /> Browse Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white mb-8">
        My Wishlist
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {wishlistItems.map((product) => {
          const discount = product.compareAtPrice && product.compareAtPrice > product.price
            ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
            : 0;

          return (
            <div
              key={product._id}
              className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-all border border-slate-100 dark:border-slate-800 flex flex-col h-full group"
            >
              
              {/* Product Image */}
              <div className="aspect-square bg-slate-50 dark:bg-slate-950 relative overflow-hidden">
                {discount > 0 && (
                  <span className="absolute top-3 left-3 bg-red-500 text-white font-bold text-2xs px-2.5 py-1 rounded-full z-10">
                    -{discount}%
                  </span>
                )}
                
                <button
                  onClick={() => handleRemove(product._id)}
                  className="absolute top-3 right-3 p-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-500 hover:text-red-500 rounded-full shadow z-10 transition-colors"
                  aria-label="Remove from Wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <Link href={`/product/${product._id}`}>
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </Link>
              </div>

              {/* Product Info */}
              <div className="p-4 flex flex-col flex-grow">
                <span className="text-3xs font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase mb-1">
                  {product.brand}
                </span>

                <Link href={`/product/${product._id}`} className="font-bold text-sm text-slate-800 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors line-clamp-1 mb-2">
                  {product.name}
                </Link>

                <div className="mt-auto pt-4 border-t border-slate-50 dark:border-slate-800/60 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-sm text-slate-800 dark:text-white">${product.price.toFixed(2)}</span>
                    {product.compareAtPrice > product.price && (
                      <span className="text-2xs text-slate-400 line-through ml-1.5">${product.compareAtPrice.toFixed(2)}</span>
                    )}
                  </div>

                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock === 0}
                    className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 rounded-lg text-2xs transition-colors shadow-sm disabled:opacity-50"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
