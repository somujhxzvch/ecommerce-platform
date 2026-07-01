'use client';

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter, useSearchParams } from 'next/navigation';
import { KeyRound, Lock, ArrowRight } from 'lucide-react';
import { resetPassword, clearError } from '../../redux/authSlice';
import { useToast } from '../../components/Toast';

export default function ResetPassword() {
  const dispatch = useDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const token = searchParams.get('token') || '';
  const { loading, error, success, message } = useSelector((state) => state.auth);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (success) {
      showToast('Password updated successfully! Please login.', 'success');
      dispatch(clearError());
      router.push('/login');
    }
    if (error) {
      showToast(error, 'error');
      dispatch(clearError());
    }
  }, [success, error, dispatch, router]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!token) {
      showToast('Invalid password reset token', 'error');
      return;
    }
    if (!password || !confirmPassword) {
      showToast('Please fill out all fields', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    if (password.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    dispatch(resetPassword({ token, password }));
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-8 rounded-3xl shadow-lg space-y-8">
        
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-full flex items-center justify-center mx-auto border border-indigo-100 dark:border-indigo-900/10">
            <KeyRound className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white">Reset Password</h1>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
            Enter your new secure credentials
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="space-y-1">
            <label className="text-2xs font-bold text-slate-400 uppercase">New Password</label>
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

          <div className="space-y-1">
            <label className="text-2xs font-bold text-slate-400 uppercase">Confirm New Password</label>
            <div className="relative">
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
            {loading ? 'Updating Password...' : 'Save New Password'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
}
