'use client';

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { LogIn, Mail, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { login, clearError } from '../../redux/authSlice';
import { useToast } from '../../components/Toast';

export default function Login() {
  const dispatch = useDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const redirect = searchParams.get('redirect') || '';
  const { userInfo, loading, error, success } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    // If user is already logged in, redirect them
    if (userInfo) {
      router.push(redirect ? `/${redirect}` : '/');
    }
  }, [userInfo, redirect, router]);

  useEffect(() => {
    if (success) {
      showToast('Welcome back!', 'success');
      dispatch(clearError());
    }
    if (error) {
      showToast(error, 'error');
      dispatch(clearError());
    }
  }, [success, error, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please fill out all fields', 'error');
      return;
    }
    dispatch(login({ email, password }));
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-8 rounded-3xl shadow-lg space-y-8">
        
        <div className="text-center space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white flex items-center justify-center gap-2">
            <LogIn className="w-6 h-6 text-indigo-500" /> Welcome Back
          </h1>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
            Sign in to access your dashboard
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Email field */}
          <div className="space-y-1">
            <label className="text-2xs font-bold text-slate-400 uppercase">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-200"
              />
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-1">
            <div className="flex justify-between items-baseline">
              <label className="text-2xs font-bold text-slate-400 uppercase">Password</label>
              <Link href="/forgot-password" className="text-2xs font-bold text-indigo-500 hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-200"
              />
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-gradient py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 text-sm"
          >
            {loading ? 'Signing in...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 border-t border-slate-50 dark:border-slate-800/60 text-xs text-slate-500 font-medium">
          Don't have an account?{' '}
          <Link href={redirect ? `/register?redirect=${redirect}` : '/register'} className="text-indigo-500 font-bold hover:underline">
            Sign Up
          </Link>
        </div>

        <div className="bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-750 dark:text-indigo-300 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-900/10 text-3xs font-semibold leading-relaxed space-y-1">
          <span className="flex items-center gap-1 font-bold text-2xs uppercase text-indigo-600 dark:text-indigo-400">
            <ShieldCheck className="w-4 h-4" /> Demo accounts for evaluation:
          </span>
          <p>• Admin: <span className="underline select-all">admin@ecommerce.com</span> (Password: admin123)</p>
          <p>• Customer: <span className="underline select-all">user@ecommerce.com</span> (Password: user123)</p>
        </div>

      </div>
    </div>
  );
}
