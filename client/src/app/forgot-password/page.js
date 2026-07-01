'use client';

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { KeyRound, Mail, ArrowLeft, Send } from 'lucide-react';
import { forgotPassword, clearError } from '../../redux/authSlice';
import { useToast } from '../../components/Toast';

export default function ForgotPassword() {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const { loading, error, success, message } = useSelector((state) => state.auth);
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (success) {
      showToast(message || 'Password reset email sent!', 'success');
      setIsSubmitted(true);
      dispatch(clearError());
    }
    if (error) {
      showToast(error, 'error');
      dispatch(clearError());
    }
  }, [success, error, message, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) {
      showToast('Please enter your email', 'error');
      return;
    }
    dispatch(forgotPassword({ email }));
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-8 rounded-3xl shadow-lg space-y-8">
        
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-full flex items-center justify-center mx-auto border border-indigo-100 dark:border-indigo-900/10">
            <KeyRound className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white">Forgot Password</h1>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
            Recover access to your account
          </p>
        </div>

        {isSubmitted ? (
          <div className="space-y-4 text-center">
            <p className="text-sm text-slate-500 leading-relaxed">
              If an account with that email exists, we've sent instructions to reset your password.
            </p>
            <p className="text-3xs text-slate-400 leading-normal border-t border-slate-100 dark:border-slate-800 pt-3">
              If testing locally without custom SMTP credentials, the reset url is generated and printed directly to the backend node terminal logs (Ethereal Preview URL).
            </p>
            <Link href="/login" className="btn-gradient inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-semibold mt-4 shadow w-full justify-center">
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-slate-500 text-center leading-relaxed">
              Enter your email address and we'll send you a secure link to reset your password.
            </p>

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

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-gradient py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 text-sm"
            >
              {loading ? 'Sending link...' : 'Send Recovery Link'} <Send className="w-3.5 h-3.5" />
            </button>

            <Link href="/login" className="flex items-center justify-center gap-1.5 text-xs font-bold text-slate-400 hover:text-indigo-500 transition-colors pt-2">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </Link>
          </form>
        )}

      </div>
    </div>
  );
}
