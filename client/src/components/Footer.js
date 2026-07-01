'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Mail, Facebook, Twitter, Instagram, ArrowRight, Github } from 'lucide-react';
import { useToast } from './Toast';

export default function Footer() {
  const [email, setEmail] = useState('');
  const { showToast } = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      showToast('Thank you for subscribing to our newsletter!', 'success');
      setEmail('');
    }
  };

  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          
          {/* Brand Info */}
          <div>
            <Link href="/" className="text-xl font-bold tracking-tight text-white mb-4 block">
              MODERN<span className="text-indigo-400">SHOP</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed mb-6">
              Experience the future of online shopping. Premium products, secure checkout, and lightning fast shipping.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="p-2 bg-slate-800 hover:bg-indigo-600 rounded-full hover:text-white transition-all duration-300">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-slate-800 hover:bg-indigo-600 rounded-full hover:text-white transition-all duration-300">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-slate-800 hover:bg-indigo-600 rounded-full hover:text-white transition-all duration-300">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-slate-800 hover:bg-indigo-600 rounded-full hover:text-white transition-all duration-300">
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/shop" className="hover:text-white transition-colors">Shop All Products</Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">About Us</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">Contact Support</Link>
              </li>
              <li>
                <Link href="/shop?isFeatured=true" className="hover:text-white transition-colors">Featured items</Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Customer Care</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="#" className="hover:text-white transition-colors">Shipping & Returns</a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">Secure Payment FAQ</a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Newsletter</h4>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Subscribe to get notified about new collections and special promotions.
            </p>
            <form onSubmit={handleSubscribe} className="relative">
              <input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-slate-800 text-white pl-4 pr-12 py-3 rounded-lg border border-slate-700 focus:border-indigo-500 focus:outline-none text-sm transition-all"
              />
              <button
                type="submit"
                className="absolute right-2 top-2 bg-indigo-600 hover:bg-indigo-500 p-1.5 rounded text-white transition-all"
                aria-label="Subscribe"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>

        {/* Bottom Banner */}
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ModernShop Inc. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <span className="hover:text-slate-400 cursor-pointer">Security Systems</span>
            <span className="hover:text-slate-400 cursor-pointer">Stripe Encryption Verified</span>
            <span className="hover:text-slate-400 cursor-pointer">PCI-DSS Compliant</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
