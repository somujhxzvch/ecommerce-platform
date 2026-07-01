'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Star, ShoppingCart, Heart, Shield, RotateCcw, Award, Check, MessageSquare, AlertCircle } from 'lucide-react';
import { fetchProductDetails, createProductReview, clearProductErrors, fetchReviews } from '../../../redux/productSlice';
import { addToCart } from '../../../redux/cartSlice';
import { toggleWishlist } from '../../../redux/wishlistSlice';
import { ProductDetailSkeleton } from '../../../components/SkeletonLoader';
import ProductCard from '../../../components/ProductCard';
import { useToast } from '../../../components/Toast';

export default function ProductDetail({ params }) {
  const dispatch = useDispatch();
  const { id } = params;
  const { showToast } = useToast();

  const { product, relatedProducts, reviews, loading, error, reviewSuccess } = useSelector(
    (state) => state.products
  );
  const { userInfo } = useSelector((state) => state.auth);
  const wishlistItems = useSelector((state) => state.wishlist.wishlistItems);

  // UI States
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [zoomStyle, setZoomStyle] = useState({ display: 'none' });
  const [zoomBackground, setZoomBackground] = useState('');

  // Review states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);

  useEffect(() => {
    dispatch(fetchProductDetails(id));
    dispatch(fetchReviews(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (product) {
      setActiveImage(product.images[0]);
      if (product.variants && product.variants.length > 0) {
        setSelectedSize(product.variants[0].size || '');
        setSelectedColor(product.variants[0].color || '');
      }
    }
  }, [product]);

  useEffect(() => {
    if (reviewSuccess) {
      showToast('Review submitted successfully!', 'success');
      setComment('');
      setRating(5);
      dispatch(clearProductErrors());
      dispatch(fetchProductDetails(id)); // Reload ratings
      dispatch(fetchReviews(id)); // Reload list
    }
    if (error) {
      showToast(error, 'error');
      dispatch(clearProductErrors());
    }
  }, [reviewSuccess, error, dispatch, id]);

  const isInWishlist = product && wishlistItems.some((item) => item._id === product._id);

  const handleToggleWishlist = () => {
    dispatch(toggleWishlist(product));
    showToast(
      isInWishlist ? 'Removed from Wishlist' : 'Added to Wishlist',
      isInWishlist ? 'info' : 'success'
    );
  };

  const handleAddToCart = () => {
    // Check if variant stock is sufficient
    let currentStock = product.stock;
    const selectedVariant = (selectedSize || selectedColor)
      ? { size: selectedSize, color: selectedColor }
      : null;

    if (product.variants && product.variants.length > 0) {
      const v = product.variants.find(
        (x) => x.size === selectedSize && x.color === selectedColor
      );
      if (v) currentStock = v.stock;
    }

    if (currentStock === 0) {
      showToast('Selected variant is out of stock', 'error');
      return;
    }

    dispatch(
      addToCart({
        product: product._id,
        name: product.name,
        image: product.images[0],
        price: product.price,
        stock: currentStock,
        quantity,
        selectedVariant,
      })
    );
    showToast('Added to Cart successfully', 'success');
  };

  // Image Zoom Handlers
  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.target.getBoundingClientRect();
    const x = ((e.pageX - left - window.scrollX) / width) * 100;
    const y = ((e.pageY - top - window.scrollY) / height) * 100;

    setZoomBackground(`${x}% ${y}%`);
    setZoomStyle({
      display: 'block',
      backgroundImage: `url(${activeImage})`,
      backgroundPosition: `${x}% ${y}%`,
      backgroundSize: '200%',
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({ display: 'none' });
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      showToast('Please write a comment', 'error');
      return;
    }
    dispatch(createProductReview({ productId: id, rating, comment }));
  };

  if (loading || !product) {
    return <ProductDetailSkeleton />;
  }

  // Calculate unique colors and sizes from variants
  const colors = [...new Set(product.variants.map((v) => v.color).filter(Boolean))];
  const sizes = [...new Set(product.variants.map((v) => v.size).filter(Boolean))];

  // Get stock for selected variant
  let activeStock = product.stock;
  if (product.variants && product.variants.length > 0) {
    const matched = product.variants.find(
      (v) => v.size === selectedSize && v.color === selectedColor
    );
    if (matched) activeStock = matched.stock;
  }

  // Rating breakdowns
  const totalReviews = reviews.length;
  const ratingBreakdown = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => r.rating === stars).length;
    const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
    return { stars, count, percentage };
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      
      {/* Product Main Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-6 sm:p-8 rounded-3xl shadow-sm">
        
        {/* Images Columns */}
        <div className="space-y-4">
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/60 cursor-crosshair">
            <img
              src={activeImage}
              alt={product.name}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="w-full h-full object-cover"
            />
            {/* Magnifier zoom portal */}
            <div
              className="absolute inset-0 pointer-events-none rounded-2xl border-2 border-indigo-500/20"
              style={{
                ...zoomStyle,
                backgroundRepeat: 'no-repeat',
              }}
            />
          </div>

          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`aspect-square w-20 rounded-xl overflow-hidden border-2 bg-slate-50 dark:bg-slate-950 flex-shrink-0 transition-colors ${activeImage === img ? 'border-indigo-600' : 'border-transparent hover:border-slate-300'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details Columns */}
        <div className="flex flex-col space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold tracking-widest text-indigo-600 dark:text-indigo-400 uppercase">
              {product.brand}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">
              {product.name}
            </h1>
            
            {/* Star ratings summary */}
            <div className="flex items-center gap-2">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < Math.round(product.ratings) ? 'fill-amber-400' : 'text-slate-200 dark:text-slate-700'}`}
                  />
                ))}
              </div>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                {product.ratings.toFixed(1)}
              </span>
              <span className="text-xs text-slate-400 mt-0.5">
                ({totalReviews} Reviews)
              </span>
            </div>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-slate-800 dark:text-white">
              ${product.price.toFixed(2)}
            </span>
            {product.compareAtPrice > product.price && (
              <>
                <span className="text-sm font-semibold text-slate-400 line-through">
                  ${product.compareAtPrice.toFixed(2)}
                </span>
                <span className="bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400 text-2xs font-extrabold px-2.5 py-1 rounded-full uppercase">
                  Save ${Math.round(product.compareAtPrice - product.price)}
                </span>
              </>
            )}
          </div>

          <p className="text-sm text-slate-500 leading-relaxed dark:text-slate-400">
            {product.description}
          </p>

          {/* Variants Selectors */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800/60">
              
              {/* Color Selector */}
              {colors.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Selected Color: {selectedColor}</span>
                  <div className="flex gap-2">
                    {colors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border-2 transition-all ${selectedColor === color ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-600 dark:text-slate-400'}`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selector */}
              {sizes.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Selected Option: {selectedSize}</span>
                  <div className="flex gap-2">
                    {sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border-2 transition-all ${selectedSize === size ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-600 dark:text-slate-400'}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* Stock Availability */}
          <div className="flex items-center gap-2 pt-2 text-xs">
            <span className="font-semibold text-slate-600 dark:text-slate-400">Stock Status:</span>
            {activeStock > 0 ? (
              <span className="text-green-600 font-bold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> In Stock ({activeStock} items available)
              </span>
            ) : (
              <span className="text-red-500 font-bold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> Out of Stock
              </span>
            )}
          </div>

          {/* Quantity and Actions */}
          <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-slate-100 dark:border-slate-800/60 mt-auto">
            {activeStock > 0 && (
              <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl max-w-[120px] w-full justify-between p-1 bg-slate-50 dark:bg-slate-950">
                <button
                  disabled={quantity <= 1}
                  onClick={() => setQuantity(quantity - 1)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  -
                </button>
                <span className="text-sm font-bold text-slate-800 dark:text-white">{quantity}</span>
                <button
                  disabled={quantity >= activeStock}
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  +
                </button>
              </div>
            )}

            <button
              onClick={handleAddToCart}
              disabled={activeStock === 0}
              className="btn-gradient flex-grow py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
            >
              <ShoppingCart className="w-4 h-4" /> Add to Shopping Cart
            </button>

            <button
              onClick={handleToggleWishlist}
              className="p-3.5 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850 hover:border-slate-350 transition-all flex items-center justify-center"
              aria-label="Wishlist Add"
            >
              <Heart className={`w-5 h-5 ${isInWishlist ? 'fill-red-500 text-red-500' : 'text-slate-500'}`} />
            </button>
          </div>

          {/* Delivery & Guarantees */}
          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-100 dark:border-slate-800/60 text-center text-3xs text-slate-500 font-semibold">
            <div className="space-y-1.5 flex flex-col items-center">
              <Shield className="w-5 h-5 text-indigo-500" />
              <span>1 Year Warranty</span>
            </div>
            <div className="space-y-1.5 flex flex-col items-center">
              <RotateCcw className="w-5 h-5 text-indigo-500" />
              <span>30 Day Returns</span>
            </div>
            <div className="space-y-1.5 flex flex-col items-center">
              <Award className="w-5 h-5 text-indigo-500" />
              <span>100% Original</span>
            </div>
          </div>

        </div>
      </div>

      {/* Reviews & Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-6 sm:p-8 rounded-3xl shadow-sm">
        
        {/* Left column: Star break down */}
        <div className="lg:col-span-1 space-y-6">
          <h3 className="font-extrabold text-xl text-slate-800 dark:text-white">Customer Reviews</h3>
          <div className="flex items-center gap-3">
            <span className="text-5xl font-black text-slate-800 dark:text-white">
              {product.ratings.toFixed(1)}
            </span>
            <div>
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < Math.round(product.ratings) ? 'fill-amber-400' : 'text-slate-200 dark:text-slate-700'}`}
                  />
                ))}
              </div>
              <p className="text-xs text-slate-400 font-semibold mt-1">Based on {totalReviews} reviews</p>
            </div>
          </div>

          {/* Breakdown bars */}
          <div className="space-y-2">
            {ratingBreakdown.map((row) => (
              <div key={row.stars} className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="w-3 text-right font-bold">{row.stars}</span>
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <div className="flex-grow h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: `${row.percentage}%` }}
                  />
                </div>
                <span className="w-7 text-right font-semibold">{Math.round(row.percentage)}%</span>
              </div>
            ))}
          </div>

          {/* Write review portal (Only for logged-in users) */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800/60">
            {userInfo ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <h4 className="font-bold text-sm text-slate-800 dark:text-white">Add Your Review</h4>
                
                {/* Rating Select */}
                <div className="space-y-1">
                  <span className="text-2xs text-slate-400 font-bold block uppercase">Your Rating</span>
                  <div className="flex text-slate-200">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        type="button"
                        key={num}
                        onClick={() => setRating(num)}
                        onMouseEnter={() => setHoverRating(num)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 focus:outline-none transition-colors"
                      >
                        <Star
                          className={`w-6 h-6 ${num <= (hoverRating || rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-700'}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="comment" className="text-2xs text-slate-400 font-bold block uppercase">Review Comment</label>
                  <textarea
                    id="comment"
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Write your honest opinion about this product..."
                    className="w-full bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button type="submit" className="w-full btn-gradient py-2.5 rounded-xl font-bold text-sm shadow">
                  Submit Review
                </button>
              </form>
            ) : (
              <div className="bg-slate-50 dark:bg-slate-850 p-4 rounded-2xl text-center space-y-2 border border-slate-100 dark:border-slate-800/80">
                <MessageSquare className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300">Share Your Experience</h4>
                <p className="text-xs text-slate-400">Please sign in to write reviews and rate this product.</p>
                <a href="/login" className="btn-gradient inline-block px-5 py-2 rounded-xl text-xs font-semibold mt-2">
                  Sign In
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Reviews list */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="font-extrabold text-xl text-slate-800 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            Reviews Feed
          </h3>

          {reviews && reviews.length > 0 ? (
            <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2">
              {reviews.map((rev) => (
                <div key={rev._id} className="space-y-2 bg-slate-50/50 dark:bg-slate-950/20 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/40">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={rev.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                        alt={rev.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <span className="font-bold text-xs text-slate-800 dark:text-white">{rev.name}</span>
                        <span className="text-3xs text-slate-400 block font-medium">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200 dark:text-slate-700'}`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed italic">
                    "{rev.comment}"
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 bg-slate-50/50 dark:bg-slate-950/20 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
              <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-slate-500 text-xs font-semibold">No reviews yet. Be the first to review this product!</p>
            </div>
          )}
        </div>
      </div>

      {/* Related Products Section */}
      {relatedProducts && relatedProducts.length > 0 && (
        <section className="space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-850 dark:text-white">Related Products</h2>
            <p className="text-xs text-slate-400 mt-1">Customers who viewed this item also bought these.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {relatedProducts.map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
