'use client';

import { useState } from 'react';
import { Mail, Phone, MapPin, Send, HelpCircle, HeartHandshake } from 'lucide-react';
import { useToast } from '../../components/Toast';

export default function Contact() {
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    // Simulate dispatch delay
    setTimeout(() => {
      setLoading(false);
      showToast('Support request submitted! We will respond shortly.', 'success');
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold text-xs px-4 py-1.5 rounded-full uppercase tracking-wider">
          Support desk
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white">Get in Touch</h1>
        <p className="text-sm text-slate-500">
          Have an inquiry, feedback, or need order support? Drop us a line and our representatives will reach out.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Support channels */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-105 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6 text-sm font-semibold text-slate-500">
            <h3 className="font-extrabold text-base text-slate-800 dark:text-white border-b border-slate-50 dark:border-slate-800 pb-3">
              Direct Channels
            </h3>

            <div className="flex gap-4">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-2xl flex-shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <span className="text-3xs text-slate-400 font-bold block uppercase">Email Support</span>
                <a href="mailto:support@modernecommerce.com" className="text-slate-800 dark:text-slate-200 hover:text-indigo-500">
                  support@modernecommerce.com
                </a>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-2xl flex-shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <span className="text-3xs text-slate-400 font-bold block uppercase">Phone Support</span>
                <a href="tel:+15550199" className="text-slate-800 dark:text-slate-200 hover:text-indigo-500">
                  +1 (555) 0199-0200
                </a>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-2xl flex-shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-3xs text-slate-400 font-bold block uppercase">Headquarters</span>
                <p className="text-slate-800 dark:text-slate-200 font-semibold leading-relaxed">
                  123 Premium Tech Lane <br />
                  Silicon Valley, CA 94025
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Your Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Email Address</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Subject</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Message Body</label>
                <textarea
                  required
                  rows={6}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Describe your inquiry in detail..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gradient px-6 py-3 rounded-xl font-bold text-sm shadow flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? 'Submitting query...' : 'Send Message'} <Send className="w-4 h-4" />
            </button>

          </form>
        </div>

      </div>

    </div>
  );
}
