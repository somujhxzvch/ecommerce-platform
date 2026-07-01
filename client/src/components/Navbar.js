'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { useState, useEffect } from 'react';
import { Search, ShoppingCart, Heart, User, Sun, Moon, Menu, X, LogOut, LayoutDashboard, UserCheck, PackageOpen } from 'lucide-react';
import { logout } from '../redux/authSlice';
import { useToast } from './Toast';

export default function Navbar() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { showToast } = useToast();
  
  const { userInfo } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.cart);
  const { wishlistItems } = useSelector((state) => state.wishlist);

  const [keyword, setKeyword] = useState('');
  const [theme, setTheme] = useState('light');
  const [isOpen, setIsOpen] = useState(false); // Mobile drawer
  const [dropdownOpen, setDropdownOpen] = useState(false); // User profile dropdown

  // Initialize theme
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const activeTheme = localStorage.getItem('theme') || 'light';
      setTheme(activeTheme);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
      showToast('Dark Mode Enabled', 'info');
    } else {
      document.documentElement.classList.remove('dark');
      showToast('Light Mode Enabled', 'info');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      router.push(`/shop?keyword=${encodeURIComponent(keyword.trim())}`);
      setIsOpen(false);
    } else {
      router.push('/shop');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    setDropdownOpen(false);
    showToast('Logged out successfully', 'success');
    router.push('/');
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="glass sticky top-0 z-40 w-full transition-all duration-300 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="text-xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400">
              MODERN<span className="text-slate-800 dark:text-slate-200">SHOP</span>
            </Link>
          </div>

          {/* Search bar - Desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex relative flex-1 max-w-md mx-8">
            <input
              type="text"
              placeholder="Search products, brands..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 pl-10 pr-4 py-2 rounded-full border border-transparent focus:border-indigo-500 focus:outline-none transition-all duration-300 text-sm"
            />
            <Search className="absolute left-3.5 top-2.5 text-slate-400 w-4 h-4" />
          </form>

          {/* Action links - Desktop */}
          <div className="hidden lg:flex items-center space-x-6 text-sm font-medium text-slate-700 dark:text-slate-200">
            <Link href="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Home</Link>
            <Link href="/shop" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Shop</Link>
            <Link href="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">About</Link>
            <Link href="/contact" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Contact</Link>
          </div>

          {/* Right hand controls */}
          <div className="flex items-center space-x-4">
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Wishlist Icon */}
            <Link
              href="/wishlist"
              className="p-2 relative text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              <Heart className="w-5 h-5" />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-2xs w-4 h-4 flex items-center justify-center font-bold">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Cart Icon */}
            <Link
              href="/cart"
              className="p-2 relative text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-indigo-600 text-white rounded-full text-2xs w-4 h-4 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Dropdown */}
            <div className="relative">
              {userInfo ? (
                <>
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center space-x-1.5 focus:outline-none p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                  >
                    {userInfo.avatar ? (
                      <img src={userInfo.avatar} alt={userInfo.name} className="w-7 h-7 rounded-full object-cover border border-indigo-200" />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold text-sm">
                        {userInfo.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="hidden md:inline text-xs font-semibold text-slate-700 dark:text-slate-300 max-w-[80px] truncate">{userInfo.name}</span>
                  </button>

                  {/* Dropdown Menu */}
                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 rounded-lg shadow-xl py-2 border border-slate-100 dark:border-slate-800 text-sm">
                      <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 font-semibold text-slate-900 dark:text-slate-100">
                        My Account
                      </div>
                      <Link
                        href="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        <UserCheck className="w-4 h-4 text-indigo-500" /> Profile Settings
                      </Link>
                      <Link
                        href="/profile/orders"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        <PackageOpen className="w-4 h-4 text-indigo-500" /> Order History
                      </Link>

                      {userInfo.role === 'admin' && (
                        <Link
                          href="/admin"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors font-medium border-t border-slate-100 dark:border-slate-800"
                        >
                          <LayoutDashboard className="w-4 h-4" /> Admin Dashboard
                        </Link>
                      )}

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 border-t border-slate-100 dark:border-slate-800 transition-colors"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center space-x-1 p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                >
                  <User className="w-5 h-5" />
                  <span className="hidden md:inline text-xs font-semibold">Sign In</span>
                </Link>
              )}
            </div>

            {/* Mobile Hamburger menu */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              aria-label="Open Mobile Menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Side Drawer */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
          
          <div className="relative flex flex-col w-full max-w-xs ml-auto bg-white dark:bg-slate-900 h-full p-6 shadow-2xl transition-transform duration-300">
            <div className="flex justify-between items-center mb-6">
              <Link href="/" className="text-lg font-bold tracking-tight text-indigo-600 dark:text-indigo-400" onClick={() => setIsOpen(false)}>
                MODERN<span className="text-slate-800 dark:text-slate-200">SHOP</span>
              </Link>
              <button onClick={() => setIsOpen(false)} className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search - Mobile */}
            <form onSubmit={handleSearch} className="relative mb-6">
              <input
                type="text"
                placeholder="Search..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 pl-10 pr-4 py-2.5 rounded-lg border border-transparent focus:border-indigo-500 focus:outline-none text-sm text-slate-800 dark:text-slate-200"
              />
              <Search className="absolute left-3 top-3 text-slate-400 w-4 h-4" />
            </form>

            {/* Navigation links - Mobile */}
            <div className="flex flex-col space-y-4 mb-6 text-base font-semibold text-slate-800 dark:text-slate-200">
              <Link href="/" onClick={() => setIsOpen(false)} className="hover:text-indigo-600 dark:hover:text-indigo-400">Home</Link>
              <Link href="/shop" onClick={() => setIsOpen(false)} className="hover:text-indigo-600 dark:hover:text-indigo-400">Shop</Link>
              <Link href="/about" onClick={() => setIsOpen(false)} className="hover:text-indigo-600 dark:hover:text-indigo-400">About</Link>
              <Link href="/contact" onClick={() => setIsOpen(false)} className="hover:text-indigo-600 dark:hover:text-indigo-400">Contact</Link>
            </div>

            <div className="mt-auto border-t border-slate-100 dark:border-slate-800 pt-6">
              {userInfo ? (
                <div className="flex flex-col space-y-4">
                  <div className="flex items-center gap-3">
                    <img src={userInfo.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'} alt={userInfo.name} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{userInfo.name}</div>
                      <div className="text-xs text-slate-500">{userInfo.email}</div>
                    </div>
                  </div>
                  <Link
                    href="/profile"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 font-semibold"
                  >
                    <UserCheck className="w-4 h-4 text-indigo-500" /> Profile Settings
                  </Link>
                  <Link
                    href="/profile/orders"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 font-semibold"
                  >
                    <PackageOpen className="w-4 h-4 text-indigo-500" /> Order History
                  </Link>
                  {userInfo.role === 'admin' && (
                    <Link
                      href="/admin"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-2 text-sm text-indigo-600 dark:text-indigo-400 font-semibold"
                    >
                      <LayoutDashboard className="w-4 h-4" /> Admin Dashboard
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-left text-sm text-red-600 font-semibold pt-2 border-t border-slate-100 dark:border-slate-800"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setIsOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-3 border border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-400 font-semibold rounded-lg hover:bg-indigo-50"
                >
                  <User className="w-4 h-4" /> Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
