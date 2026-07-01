'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FolderTree, Plus, Trash2, FolderPlus } from 'lucide-react';
import { fetchCategories, adminCreateCategory, adminDeleteCategory, clearProductErrors } from '../../../redux/productSlice';
import { TableSkeleton } from '../../../components/SkeletonLoader';
import { useToast } from '../../../components/Toast';

export default function ManageCategories() {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const { categories, loading, error, success } = useSelector((state) => state.products);

  // Form Fields
  const [name, setName] = useState('');
  const [parent, setParent] = useState('');
  const [image, setImage] = useState('');

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    if (success) {
      showToast('Category processed successfully!', 'success');
      setName('');
      setParent('');
      setImage('');
      dispatch(clearProductErrors());
      dispatch(fetchCategories()); // Reload list
    }
    if (error) {
      showToast(error, 'error');
      dispatch(clearProductErrors());
    }
  }, [success, error, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Please enter category name', 'error');
      return;
    }
    dispatch(adminCreateCategory({ name, parent: parent || null, image }));
  };

  const handleDelete = (id, catName) => {
    if (window.confirm(`Are you sure you want to delete category: ${catName}? Children subcategories will become root categories.`)) {
      dispatch(adminDeleteCategory(id));
    }
  };

  if (loading && categories.length === 0) {
    return <TableSkeleton rows={5} cols={4} />;
  }

  // Filter categories to only list root categories in parent select options
  const rootCategories = categories.filter((c) => !c.parent);

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">Manage Categories</h1>
        <p className="text-xs text-slate-400 font-bold uppercase mt-0.5">CRUD categories and sub-categories</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Category Creation Form */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-105 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
          <h3 className="font-extrabold text-sm text-slate-850 dark:text-white pb-2 border-b border-slate-50 dark:border-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <FolderPlus className="w-4.5 h-4.5 text-indigo-500" /> Add Category
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
            <div className="space-y-1">
              <label className="text-2xs font-bold text-slate-400 uppercase">Category Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Smart Electronics"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div className="space-y-1">
              <label className="text-2xs font-bold text-slate-400 uppercase">Parent Category (Optional)</label>
              <select
                value={parent}
                onChange={(e) => setParent(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none text-slate-850 dark:text-slate-200"
              >
                <option value="">None (Make it Root)</option>
                {rootCategories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-2xs font-bold text-slate-400 uppercase">Category Banner Image URL</label>
              <input
                type="text"
                placeholder="e.g. https://unsplash.com/..."
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-gradient py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 text-sm"
            >
              <Plus className="w-4 h-4" /> Create Category
            </button>
          </form>
        </div>

        {/* Categories List table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          {categories && categories.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-850 text-slate-450 border-b border-slate-100 dark:border-slate-800 uppercase text-2xs tracking-widest font-bold">
                    <th className="px-6 py-4">Category Name</th>
                    <th className="px-6 py-4">Hierarchy Type</th>
                    <th className="px-6 py-4">Slug Reference</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-850 font-semibold text-slate-750 dark:text-slate-255">
                  {categories.map((cat) => (
                    <tr key={cat._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition-colors">
                      <td className="px-6 py-4 flex items-center gap-3">
                        {cat.image ? (
                          <img src={cat.image} alt="" className="w-8 h-8 rounded-lg object-cover bg-slate-50" />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 flex items-center justify-center">
                            <FolderTree className="w-4 h-4" />
                          </div>
                        )}
                        <span className="font-bold text-slate-800 dark:text-white">{cat.name}</span>
                      </td>
                      <td className="px-6 py-4">
                        {cat.parent ? (
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-650 dark:bg-slate-800 dark:text-slate-350 text-3xs uppercase font-extrabold">
                            Sub of {cat.parent.name}
                          </span>
                        ) : (
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-650 dark:bg-indigo-950/25 dark:text-indigo-400 text-3xs uppercase font-extrabold">
                            Root Category
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-400">{cat.slug}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDelete(cat._id, cat.name)}
                          className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                          aria-label="Delete category"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-16 p-6">
              <FolderTree className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">No Categories</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">
                All catalog categories have been deleted. Fill out the form to add your first category item.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
