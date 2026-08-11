import React, { useState } from 'react';
import { useSuppliers, useDeleteSupplier } from '../../api/hooks/useSuppliers';
import { Truck, Mail, Phone, Plus, Edit, Trash2, FileSpreadsheet } from 'lucide-react';
import { format } from 'date-fns';
import SupplierFormModal from '../../components/SupplierFormModal';
import Loader from '../../components/Loader';
import { exportToExcel } from '../../utils/excelExporter';

export default function Suppliers() {
  const { data: suppliers, isLoading } = useSuppliers();
  const deleteMutation = useDeleteSupplier();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  const handleAdd = () => {
    setSelectedSupplier(null);
    setIsModalOpen(true);
  };

  const handleEdit = (supplier) => {
    setSelectedSupplier(supplier);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this supplier?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleExport = () => {
    if (!suppliers || suppliers.length === 0) return;
    const data = suppliers.map(s => ({
      'Company Name': s.companyName || '-',
      'Contact Person / Name': s.name,
      'Phone': s.phone || '-',
      'Email': s.email || '-',
      'Address': s.address || '-',
      'Outstanding Debt ($)': Number(s.outstandingBalance || 0).toFixed(2)
    }));

    exportToExcel(data, 'Suppliers', 'Carwo_Diiriye_Suppliers_List');
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Suppliers</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage your suppliers and payables</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs shadow-md transition-all cursor-pointer"
          >
            <FileSpreadsheet size={16} />
            <span>Kala Soo Bax Excel</span>
          </button>
          <button 
            onClick={handleAdd}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium shadow-sm text-xs cursor-pointer"
          >
            <Plus size={16} />
            Add Supplier
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Supplier/Company Name</th>
                <th className="px-6 py-4">Contact Info</th>
                <th className="px-6 py-4 text-right">Outstanding Balance</th>
                <th className="px-6 py-4">Added Date</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan="100%" className="px-6 py-12">
                    <Loader message="Loading suppliers..." />
                  </td>
                </tr>
              ) : suppliers?.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                    <Truck className="h-12 w-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
                    <p>No suppliers found.</p>
                  </td>
                </tr>
              ) : (
                suppliers?.map((supplier) => (
                  <tr key={supplier.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {(supplier.companyName || supplier.name).charAt(0).toUpperCase()}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-medium text-slate-900 dark:text-white">{supplier.companyName || supplier.name}</span>
                          {supplier.companyName && <span className="text-xs text-slate-500 dark:text-slate-400">{supplier.name}</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1 text-slate-600 dark:text-slate-300">
                        {supplier.email && (
                          <div className="flex items-center gap-2">
                            <Mail size={14} className="text-slate-400" />
                            <span>{supplier.email}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <Phone size={14} className="text-slate-400" />
                          <span>{supplier.phone || 'N/A'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-red-600 dark:text-rose-400">
                      ${Number(supplier.outstandingBalance || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {format(new Date(supplier.createdAt), 'MMM dd, yyyy')}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-3">
                        <button 
                          onClick={() => handleEdit(supplier)}
                          className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors p-1" title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(supplier.id)}
                          className="text-slate-400 hover:text-red-600 transition-colors p-1" title="Delete"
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

      <SupplierFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        supplier={selectedSupplier} 
      />
    </div>
  );
}
