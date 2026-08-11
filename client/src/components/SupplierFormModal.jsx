import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCreateSupplier, useUpdateSupplier } from '../api/hooks/useSuppliers';
import toast from 'react-hot-toast';

export default function SupplierFormModal({ isOpen, onClose, supplier = null }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  
  const createMutation = useCreateSupplier();
  const updateMutation = useUpdateSupplier();

  useEffect(() => {
    if (supplier) {
      reset({
        name: supplier.name,
        companyName: supplier.companyName || '',
        email: supplier.email || '',
        phone: supplier.phone || '',
        address: supplier.address || '',
        outstandingBalance: supplier.outstandingBalance || 0,
      });
    } else {
      reset({});
    }
  }, [supplier, reset, isOpen]);

  const onSubmit = async (data) => {
    if (!data.name?.trim()) {
      return toast.error('Contact Person / Supplier Name is required (Magaca supplier-ka waa qasab)');
    }

    // Parse numbers
    const payload = {
      ...data,
      name: data.name.trim(),
      companyName: data.companyName?.trim() || '',
      email: data.email?.trim() || '',
      phone: data.phone?.trim() || '',
      address: data.address?.trim() || '',
      outstandingBalance: Number(data.outstandingBalance) || 0,
    };

    if (supplier) {
      updateMutation.mutate({ id: supplier.id, ...payload }, {
        onSuccess: () => { onClose(); reset(); }
      });
    } else {
      createMutation.mutate(payload, {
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
          className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-800"
        >
          <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {supplier ? 'Edit Supplier' : 'Add New Supplier'}
            </h2>
            <button onClick={onClose} className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 overflow-y-auto max-h-[70vh]">
            <div className="grid grid-cols-1 gap-6">
              
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Company Name</label>
                <input type="text" {...register('companyName')} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" placeholder="e.g. ABC Wholesalers" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Contact Person / Supplier Name *</label>
                <input type="text" {...register('name', { required: "Name is required" })} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" placeholder="e.g. John Doe" />
                {errors.name && <span className="text-xs text-red-500 mt-1">{errors.name.message}</span>}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Phone</label>
                  <input type="text" {...register('phone')} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" placeholder="e.g. +252 61..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                  <input type="email" {...register('email')} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" placeholder="e.g. info@abc.com" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Address</label>
                <textarea {...register('address')} rows="3" className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" placeholder="Supplier address..."></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Initial Outstanding Balance</label>
                <input type="number" step="0.01" {...register('outstandingBalance')} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" />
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
                {supplier ? 'Update Supplier' : 'Save Supplier'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
