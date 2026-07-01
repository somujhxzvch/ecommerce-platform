'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { ClipboardList, Eye, FileText } from 'lucide-react';
import { adminFetchAllOrders, adminUpdateOrderStatus, clearOrderErrors } from '../../../redux/orderSlice';
import { TableSkeleton } from '../../../components/SkeletonLoader';
import { useToast } from '../../../components/Toast';
import API from '../../../services/api';

export default function ManageOrders() {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const { orders, loading, error, success } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(adminFetchAllOrders());
  }, [dispatch]);

  const handleStatusChange = (id, status) => {
    dispatch(adminUpdateOrderStatus({ id, status }))
      .unwrap()
      .then(() => {
        showToast('Order status updated successfully!', 'success');
        dispatch(adminFetchAllOrders()); // Reload list
      })
      .catch((err) => {
        showToast(err || 'Failed to update order status', 'error');
      });
  };

  const handleDownloadInvoice = async (orderId) => {
    try {
      showToast('Preparing invoice PDF...', 'info');
      const response = await API.get(`/orders/${orderId}/invoice`, {
        responseType: 'blob',
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `invoice-${orderId.substring(0, 8).toUpperCase()}.pdf`;
      link.click();
      
      showToast('Invoice downloaded successfully!', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to download invoice', 'error');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-green-50 text-green-750 dark:bg-green-950/20 dark:text-green-400';
      case 'Shipped':
        return 'bg-blue-50 text-blue-755 dark:bg-blue-950/20 dark:text-blue-400';
      case 'Cancelled':
        return 'bg-red-50 text-red-750 dark:bg-red-950/20 dark:text-red-400';
      default:
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400';
    }
  };

  if (loading && orders.length === 0) {
    return <TableSkeleton rows={5} cols={6} />;
  }

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">Manage Orders</h1>
        <p className="text-xs text-slate-400 font-bold uppercase mt-0.5">Control client transactions and shipments</p>
      </div>

      {orders && orders.length > 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 text-slate-450 border-b border-slate-100 dark:border-slate-800 uppercase text-2xs tracking-widest font-bold">
                  <th className="px-6 py-4">Invoice Reference</th>
                  <th className="px-6 py-4">Client Name</th>
                  <th className="px-6 py-4">Total Amount</th>
                  <th className="px-6 py-4">Gateway</th>
                  <th className="px-6 py-4">Shipment Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-850 font-semibold text-slate-750 dark:text-slate-250">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-white">
                      INV-{order._id.toString().substring(0, 8).toUpperCase()}
                    </td>
                    <td className="px-6 py-4 font-normal">
                      <div className="flex flex-col">
                        <span className="text-slate-800 dark:text-white">{order.user?.name || 'Deleted Account'}</span>
                        <span className="text-3xs text-slate-400 font-medium">{order.user?.email || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-white">
                      ${order.totalPrice.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 font-normal text-slate-500">{order.paymentMethod}</td>
                    <td className="px-6 py-4">
                      <select
                        value={order.orderStatus}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-extrabold uppercase border-0 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${getStatusColor(order.orderStatus)}`}
                      >
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2 pt-5">
                      <button
                        onClick={() => handleDownloadInvoice(order._id)}
                        className="p-2 text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg"
                        aria-label="Download PDF Invoice"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                      <Link
                        href={`/profile/orders/${order._id}`}
                        className="p-2 text-indigo-650 dark:text-indigo-400 hover:bg-slate-150 dark:hover:bg-slate-850 rounded-lg"
                        aria-label="View invoice items details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-16 p-6">
          <ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="font-bold text-lg text-slate-800 dark:text-white">No Orders Placed</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">
            There are currently no purchases recorded in the database.
          </p>
        </div>
      )}

    </div>
  );
}
