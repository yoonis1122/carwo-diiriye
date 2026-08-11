import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCreateExpense, useUpdateExpense } from '../api/hooks/useExpenses';
import { useExpenseCategories } from '../api/hooks/useExpenseCategories';
import toast from 'react-hot-toast';

export default function ExpenseFormModal({ isOpen, onClose, expense = null }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  
  const createMutation = useCreateExpense();
  const updateMutation = useUpdateExpense();
  const { data: categories = [] } = useExpenseCategories();

  useEffect(() => {
    if (expense) {
      // Form expects 'YYYY-MM-DD' if input type is date
      const dateFormatted = expense.date ? new Date(expense.date).toISOString().split('T')[0] : '';
      
      reset({
        categoryId: expense.categoryId,
        amount: expense.amount,
        date: dateFormatted,
        note: expense.note || '',
      });
    } else {
      reset({
        date: new Date().toISOString().split('T')[0]
      });
    }
  }, [expense, reset, isOpen]);

  const onSubmit = async (data) => {
    if (!data.categoryId) {
      return toast.error('Expense Category is required (Dooro nooca kharashka)');
    }
    if (!data.amount || Number(data.amount) <= 0) {
      return toast.error('Valid Expense Amount is required (Geli lacag sax ah)');
    }
    if (!data.date) {
      return toast.error('Date is required (Geli taariikhda)');
    }

    const payload = {
      ...data,
      categoryId: Number(data.categoryId),
      amount: Number(data.amount),
      date: new Date(data.date).toISOString(),
      note: data.note?.trim() || '',
    };

    if (expense) {
      updateMutation.mutate({ id: expense.id, ...payload }, {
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
              {expense ? 'Edit Expense' : 'Record New Expense'}
            </h2>
            <button onClick={onClose} className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 overflow-y-auto max-h-[70vh]">
            <div className="grid grid-cols-1 gap-6">
              
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Expense Category *</label>
                <select 
                  {...register('categoryId', { required: "Category is required" })} 
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none"
                >
                  <option value="">Select Category</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                {errors.categoryId && <span className="text-xs text-red-500 mt-1">{errors.categoryId.message}</span>}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Amount *</label>
                  <input type="number" step="0.01" {...register('amount', { required: "Amount is required" })} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" placeholder="0.00" />
                  {errors.amount && <span className="text-xs text-red-500 mt-1">{errors.amount.message}</span>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Date *</label>
                  <input type="date" {...register('date', { required: "Date is required" })} className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Note / Description</label>
                <textarea {...register('note')} rows="3" className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none" placeholder="Reason for this expense..."></textarea>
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
                {expense ? 'Update Expense' : 'Save Expense'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
