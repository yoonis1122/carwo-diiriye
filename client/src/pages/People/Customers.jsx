import React, { useState } from 'react';
import { useCustomers, useDeleteCustomer } from '../../api/hooks/useCustomers';
import { Users, Mail, Phone, Plus, Edit, Trash2, FileSpreadsheet, Eye, Tag, Receipt, X, UserCheck } from 'lucide-react';
import { format } from 'date-fns';
import CustomerFormModal from '../../components/CustomerFormModal';
import Loader from '../../components/Loader';
import { exportToExcel } from '../../utils/excelExporter';

export default function Customers() {
  const { data: customers, isLoading } = useCustomers();
  const deleteMutation = useDeleteCustomer();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  
  // History Modal State
  const [viewHistoryCustomer, setViewHistoryCustomer] = useState(null);

  const handleAdd = () => {
    setSelectedCustomer(null);
    setIsModalOpen(true);
  };

  const handleEdit = (customer) => {
    setSelectedCustomer(customer);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleExport = () => {
    if (!customers || customers.length === 0) return;
    const data = customers.map(c => {
      const totalDiscount = c.sales?.reduce((sum, s) => sum + Number(s.discount || 0), 0) || 0;
      const totalTax = c.sales?.reduce((sum, s) => sum + Number(s.taxAmount || 0), 0) || 0;

      return {
        'Customer Name': c.name,
        'Phone': c.phone || '-',
        'Email': c.email || '-',
        'Address': c.address || '-',
        'Total Discount Received ($)': totalDiscount.toFixed(2),
        'Total Tax ($)': totalTax.toFixed(2),
        'Outstanding Balance / Deynta ($)': Number(c.outstandingBalance || 0).toFixed(2)
      };
    });

    exportToExcel(data, 'Customers', 'Carwo_Diiriye_Customers_List');
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Customers</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage your customer relationships, debt balances, and discounts</p>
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
            Add Customer
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Customer Name</th>
                <th className="px-6 py-4">Contact Info</th>
                <th className="px-6 py-4 text-right">Discount (Pree)</th>
                <th className="px-6 py-4 text-right">Canshuur (Tax)</th>
                <th className="px-6 py-4 text-right">Outstanding (Deynta)</th>
                <th className="px-6 py-4">Joined Date</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan="100%" className="px-6 py-12">
                    <Loader message="Loading customers..." />
                  </td>
                </tr>
              ) : customers?.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                    <Users className="h-12 w-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
                    <p>No customers found.</p>
                  </td>
                </tr>
              ) : (
                customers?.map((customer) => {
                  const totalDiscount = customer.sales?.reduce((sum, s) => sum + Number(s.discount || 0), 0) || 0;
                  const totalTax = customer.sales?.reduce((sum, s) => sum + Number(s.taxAmount || 0), 0) || 0;

                  return (
                    <tr key={customer.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                            {customer.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-slate-900 dark:text-white">{customer.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1 text-slate-600 dark:text-slate-300">
                          {customer.email && (
                            <div className="flex items-center gap-2">
                              <Mail size={14} className="text-slate-400" />
                              <span>{customer.email}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <Phone size={14} className="text-slate-400" />
                            <span>{customer.phone || 'N/A'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-amber-600 dark:text-amber-400">
                        ${totalDiscount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-slate-600 dark:text-slate-400">
                        ${totalTax.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-right font-extrabold text-rose-600 dark:text-rose-400">
                        ${Number(customer.outstandingBalance || 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                        {format(new Date(customer.createdAt), 'MMM dd, yyyy')}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-3">
                          <button 
                            onClick={() => setViewHistoryCustomer(customer)}
                            className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors p-1 cursor-pointer" title="View Invoices & History"
                          >
                            <Eye size={18} />
                          </button>
                          <button 
                            onClick={() => handleEdit(customer)}
                            className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors p-1 cursor-pointer" title="Edit"
                          >
                            <Edit size={18} />
                          </button>
                          <button 
                            onClick={() => handleDelete(customer.id)}
                            className="text-slate-400 hover:text-red-600 transition-colors p-1 cursor-pointer" title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CustomerFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        customer={selectedCustomer} 
      />

      {/* Customer Purchase History Modal */}
      {viewHistoryCustomer && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <UserCheck size={20} className="text-indigo-400" />
                  <span>Xogta Macmiilka: {viewHistoryCustomer.name}</span>
                </h2>
                <p className="text-xs text-slate-300 mt-1">Telefanka: {viewHistoryCustomer.phone || 'N/A'} | Cinwaanka: {viewHistoryCustomer.address || 'N/A'}</p>
              </div>
              <button 
                onClick={() => setViewHistoryCustomer(null)}
                className="p-1 text-slate-400 hover:text-white rounded-full transition-colors cursor-pointer"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              {/* Summary Cards */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 rounded-2xl">
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase">Deynta Lagu Leeyahay</span>
                  <div className="text-xl font-black text-rose-700 dark:text-rose-300 mt-1">
                    ${Number(viewHistoryCustomer.outstandingBalance || 0).toFixed(2)}
                  </div>
                </div>
                <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-2xl">
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase">Wadarta Discount-ka</span>
                  <div className="text-xl font-black text-amber-700 dark:text-amber-300 mt-1">
                    ${(viewHistoryCustomer.sales?.reduce((sum, s) => sum + Number(s.discount || 0), 0) || 0).toFixed(2)}
                  </div>
                </div>
                <div className="p-4 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/50 rounded-2xl">
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase">Wadarta Canshuurta (Tax)</span>
                  <div className="text-xl font-black text-blue-700 dark:text-blue-300 mt-1">
                    ${(viewHistoryCustomer.sales?.reduce((sum, s) => sum + Number(s.taxAmount || 0), 0) || 0).toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Transactions List */}
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                  <Receipt size={18} className="text-indigo-600 dark:text-indigo-400" />
                  <span>Taariikhda Iibka (Sales & Invoices History)</span>
                </h3>

                {(!viewHistoryCustomer.sales || viewHistoryCustomer.sales.length === 0) ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">Wax iib ah weli looma kaydin macmiilkan.</p>
                ) : (
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 dark:bg-slate-800 font-bold text-slate-600 dark:text-slate-300 uppercase">
                        <tr>
                          <th className="p-3">Ref No & Date</th>
                          <th className="p-3">Alaabta la Deemay (Products Taken)</th>
                          <th className="p-3 text-right">Discount</th>
                          <th className="p-3 text-right">Tax</th>
                          <th className="p-3 text-right">Total</th>
                          <th className="p-3">Payment Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-medium dark:text-slate-200">
                        {viewHistoryCustomer.sales.map((sale) => (
                          <tr key={sale.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-3">
                              <div className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{sale.referenceNo}</div>
                              <div className="text-[10px] text-slate-400 mt-0.5">{format(new Date(sale.createdAt), 'MMM dd, yyyy HH:mm')}</div>
                            </td>
                            <td className="p-3">
                              <div className="flex flex-wrap gap-1 max-w-xs">
                                {sale.items && sale.items.length > 0 ? (
                                  sale.items.map((item, idx) => (
                                    <span key={idx} className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded text-[11px] font-bold border border-slate-200 dark:border-slate-700">
                                      <span>📦 {item.product?.name || 'Product'}</span>
                                      <span className="text-indigo-600 dark:text-indigo-400">({item.quantity} x ${Number(item.unitPrice).toFixed(2)})</span>
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-slate-400 text-[11px]">-</span>
                                )}
                              </div>
                            </td>
                            <td className="p-3 text-right text-amber-600 font-bold">${Number(sale.discount || 0).toFixed(2)}</td>
                            <td className="p-3 text-right text-slate-500">${Number(sale.taxAmount || 0).toFixed(2)}</td>
                            <td className="p-3 text-right font-extrabold text-slate-900 dark:text-white">${Number(sale.grandTotal).toFixed(2)}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                sale.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' :
                                sale.paymentStatus === 'UNPAID' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300' :
                                'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                              }`}>
                                {sale.paymentMethod || 'CASH'} ({sale.paymentStatus})
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end">
              <button
                onClick={() => setViewHistoryCustomer(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-all cursor-pointer"
              >
                Kala Xir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
