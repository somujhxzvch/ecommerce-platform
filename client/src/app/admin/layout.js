'use client';

import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, ShoppingBag, FolderTree, ClipboardList, Users, MessageSquare, ArrowLeft, ShieldAlert } from 'lucide-react';
import { useToast } from '../../components/Toast';

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { showToast } = useToast();
  
  const { userInfo } = useSelector((state) => state.auth);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (!userInfo) {
      showToast('Please sign in to access administration panels', 'error');
      router.push('/login?redirect=admin');
    } else if (userInfo.role !== 'admin') {
      showToast('Access denied: Administrator role required', 'error');
      router.push('/');
    } else {
      setAuthorized(true);
    }
  }, [userInfo, router]);

  if (!authorized) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-red-500 mx-auto" />
        <h3 className="font-bold text-lg">Verifying Admin Access...</h3>
      </div>
    );
  }

  const sidebarLinks = [
    { name: 'Overview', path: '/admin', icon: <LayoutDashboard className="w-4 h-4" /> },
    { name: 'Products', path: '/admin/products', icon: <ShoppingBag className="w-4 h-4" /> },
    { name: 'Categories', path: '/admin/categories', icon: <FolderTree className="w-4 h-4" /> },
    { name: 'Orders', path: '/admin/orders', icon: <ClipboardList className="w-4 h-4" /> },
    { name: 'Users', path: '/admin/users', icon: <Users className="w-4 h-4" /> },
    { name: 'Reviews', path: '/admin/reviews', icon: <MessageSquare className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row">
      
      {/* Sidebar Drawer */}
      <aside className="w-full md:w-64 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-6 flex flex-col gap-8 flex-shrink-0">
        <div>
          <span className="text-3xs font-extrabold text-indigo-500 uppercase tracking-widest block">Control Center</span>
          <h2 className="text-lg font-black text-slate-800 dark:text-white mt-1">Admin Panel</h2>
        </div>

        <nav className="flex flex-col gap-1.5 flex-grow">
          {sidebarLinks.map((link) => {
            const isActive = pathname === link.path;
            return (
              <Link
                key={link.name}
                href={link.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${isActive ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-800'}`}
              >
                {link.icon} {link.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 dark:border-slate-855 pt-4">
          <Link href="/" className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-500 font-bold transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Store
          </Link>
        </div>
      </aside>

      {/* Main Admin Area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        {children}
      </main>

    </div>
  );
}
