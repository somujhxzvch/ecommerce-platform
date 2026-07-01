'use client';

import { Shield, Sparkles, HeartHandshake, Eye } from 'lucide-react';

const teamMembers = [
  { name: 'Sarah Jenkins', role: 'CEO & Founder', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300' },
  { name: 'David Chen', role: 'Head of Product Design', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300' },
  { name: 'Elena Rostova', role: 'Lead Software Architect', image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300' },
];

export default function About() {
  return (
    <div className="space-y-16 pb-20 pt-10">
      
      {/* Hero Core */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-6">
        <span className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold text-xs px-4 py-1.5 rounded-full uppercase tracking-wider">
          Our Mission
        </span>
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-800 dark:text-white leading-tight">
          Redefining the Premium <br />
          E-Commerce Experience
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-2xl mx-auto">
          We believe shopping should be an inspiring, seamless journey. From meticulous curation of product specifications to glassmorphic visual designs, every touchpoint is crafted with intent.
        </p>
      </section>

      {/* Philosophy Row */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-slate-900 border border-slate-105 dark:border-slate-800 p-6 rounded-3xl text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-2xl flex items-center justify-center mx-auto border border-indigo-100 dark:border-indigo-900/10">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Meticulous Curation</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              We partner exclusively with verified global brands, auditing supply lines and certifications to host only genuine, top-tier inventories.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-105 dark:border-slate-800 p-6 rounded-3xl text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-2xl flex items-center justify-center mx-auto border border-indigo-100 dark:border-indigo-900/10">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">End-To-End Security</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Equipped with tokenized Stripe payment checkouts, secure cookies, and full JWT role gates, your checkout details remain private.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-105 dark:border-slate-800 p-6 rounded-3xl text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-2xl flex items-center justify-center mx-auto border border-indigo-100 dark:border-indigo-900/10">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Dedicated Service</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Our service coordinators are available 24/7. Standard requests receive resolutions within minutes.
            </p>
          </div>
        </div>
      </section>

      {/* Leadership Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-850 dark:text-white">Our Leadership</h2>
          <p className="text-xs text-slate-400 mt-1 uppercase font-bold tracking-wider">The innovators behind ModernShop</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {teamMembers.map((member) => (
            <div key={member.name} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-3xl text-center shadow-sm space-y-4">
              <img src={member.image} alt={member.name} className="w-full aspect-square object-cover rounded-2xl" />
              <div>
                <h4 className="font-extrabold text-slate-800 dark:text-white text-sm">{member.name}</h4>
                <span className="text-3xs text-slate-400 uppercase font-bold block mt-0.5">{member.role}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
