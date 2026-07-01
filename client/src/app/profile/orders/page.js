'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { Eye, ClipboardList, AlertCircle, ShoppingBag } from 'lucide-react';
import { fetchMyOrders } from '../../../redux/orderSlice';
import { TableSkeleton } from '../../../components/SkeletonLoader';

export default function MyOrders() {
  const dispatch = useDispatch();

  const { orders, loading, error } = useSelector((state) => state.orders);
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <TableSkeleton rows={5} cols={5} />
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400';
      case 'Shipped':
        return 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400';
      case 'Cancelled':
        return 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400';
      default:
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400';
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">Order History</h1>
        <p className="text-xs text-slate-400 mt-1 uppercase font-bold tracking-wider">Track and cancel your purchases</p>
      </div>

      {orders && orders.length > 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 text-slate-400 font-bold border-b border-slate-100 dark:border-slate-800 uppercase text-2xs tracking-widest">
                  <th className="px-6 py-4">Order Reference</th>
                  <th className="px-6 py-4">Purchase Date</th>
                  <th className="px-6 py-4">Items Count</th>
                  <th className="px-6 py-4">Total Amount</th>
                  <th className="px-6 py-4">Delivery Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60 font-semibold text-slate-700 dark:text-slate-200">
                {orders.map((order) => {
                  const itemsCount = order.orderItems.reduce((acc, item) => acc + item.quantity, 0);

                  return (
                    <tr key={order._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800 dark:text-white">
                        INV-{order._id.toString().substring(0, 8).toUpperCase()}
                      </td>
                      <td className="px-6 py-4 font-normal text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 font-normal text-slate-500">
                        {itemsCount} {itemsCount === 1 ? 'item' : 'items'}
                      </td>
                      <td className="px-6 py-4 font-bold">
                        ${order.totalPrice.toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-2xs font-extrabold uppercase ${getStatusColor(order.orderStatus)}`}>
                          {order.orderStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/profile/orders/${order._id}`}
                          className="inline-flex items-center gap-1 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white px-3.5 py-1.5 rounded-lg text-xs transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" /> Details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6">
          <ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="font-bold text-lg text-slate-800 dark:text-white">No Orders Placed Yet</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            You haven't purchased any items yet. Start shopping now to view order histories here.
          </p>
          <Link href="/shop" className="btn-gradient inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-semibold mt-4 shadow">
            <ShoppingBag className="w-4 h-4" /> Go to Shop
          </Link>
        </div>
      )}

    </div>
  );
}
