import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X, Upload, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCreateProduct, useUpdateProduct } from '../api/hooks/useProducts';
import { useCategories } from '../api/hooks/useCategories';
import { useUnits } from '../api/hooks/useUnits';
import { useWarehouses } from '../api/hooks/useWarehouses';
import toast from 'react-hot-toast';

export default function ProductFormModal({ isOpen, onClose, product = null }) {
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm();
  
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  
  const { data: categories = [] } = useCategories();
  const { data: units = [] } = useUnits();
  const { data: warehouses = [] } = useWarehouses();

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        sku: product.sku,
        categoryId: product.categoryId,
        unitId: product.unitId,
        warehouseId: product.warehouseId,
        purchasePrice: product.purchasePrice,
        sellingPrice: product.sellingPrice,
        tax: product.tax || 0,
        currentStock: product.currentStock,
        minimumStock: product.minimumStock || 0,
        imageUrl: product.imageUrl || '',
      });
    } else {
      reset({});
    }
  }, [product, reset, isOpen]);

  const onSubmit = async (data) => {
    if (!data.name?.trim()) {
      return toast.error('Product Name is required (Magaca alaabta waa qasab)');
    }
    if (!data.sku?.trim()) {
      return toast.error('SKU is required (SKU-ga alaabta waa qasab)');
    }
    if (!data.categoryId) {
      return toast.error('Category is required (Dooro qaybta alaabta)');
    }
    if (!data.unitId) {
      return toast.error('Unit is required (Dooro unit-ka alaabta)');
    }
    if (data.purchasePrice === undefined || data.purchasePrice === '' || Number(data.purchasePrice) < 0) {
      return toast.error('Valid Purchase Price is required (Geli qiimaha lagu soo iibiyay)');
    }
    if (data.sellingPrice === undefined || data.sellingPrice === '' || Number(data.sellingPrice) < 0) {
      return toast.error('Valid Selling Price is required (Geli qiimaha loo iibinayo)');
    }

    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (key === 'image' && data.image?.[0]) {
        formData.append('image', data.image[0]);
      } else if (key !== 'image' && data[key] !== undefined && data[key] !== null) {
        const val = typeof data[key] === 'string' ? data[key].trim() : data[key];
        formData.append(key, val);
      }
    });

    if (product) {
      updateMutation.mutate({ id: product.id, formData }, {
        onSuccess: () => { onClose(); reset(); }
      });
    } else {
      createMutation.mutate(formData, {
        onSuccess: () => { onClose(); reset(); }
      });
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" 
          onClick={onClose}
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
        >
          <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {product ? 'Edit Product' : 'Add New Product'}
            </h2>
            <button onClick={onClose} className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 overflow-y-auto max-h-[70vh]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Image Upload Area */}
              <div className="md:col-span-2 space-y-3">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Product Image</label>
                
                <div className="flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 dark:border-slate-700 border-dashed rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className="space-y-1 text-center">
                    <Upload className="mx-auto h-12 w-12 text-slate-400" />
                    <div className="flex text-sm text-slate-600 dark:text-slate-400 justify-center">
                      <label htmlFor="file-upload" className="relative cursor-pointer rounded-md font-medium text-primary hover:text-primary/80 focus-within:outline-none">
                        <span>Upload a file</span>
                        <input id="file-upload" type="file" className="sr-only" {...register('image')} accept="image/*" />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-slate-500">PNG, JPG, WEBP up to 5MB</p>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-slate-500 sm:text-sm font-medium">Link URL</span>
                  </div>
                  <input
                    type="url"
                    {...register('imageUrl')}
                    placeholder="Or paste an image link here (e.g., https://.../image.jpg)"
                    className="w-full pl-20 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
              </div>

              {/* Basic Details */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Product Name *</label>
                <input type="text" {...register('name', { required: true })} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">SKU *</label>
                <input type="text" {...register('sku', { required: true })} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" />
              </div>

              {/* Categorization */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category *</label>
                <select {...register('categoryId', { required: true })} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none">
                  <option value="">Select Category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Unit *</label>
                <select {...register('unitId', { required: true })} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none">
                  <option value="">Select Unit</option>
                  {units.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Warehouse *</label>
                <select {...register('warehouseId', { required: true })} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none">
                  <option value="">Select Warehouse</option>
                  {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>

              {/* Pricing & Stock */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Purchase Price *</label>
                <input type="number" step="0.01" {...register('purchasePrice', { required: true })} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Selling Price *</label>
                <input type="number" step="0.01" {...register('sellingPrice', { required: true })} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Tax (%)</label>
                <input type="number" step="0.01" {...register('tax')} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" placeholder="0" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Current Stock *</label>
                <input type="number" {...register('currentStock', { required: true })} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Minimum Stock Alert</label>
                <input type="number" {...register('minimumStock')} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" placeholder="10" />
              </div>

            </div>

            <div className="mt-8 flex justify-end gap-3">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium transition-colors">
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={isLoading}
                className="px-6 py-2 rounded-lg bg-primary hover:bg-primary/90 text-white font-medium shadow-md shadow-primary/20 flex items-center gap-2 transition-colors disabled:opacity-70"
              >
                {isLoading && <Loader2 className="animate-spin" size={18} />}
                {product ? 'Update Product' : 'Save Product'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
