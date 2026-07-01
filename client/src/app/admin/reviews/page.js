'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MessageSquare, Star, Trash2 } from 'lucide-react';
import { adminFetchAllReviews, adminDeleteReview, clearProductErrors } from '../../../redux/productSlice';
import { TableSkeleton } from '../../../components/SkeletonLoader';
import { useToast } from '../../../components/Toast';

export default function ManageReviews() {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const { reviews, loading, error, success } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(adminFetchAllReviews());
  }, [dispatch]);

  const handleDelete = (productId, reviewId) => {
    if (window.confirm('Are you sure you want to delete this review? This will update the product rating.')) {
      dispatch(adminDeleteReview({ productId, reviewId }))
        .unwrap()
        .then(() => {
          showToast('Review deleted successfully!', 'success');
          dispatch(adminFetchAllReviews()); // Reload list
        })
        .catch((err) => {
          showToast(err || 'Failed to delete review', 'error');
        });
    }
  };

  if (loading && reviews.length === 0) {
    return <TableSkeleton rows={5} cols={5} />;
  }

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">Manage Reviews</h1>
        <p className="text-xs text-slate-400 font-bold uppercase mt-0.5">Moderate client comments and ratings</p>
      </div>

      {reviews && reviews.length > 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 text-slate-450 border-b border-slate-100 dark:border-slate-800 uppercase text-2xs tracking-widest font-bold">
                  <th className="px-6 py-4">Product Name</th>
                  <th className="px-6 py-4">Client Name</th>
                  <th className="px-6 py-4">Rating</th>
                  <th className="px-6 py-4">Review Comment</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-850 font-semibold text-slate-750 dark:text-slate-250">
                {reviews.map((rev) => (
                  <tr key={rev._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-850 dark:text-white max-w-[180px] truncate">
                      {rev.product?.name || 'Deleted Product'}
                    </td>
                    <td className="px-6 py-4 font-normal">
                      <div className="flex flex-col">
                        <span className="text-slate-850 dark:text-white">{rev.user?.name || rev.name}</span>
                        <span className="text-3xs text-slate-400 font-medium">{rev.user?.email || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200 dark:text-slate-700'}`}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-normal text-slate-500 max-w-[300px] truncate">
                      "{rev.comment}"
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(rev.product?._id || rev.product, rev._id)}
                        disabled={!rev.product}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors disabled:opacity-40"
                        title="Delete this review post"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-16 p-6">
          <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="font-bold text-lg text-slate-800 dark:text-white">No Reviews Found</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">
            Customers have not submitted any product review ratings yet.
          </p>
        </div>
      )}

    </div>
  );
}
