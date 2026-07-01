'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { Plus, Edit3, Trash2, Search, AlertCircle, ShoppingBag } from 'lucide-react';
import { fetchProducts, adminDeleteProduct, clearProductErrors } from '../../../redux/productSlice';
import { TableSkeleton } from '../../../components/SkeletonLoader';
import { useToast } from '../../../components/Toast';

export default function ManageProducts() {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const { products, loading, error, success } = useSelector((state) => state.products);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    dispatch(fetchProducts({ limit: 100 })); // Load all products for admin list
  }, [dispatch]);

  useEffect(() => {
    if (success) {
      showToast('Product deleted successfully!', 'success');
      dispatch(clearProductErrors());
      dispatch(fetchProducts({ limit: 100 })); // Reload list
    }
    if (error) {
      showToast(error, 'error');
      dispatch(clearProductErrors());
    }
  }, [success, error, dispatch]);

  const handleDelete = (id, name) => {
    if (window.confirm(`Are you sure you want to delete product: ${name}?`)) {
      dispatch(adminDeleteProduct(id));
    }
  };

  const filteredProducts = products.filter((prod) =>
    prod.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prod.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && products.length === 0) {
    return <TableSkeleton rows={5} cols={5} />;
  }

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">Manage Products</h1>
          <p className="text-xs text-slate-400 font-bold uppercase mt-0.5">CRUD product inventory items</p>
        </div>

        <Link
          href="/admin/products/add"
          className="btn-gradient inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold shadow-md w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" /> Add New Product
        </Link>
      </div>

      {/* Control bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-105 dark:border-slate-800/80 p-4 rounded-2xl flex items-center justify-between shadow-sm">
        <div className="relative max-w-sm w-full">
          <input
            type="text"
            placeholder="Search products by name/brand..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-indigo-500 text-xs"
          />
          <Search className="absolute left-3.5 top-2.5 text-slate-400 w-4 h-4" />
        </div>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-105 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 text-slate-450 border-b border-slate-100 dark:border-slate-800 uppercase text-2xs tracking-widest font-bold">
                  <th className="px-6 py-4">Product Info</th>
                  <th className="px-6 py-4">Brand</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Stock</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-850 font-semibold text-slate-750 dark:text-slate-250">
                {filteredProducts.map((prod) => (
                  <tr key={prod._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/25 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <img src={prod.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-50 border border-slate-100 dark:border-slate-850" />
                      <div>
                        <span className="font-bold text-slate-800 dark:text-white line-clamp-1">{prod.name}</span>
                        <span className="text-3xs text-slate-400 font-medium block mt-0.5">{prod.category?.name || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-normal text-slate-500">{prod.brand}</td>
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-white">${prod.price.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-2xs font-extrabold uppercase ${prod.stock === 0 ? 'bg-red-50 text-red-750 dark:bg-red-950/20' : 'bg-slate-50 text-slate-700 dark:bg-slate-850 dark:text-slate-350'}`}>
                        {prod.stock === 0 ? 'Out of Stock' : `${prod.stock} left`}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2 pt-5">
                      <Link
                        href={`/admin/products/edit/${prod._id}`}
                        className="p-2 text-indigo-650 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/20 rounded-lg transition-colors"
                        aria-label="Edit product"
                      >
                        <Edit3 className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(prod._id, prod.name)}
                        className="p-2 text-red-500 hover:bg-red-55 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                        aria-label="Delete product"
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
        <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="font-bold text-lg text-slate-800 dark:text-white">No Products Found</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            Try resetting your search query or add a brand new product to start populating your catalog.
          </p>
        </div>
      )}

    </div>
  );
}
