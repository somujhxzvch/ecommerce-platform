'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, Star, ShieldCheck, Truck, RefreshCw, HelpCircle, ChevronDown } from 'lucide-react';
import { fetchProducts, fetchCategories } from '../redux/productSlice';
import ProductCard from '../components/ProductCard';
import { ShopGridSkeleton } from '../components/SkeletonLoader';

// Local fallbacks in case server isn't populated yet
const fallbackCategories = [
  { _id: '1', name: 'Electronics', slug: 'electronics', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400' },
  { _id: '2', name: 'Fashion', slug: 'fashion', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400' },
  { _id: '3', name: 'Accessories', slug: 'accessories', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400' },
];

const faqData = [
  { q: "What shipping methods do you offer?", a: "We offer standard shipping (3-5 business days) which is free for orders over $100. Otherwise, shipping costs $15. Express shipping (1-2 business days) is also available at checkout." },
  { q: "Can I return a product if I am not satisfied?", a: "Yes! We offer a 30-day hassle-free return policy. The item must be in its original packaging and unused. Contact customer support to request a free return shipping label." },
  { q: "Are payments secure on this platform?", a: "Absolutely. All transactions are fully encrypted and processed through the Stripe Payment Gateway. We do not store your credit card credentials on our servers." },
  { q: "How do I use a discount coupon?", a: "You can apply coupon codes (like 'WELCOME10') directly in your shopping cart page before proceeding to checkout. The grand total will adjust automatically." }
];

export default function Home() {
  const dispatch = useDispatch();
  const { products, categories, loading } = useSelector((state) => state.products);
  const [activeFaq, setActiveFaq] = useState(null);

  useEffect(() => {
    dispatch(fetchProducts({ limit: 4, isFeatured: true }));
    dispatch(fetchCategories());
  }, [dispatch]);

  const featuredList = products && products.length > 0
    ? products.slice(0, 4)
    : [];

  const displayCategories = categories && categories.length > 0
    ? categories.filter(c => !c.parent)
    : fallbackCategories;

  return (
    <div className="space-y-16 pb-20">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-slate-900 text-white rounded-b-3xl py-20 lg:py-32 px-4 sm:px-6 lg:px-8">
        {/* Decorative Gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#4f46e5,transparent_50%)] opacity-30" />
        
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <div className="space-y-8 text-center lg:text-left">
            <span className="inline-block bg-indigo-500/20 text-indigo-400 font-bold text-xs tracking-wider uppercase px-4 py-1.5 rounded-full border border-indigo-500/30">
              New Season Arrivals
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              The Next Gen of <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                Premium Design
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-300 max-w-xl mx-auto lg:mx-0">
              Discover curated tech essentials, luxury accessories, and premium footwear designed for modern life. Experience shopping simplified.
            </p>
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
              <Link href="/shop" className="btn-gradient px-8 py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg">
                Shop Collection <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/about" className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-3.5 rounded-xl font-semibold border border-slate-700 transition-all flex items-center justify-center">
                Learn More
              </Link>
            </div>
          </div>

          <div className="relative flex justify-center">
            <div className="relative aspect-square w-full max-w-[400px] rounded-3xl overflow-hidden shadow-2xl border border-white/10 group">
              <img
                src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800"
                alt="Featured Product"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute bottom-6 left-6 right-6 bg-slate-950/80 backdrop-blur-md p-4 rounded-2xl border border-white/5 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-sm text-white">Air Pro Running Shoes</h3>
                  <p className="text-xs text-indigo-400 font-semibold">$150.00</p>
                </div>
                <Link href="/shop" className="p-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. VALUE PROPOSITIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8 bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800/80">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white mb-1">Free Delivery</h3>
              <p className="text-xs text-slate-500">Free delivery on all domestic orders over $100.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white mb-1">Secure Payments</h3>
              <p className="text-xs text-slate-500">Fully encrypted checkout processed via Stripe.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white mb-1">30-Day Returns</h3>
              <p className="text-xs text-slate-500">Hassle-free refunds and product exchanges.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. BROWSE BY CATEGORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center md:text-left mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Browse Categories</h2>
            <p className="text-sm text-slate-500 mt-1">Explore our collections of hand-picked premium items.</p>
          </div>
          <Link href="/shop" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 font-semibold text-sm flex items-center gap-1 group">
            View Shop <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayCategories.map((cat) => (
            <Link
              key={cat._id}
              href={`/shop?category=${cat._id}`}
              className="group relative h-64 rounded-2xl overflow-hidden shadow-md flex items-end p-6 border border-slate-100 dark:border-slate-800/80"
            >
              <div className="absolute inset-0 bg-slate-950/40 group-hover:bg-slate-950/50 z-10 transition-colors" />
              <img
                src={cat.image}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="relative z-20 text-white space-y-1">
                <h3 className="font-bold text-lg">{cat.name}</h3>
                <span className="text-xs text-indigo-300 font-semibold flex items-center gap-1">
                  Explore Collection <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center md:text-left mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Featured Products</h2>
            <p className="text-sm text-slate-500 mt-1">Top rated and featured favorites this week.</p>
          </div>
          <Link href="/shop" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 font-semibold text-sm flex items-center gap-1 group">
            Shop All Products <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <ShopGridSkeleton count={4} />
        ) : featuredList.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredList.map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
            <p className="text-slate-500 text-sm">No featured products found. Please seed the database.</p>
            <Link href="/shop" className="btn-gradient inline-block mt-4 px-6 py-2 rounded-xl text-sm font-semibold">
              Explore Shop
            </Link>
          </div>
        )}
      </section>

      {/* 5. FAQ SECTION */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Frequently Asked Questions</h2>
          <p className="text-sm text-slate-500 mt-1">Got questions? We have answers.</p>
        </div>

        <div className="space-y-4">
          {faqData.map((faq, index) => {
            const isOpen = activeFaq === index;
            return (
              <div
                key={index}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? null : index)}
                  className="w-full flex justify-between items-center p-5 text-left font-semibold text-slate-800 dark:text-slate-200 focus:outline-none hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <HelpCircle className="w-5 h-5 text-indigo-500" />
                    {faq.q}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-sm text-slate-500 dark:text-slate-400 border-t border-slate-50 dark:border-slate-800/60 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
