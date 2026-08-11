import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePurchases, useDeletePurchase } from '../../api/hooks/usePurchases';
import { FileText, Eye, Download, Plus, Edit, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { exportToExcel } from '../../utils/excelExporter';
import Loader from '../../components/Loader';

export default function PurchasesList() {
  const { data: purchases, isLoading } = usePurchases();
  const deleteMutation = useDeletePurchase();
  const navigate = useNavigate();

  const handleExport = () => {
    if (!purchases || purchases.length === 0) return;

    const data = purchases.map(purchase => {
      const productNames = purchase.items?.map(item => item.product?.name).join(', ') || 'N/A';
      return {
        'Reference No': purchase.referenceNo,
        'Date': format(new Date(purchase.date || purchase.createdAt), 'yyyy-MM-dd HH:mm'),
        'Supplier': purchase.supplier?.companyName || purchase.supplier?.name || 'General Supplier',
        'Products': productNames,
        'Status': purchase.status,
        'Payment Status': purchase.paymentStatus,
        'Grand Total ($)': Number(purchase.grandTotal || 0).toFixed(2),
        'Paid Amount ($)': Number(purchase.paidAmount || 0).toFixed(2),
        'Due Amount ($)': Number(purchase.dueAmount || 0).toFixed(2)
      };
    });

    exportToExcel(data, 'Purchases', 'Carwo_Diiriye_Purchases_List');
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this purchase?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleEdit = (id) => {
    navigate(`/dashboard/purchases/edit/${id}`);
  };

  

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Purchases</h1>
          <p className="text-slate-500 dark:text-slate-400">View and manage all purchase records</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExport}
            disabled={!purchases || purchases.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-medium text-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Download size={16} />
            Export
          </button>
          <Link to="/dashboard/purchases/create" className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium shadow-sm text-xs cursor-pointer">
            <Plus size={16} />
            New Purchase
          </Link>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Supplier</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Payment</th>
                <th className="px-6 py-4 text-right">Grand Total</th>
                <th className="px-6 py-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan="100%" className="px-6 py-12">
                    <Loader message="Loading purchases..." />
                  </td>
                </tr>
              ) : purchases?.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                    <FileText className="h-12 w-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
                    <p>No purchases found.</p>
                  </td>
                </tr>
              ) : (
                purchases?.map((purchase) => (
                  <tr key={purchase.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {(purchase.date || purchase.createdAt) ? format(new Date(purchase.date || purchase.createdAt), 'MMM dd, yyyy HH:mm') : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-slate-700 dark:text-slate-200 font-medium">
                      {purchase.supplier?.companyName || purchase.supplier?.name || 'General Supplier'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                        ${purchase.status === 'RECEIVED' ? 'bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300' : 
                          purchase.status === 'RETURNED' ? 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300' : 
                          'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/60 dark:text-yellow-300'}
                      `}>
                        {purchase.status ? String(purchase.status).toLowerCase() : 'received'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                        ${purchase.paymentStatus === 'PAID' ? 'bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300' : 
                          purchase.paymentStatus === 'PARTIAL' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300'}
                      `}>
                        {purchase.paymentStatus ? String(purchase.paymentStatus).toLowerCase() : 'unpaid'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-slate-900 dark:text-white">
                      ${Number(purchase.grandTotal || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center items-center gap-2">
                        <button 
                          onClick={() => handleEdit(purchase.id)}
                          className="text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors p-1" title="Edit Purchase"
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(purchase.id)}
                          className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors p-1" title="Delete Purchase"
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
    </div>
  );
}
