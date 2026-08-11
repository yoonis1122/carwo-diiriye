import React, { useState } from 'react';
import { useExpenses, useDeleteExpense } from '../../api/hooks/useExpenses';
import { Receipt, FileText, Plus, Edit, Trash2, Download, FileSpreadsheet } from 'lucide-react';
import { format } from 'date-fns';
import ExpenseFormModal from '../../components/ExpenseFormModal';
import Loader from '../../components/Loader';
import { exportToExcel } from '../../utils/excelExporter';

export default function ExpensesList() {
  const { data: expenses, isLoading } = useExpenses();
  const deleteMutation = useDeleteExpense();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);

  const handleAdd = () => {
    setSelectedExpense(null);
    setIsModalOpen(true);
  };

  const handleEdit = (expense) => {
    setSelectedExpense(expense);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleExport = () => {
    if (!expenses || expenses.length === 0) return;
    
    const data = expenses.map(exp => ({
      'Reference No': exp.referenceNo,
      'Date': format(new Date(exp.date), 'yyyy-MM-dd HH:mm'),
      'Category': exp.category?.name || 'General',
      'Amount ($)': Number(exp.amount).toFixed(2),
      'User': `${exp.user?.firstName || ''} ${exp.user?.lastName || ''}`.trim(),
      'Note': exp.note || '-'
    }));
    
    exportToExcel(data, 'Expenses', 'Carwo_Diiriye_Expenses_List');
  };

  

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Expenses</h1>
          <p className="text-slate-500 dark:text-slate-400">Track and manage your company expenses</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors font-medium text-xs shadow-sm cursor-pointer"
          >
            <Download size={16} />
            Export
          </button>
          <button 
            onClick={handleAdd}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium shadow-sm text-xs cursor-pointer"
          >
            <Plus size={16} />
            Record Expense
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Recorded By</th>
                <th className="px-6 py-4">Note</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan="100%" className="px-6 py-12">
                    <Loader message="Loading expenses..." />
                  </td>
                </tr>
              ) : expenses?.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                    <Receipt className="h-12 w-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
                    <p>No expenses recorded yet.</p>
                  </td>
                </tr>
              ) : (
                expenses?.map((expense) => (
                  <tr key={expense.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {format(new Date(expense.date), 'MMM dd, yyyy')}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                        {expense.category?.name || 'Unknown'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                      ${Number(expense.amount || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {expense.user?.firstName} {expense.user?.lastName}
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 truncate max-w-[200px]" title={expense.note}>
                      {expense.note || '-'}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-3">
                        <button 
                          onClick={() => handleEdit(expense)}
                          className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors p-1" title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(expense.id)}
                          className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors p-1" title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ExpenseFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        expense={selectedExpense} 
      />
    </div>
  );
}
