'use client';

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { User, Mail, ShieldAlert, KeyRound, MapPin, Camera, Save, RefreshCw } from 'lucide-react';
import { updateProfile, changePassword, uploadAvatar, clearError } from '../../redux/authSlice';
import { useToast } from '../../components/Toast';

export default function Profile() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { showToast } = useToast();

  const { userInfo, loading, error, success, message } = useSelector((state) => state.auth);

  // Profile forms
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  
  // Addresses
  const [shippingAddress, setShippingAddress] = useState({
    street: '', city: '', state: '', postalCode: '', country: ''
  });
  const [billingAddress, setBillingAddress] = useState({
    street: '', city: '', state: '', postalCode: '', country: ''
  });

  // Password update
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (!userInfo) {
      router.push('/login');
      return;
    }
    setName(userInfo.name || '');
    setEmail(userInfo.email || '');

    if (userInfo.shippingAddress) {
      setShippingAddress({
        street: userInfo.shippingAddress.street || '',
        city: userInfo.shippingAddress.city || '',
        state: userInfo.shippingAddress.state || '',
        postalCode: userInfo.shippingAddress.postalCode || '',
        country: userInfo.shippingAddress.country || '',
      });
    }

    if (userInfo.billingAddress) {
      setBillingAddress({
        street: userInfo.billingAddress.street || '',
        city: userInfo.billingAddress.city || '',
        state: userInfo.billingAddress.state || '',
        postalCode: userInfo.billingAddress.postalCode || '',
        country: userInfo.billingAddress.country || '',
      });
    }
  }, [userInfo, router]);

  useEffect(() => {
    if (success) {
      showToast(message || 'Profile updated successfully!', 'success');
      dispatch(clearError());
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
    if (error) {
      showToast(error, 'error');
      dispatch(clearError());
    }
  }, [success, error, message, dispatch]);

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    dispatch(updateProfile({ name, email, shippingAddress, billingAddress }));
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }
    dispatch(changePassword({ oldPassword, newPassword }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append('avatar', file);
      dispatch(uploadAvatar(formData));
    }
  };

  if (!userInfo) {
    return null;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white mb-8">Profile Settings</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Card: Avatar and quick details */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm text-center flex flex-col items-center">
          
          <div className="relative group mb-4">
            {userInfo.avatar ? (
              <img src={userInfo.avatar} alt={userInfo.name} className="w-28 h-28 rounded-full object-cover border-4 border-indigo-100 dark:border-indigo-900 shadow-md" />
            ) : (
              <div className="w-28 h-28 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 flex items-center justify-center font-bold text-4xl shadow-md border-4 border-indigo-50">
                {userInfo.name.charAt(0).toUpperCase()}
              </div>
            )}
            
            <label className="absolute bottom-1 right-1 p-2 bg-indigo-600 hover:bg-indigo-500 rounded-full text-white cursor-pointer shadow-lg transition-transform hover:scale-105">
              <Camera className="w-4 h-4" />
              <input type="file" onChange={handleAvatarChange} accept="image/*" className="hidden" />
            </label>
          </div>

          <h3 className="font-extrabold text-lg text-slate-850 dark:text-white">{userInfo.name}</h3>
          <span className="text-xs text-slate-400 font-semibold uppercase mt-0.5">{userInfo.role} Account</span>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5 justify-center">
            <Mail className="w-3.5 h-3.5" /> {userInfo.email}
          </p>

          <div className="w-full border-t border-slate-50 dark:border-slate-850 my-6" />

          {/* Links shelf */}
          <div className="w-full flex flex-col gap-2">
            <a href="/profile/orders" className="w-full bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/20 dark:hover:bg-slate-800/80 text-indigo-600 dark:text-indigo-400 font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2">
              View Order History
            </a>
          </div>

        </div>

        {/* Right Cards: Forms updates */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Form: General info and Addresses */}
          <form onSubmit={handleProfileSubmit} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
            <h3 className="font-extrabold text-base text-slate-850 dark:text-white pb-3 border-b border-slate-50 dark:border-slate-800 flex items-center gap-2">
              <User className="w-5 h-5 text-indigo-500" /> Account & Address Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Shipping Addresses */}
              <div className="sm:col-span-2 space-y-4 pt-4 border-t border-slate-50 dark:border-slate-850">
                <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-indigo-400" /> Shipping Address
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-2xs font-bold text-slate-400 uppercase">Street Address</label>
                    <input
                      type="text"
                      value={shippingAddress.street}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-2xs font-bold text-slate-400 uppercase">City</label>
                    <input
                      type="text"
                      value={shippingAddress.city}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-2xs font-bold text-slate-400 uppercase">State</label>
                    <input
                      type="text"
                      value={shippingAddress.state}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-2xs font-bold text-slate-400 uppercase">Postal Code</label>
                    <input
                      type="text"
                      value={shippingAddress.postalCode}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-2xs font-bold text-slate-400 uppercase">Country</label>
                    <input
                      type="text"
                      value={shippingAddress.country}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Billing Addresses */}
              <div className="sm:col-span-2 space-y-4 pt-4 border-t border-slate-50 dark:border-slate-850">
                <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-indigo-400" /> Billing Address
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-2xs font-bold text-slate-400 uppercase">Street Address</label>
                    <input
                      type="text"
                      value={billingAddress.street}
                      onChange={(e) => setBillingAddress({ ...billingAddress, street: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-2xs font-bold text-slate-400 uppercase">City</label>
                    <input
                      type="text"
                      value={billingAddress.city}
                      onChange={(e) => setBillingAddress({ ...billingAddress, city: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-2xs font-bold text-slate-400 uppercase">State</label>
                    <input
                      type="text"
                      value={billingAddress.state}
                      onChange={(e) => setBillingAddress({ ...billingAddress, state: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-2xs font-bold text-slate-400 uppercase">Postal Code</label>
                    <input
                      type="text"
                      value={billingAddress.postalCode}
                      onChange={(e) => setBillingAddress({ ...billingAddress, postalCode: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-2xs font-bold text-slate-400 uppercase">Country</label>
                    <input
                      type="text"
                      value={billingAddress.country}
                      onChange={(e) => setBillingAddress({ ...billingAddress, country: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gradient px-6 py-3 rounded-xl font-bold text-sm shadow flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> Save Profile Changes
            </button>
          </form>

          {/* Form: Password changes */}
          <form onSubmit={handlePasswordSubmit} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
            <h3 className="font-extrabold text-base text-slate-850 dark:text-white pb-3 border-b border-slate-50 dark:border-slate-800 flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-indigo-500" /> Change Security Password
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold">
              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Current Password</label>
                <input
                  type="password"
                  required
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gradient px-6 py-3 rounded-xl font-bold text-sm shadow flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className="w-4 h-4 animate-spin-slow" /> Change Security Password
            </button>
          </form>

        </div>

      </div>
    </div>
  );
}
