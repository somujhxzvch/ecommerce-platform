'use client';

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Save, ArrowLeft, Plus, X, UploadCloud } from 'lucide-react';
import { fetchProductDetails, adminUpdateProduct, fetchCategories, clearProductErrors } from '../../../../redux/productSlice';
import { ProductDetailSkeleton } from '../../../../components/SkeletonLoader';
import { useToast } from '../../../../components/Toast';

export default function EditProduct({ params }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const { id } = params;
  const { showToast } = useToast();

  const { product, categories, loading, error, success } = useSelector((state) => state.products);

  // Form Fields
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);

  // Variants Fields
  const [variants, setVariants] = useState([]);
  const [vSize, setVSize] = useState('');
  const [vColor, setVColor] = useState('');
  const [vStock, setVStock] = useState('');

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchProductDetails(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (product) {
      setName(product.name || '');
      setBrand(product.brand || '');
      setPrice(product.price || '');
      setCompareAtPrice(product.compareAtPrice || '0');
      setStock(product.stock || '0');
      setCategory(product.category?._id || '');
      setDescription(product.description || '');
      setIsFeatured(product.isFeatured || false);
      setExistingImages(product.images || []);
      setVariants(product.variants || []);
    }
  }, [product]);

  useEffect(() => {
    if (success) {
      showToast('Product updated successfully!', 'success');
      dispatch(clearProductErrors());
      router.push('/admin/products');
    }
    if (error) {
      showToast(error, 'error');
      dispatch(clearProductErrors());
    }
  }, [success, error, dispatch, router]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);

    const previews = files.map((file) => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const handleAddVariant = () => {
    if (!vSize && !vColor) {
      showToast('Please specify a size or color for variant', 'error');
      return;
    }
    const sku = `${brand.substring(0, 3)}-VAR-${Date.now().toString().slice(-4)}`.toUpperCase();
    const newVariant = {
      size: vSize,
      color: vColor,
      stock: Number(vStock || '0'),
      sku,
    };

    setVariants([...variants, newVariant]);
    setVSize('');
    setVColor('');
    setVStock('');
  };

  const handleRemoveVariant = (index) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!category) {
      showToast('Please select a category', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('name', name);
    formData.append('brand', brand);
    formData.append('price', price);
    formData.append('compareAtPrice', compareAtPrice || '0');
    formData.append('stock', stock);
    formData.append('category', category);
    formData.append('description', description);
    formData.append('isFeatured', isFeatured);
    formData.append('variants', JSON.stringify(variants));

    if (images.length > 0) {
      images.forEach((file) => {
        formData.append('images', file);
      });
    } else {
      // Send existing images back if no new files are uploaded
      formData.append('images', JSON.stringify(existingImages));
    }

    dispatch(adminUpdateProduct({ id, formData }));
  };

  if (loading && !product) {
    return <ProductDetailSkeleton />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      <div>
        <Link href="/admin/products" className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-indigo-500 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Products List
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white mt-3">Edit Product</h1>
        <p className="text-xs text-slate-400 font-bold uppercase mt-0.5">Modify specifications of an existing catalog item</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Core Product Fields */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm text-slate-850 dark:text-white pb-2 border-b border-slate-50 dark:border-slate-800 uppercase tracking-wider">Product Info</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Product Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. iPhone 15 Pro Max"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Brand Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apple"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Category</label>
                <select
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Unit Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="1199.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Compare At Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="1299.00"
                  value={compareAtPrice}
                  onChange={(e) => setCompareAtPrice(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Total Inventory Stock</label>
                <input
                  type="number"
                  required
                  placeholder="30"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-2 flex flex-col justify-end pb-1.5">
                <label htmlFor="isFeatured" className="flex items-center gap-2 select-none cursor-pointer">
                  <input
                    type="checkbox"
                    id="isFeatured"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 w-4 h-4"
                  />
                  <span className="text-xs font-semibold text-slate-650 dark:text-slate-350">Feature this product on homepage</span>
                </label>
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-2xs font-bold text-slate-400 uppercase">Product Description</label>
                <textarea
                  required
                  rows={6}
                  placeholder="Provide an extensive product overview..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Variants Configuration */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm text-slate-850 dark:text-white pb-2 border-b border-slate-50 dark:border-slate-800 uppercase tracking-wider">Product Variants</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs font-semibold items-end bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80">
              <div className="space-y-1">
                <label className="text-3xs font-bold text-slate-450 uppercase">Size / Option</label>
                <input
                  type="text"
                  placeholder="e.g. 256GB / 9"
                  value={vSize}
                  onChange={(e) => setVSize(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-3xs font-bold text-slate-450 uppercase">Color</label>
                <input
                  type="text"
                  placeholder="e.g. Silver / Red"
                  value={vColor}
                  onChange={(e) => setVColor(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-3xs font-bold text-slate-450 uppercase">Stock</label>
                <input
                  type="number"
                  placeholder="10"
                  value={vStock}
                  onChange={(e) => setVStock(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-sm focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleAddVariant}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 h-[38px] shadow-sm"
              >
                <Plus className="w-4 h-4" /> Add Variant
              </button>
            </div>

            {/* Variants table */}
            {variants.length > 0 && (
              <div className="overflow-x-auto pt-2">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider pb-1.5">
                      <th className="pb-2">Option</th>
                      <th className="pb-2">Color</th>
                      <th className="pb-2">SKU</th>
                      <th className="pb-2">Stock</th>
                      <th className="pb-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-850 font-semibold text-slate-750 dark:text-slate-250">
                    {variants.map((v, index) => (
                      <tr key={index}>
                        <td className="py-2.5">{v.size || '—'}</td>
                        <td className="py-2.5">{v.color || '—'}</td>
                        <td className="py-2.5 font-mono text-3xs text-slate-400">{v.sku}</td>
                        <td className="py-2.5 font-bold">{v.stock}</td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(index)}
                            className="p-1 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 rounded-lg transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Media Attachments Panel */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
            <h3 className="font-extrabold text-sm text-slate-850 dark:text-white pb-2 border-b border-slate-50 dark:border-slate-800 uppercase tracking-wider">Product Gallery</h3>
            
            <div className="space-y-4">
              {/* Existing Images */}
              {existingImages.length > 0 && (
                <div className="space-y-2">
                  <span className="text-3xs text-slate-400 font-bold uppercase block">Current Images</span>
                  <div className="grid grid-cols-3 gap-2">
                    {existingImages.map((src, idx) => (
                      <div key={idx} className="aspect-square bg-slate-50 dark:bg-slate-950 rounded-xl overflow-hidden border border-slate-100 relative group border-slate-100 dark:border-slate-800">
                        <img src={src} alt="" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <label className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-indigo-500 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer text-center group transition-colors">
                <UploadCloud className="w-8 h-8 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 mt-2 block">Upload New Images</span>
                <span className="text-3xs text-slate-450 mt-1 block uppercase">PNG, JPG up to 5MB (Replaces current)</span>
                <input
                  type="file"
                  multiple
                  onChange={handleImageChange}
                  accept="image/*"
                  className="hidden"
                />
              </label>

              {/* Previews */}
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-3 gap-3 pt-2">
                  {imagePreviews.map((src, idx) => (
                    <div key={idx} className="aspect-square bg-slate-50 dark:bg-slate-950 rounded-xl overflow-hidden border border-slate-100 relative group border-slate-100 dark:border-slate-800">
                      <img src={src} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-gradient py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 text-xs"
            >
              <Save className="w-4.5 h-4.5" /> Save Changes & Update
            </button>
          </div>
        </div>

      </form>
    </div>
  );
}
