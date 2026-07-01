'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { DollarSign, ShoppingCart, AlertTriangle, Layers, ArrowRight } from 'lucide-react';
import { adminFetchDashboardAnalytics } from '../../redux/orderSlice';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { dashboardAnalytics, loading } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(adminFetchDashboardAnalytics());
  }, [dispatch]);

  if (loading || !dashboardAnalytics) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
        <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  const { totalSales, totalOrders, outOfStockCount, totalProducts, salesHistory, lowStockProducts } = dashboardAnalytics;

  return (
    <div className="space-y-10">
      
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">Overview Dashboard</h1>
        <p className="text-xs text-slate-400 font-bold uppercase mt-0.5">Sales metrics and catalog metrics</p>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Sales */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-wider block">Total Sales</span>
            <span className="text-2xl font-black text-slate-800 dark:text-white">${totalSales.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="p-3.5 bg-green-50 dark:bg-green-950/20 text-green-600 rounded-2xl">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-wider block">Total Orders</span>
            <span className="text-2xl font-black text-slate-800 dark:text-white">{totalOrders}</span>
          </div>
          <div className="p-3.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-2xl">
            <ShoppingCart className="w-6 h-6" />
          </div>
        </div>

        {/* Total Products */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-wider block">Total Products</span>
            <span className="text-2xl font-black text-slate-800 dark:text-white">{totalProducts}</span>
          </div>
          <div className="p-3.5 bg-blue-50 dark:bg-blue-950/20 text-blue-500 rounded-2xl">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        {/* Out Of Stock warnings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-wider block">Out of Stock</span>
            <span className="text-2xl font-black text-red-650 dark:text-red-400">{outOfStockCount}</span>
          </div>
          <div className="p-3.5 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-2xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Sales Charts */}
      {salesHistory && salesHistory.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
          <h3 className="font-extrabold text-sm text-slate-850 dark:text-white uppercase tracking-wider">Revenue Analytics (Last 6 Months)</h3>
          <div className="h-80 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesHistory} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Area type="monotone" dataKey="Revenue" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Low Stock Warnings Grid */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
        <h3 className="font-extrabold text-sm text-slate-850 dark:text-white uppercase tracking-wider">Inventory Warning (Stock &lt;= 10)</h3>
        
        {lowStockProducts && lowStockProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider pb-2">
                  <th className="pb-3 pr-4">Product Name</th>
                  <th className="pb-3 pr-4">Category</th>
                  <th className="pb-3 pr-4">Unit Price</th>
                  <th className="pb-3 pr-4">Units Remaining</th>
                  <th className="pb-3 pr-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-850 font-semibold text-slate-700 dark:text-slate-200">
                {lowStockProducts.map((prod) => (
                  <tr key={prod._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20">
                    <td className="py-3.5 pr-4 font-bold text-slate-800 dark:text-white">{prod.name}</td>
                    <td className="py-3.5 pr-4 font-normal text-slate-500">{prod.category?.name || 'N/A'}</td>
                    <td className="py-3.5 pr-4 font-bold">${prod.price.toFixed(2)}</td>
                    <td className="py-3.5 pr-4 font-bold text-slate-800 dark:text-white">{prod.stock}</td>
                    <td className="py-3.5 pr-4 text-right">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-3xs font-extrabold uppercase ${prod.stock === 0 ? 'bg-red-50 text-red-700 dark:bg-red-950/30' : 'bg-amber-50 text-amber-700 dark:bg-amber-950/30'}`}>
                        {prod.stock === 0 ? 'Out of Stock' : 'Low Stock'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-slate-500 text-xs py-4 text-center">No inventory low-stock alerts. All products fully stocked.</p>
        )}
      </div>

    </div>
  );
}
