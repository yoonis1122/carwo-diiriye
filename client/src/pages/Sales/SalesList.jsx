import React, { useState } from 'react';
import { useSales, useDeleteSale } from '../../api/hooks/useSales';
import useAuthStore from '../../store/useAuthStore';
import { FileText, Eye, Download, Edit, Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { exportToExcel } from '../../utils/excelExporter';
import Loader from '../../components/Loader';
import EditSaleModal from './EditSaleModal';

export default function SalesList() {
  const { user } = useAuthStore();
  const isCashier = user?.role?.name?.toLowerCase() === 'cashier' || user?.role === 'Cashier';

  const { data: sales, isLoading } = useSales();
  const deleteMutation = useDeleteSale();

  const [selectedSaleForEdit, setSelectedSaleForEdit] = useState(null);
  const [selectedSaleForDelete, setSelectedSaleForDelete] = useState(null);

  const handleExport = () => {
    if (!sales || sales.length === 0) return;

    const data = sales.map(sale => {
      const productNames = sale.items?.map(item => item.product?.name).join(', ') || 'N/A';
      return {
        'Invoice Ref': sale.referenceNo,
        'Date': format(new Date(sale.date), 'yyyy-MM-dd HH:mm'),
        'Customer': sale.customer?.name || 'Walk-in Customer',
        'Products': productNames,
        'Payment Method': sale.paymentMethod || 'CASH',
        'Status': sale.status,
        'Payment Status': sale.paymentStatus,
        'Subtotal ($)': Number(sale.subtotal || 0).toFixed(2),
        'Tax ($)': Number(sale.taxAmount || 0).toFixed(2),
        'Discount ($)': Number(sale.discount || 0).toFixed(2),
        'Grand Total ($)': Number(sale.grandTotal || 0).toFixed(2),
        'Paid Amount ($)': Number(sale.paidAmount || 0).toFixed(2),
        'Due Amount ($)': Number(sale.dueAmount || 0).toFixed(2)
      };
    });

    exportToExcel(data, 'Sales', 'Carwo_Diiriye_Sales_List');
  };

  const handleDeleteConfirm = () => {
    if (!selectedSaleForDelete) return;
    deleteMutation.mutate(selectedSaleForDelete.id, {
      onSuccess: () => {
        setSelectedSaleForDelete(null);
      }
    });
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Sales Transactions</h1>
          <p className="text-slate-500 dark:text-slate-400">View and manage all sales records</p>
        </div>
        <button 
          onClick={handleExport}
          disabled={!sales || sales.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <Download size={18} />
          Export
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Products</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Payment</th>
                <th className="px-6 py-4">Method & Ref</th>
                <th className="px-6 py-4 text-right">Tax</th>
                <th className="px-6 py-4 text-right">Discount</th>
                <th className="px-6 py-4 text-right">Grand Total</th>
                <th className="px-6 py-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan="100%" className="px-6 py-12">
                    <Loader message="Loading..." />
                  </td>
                </tr>
              ) : sales?.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-6 py-12 text-center text-slate-500">
                    <FileText className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                    <p>No sales found.</p>
                  </td>
                </tr>
              ) : (
                sales?.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {format(new Date(sale.date), 'MMM dd, yyyy HH:mm')}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300 max-w-xs truncate" title={sale.items?.map(item => item.product?.name).join(', ')}>
                      {sale.items?.map(item => item.product?.name).join(', ') || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                        ${sale.status === 'COMPLETED' ? 'bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/60 dark:text-yellow-300'}
                      `}>
                        {sale.status.toLowerCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                        ${sale.paymentStatus === 'PAID' ? 'bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300' : 
                          sale.paymentStatus === 'PARTIAL' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300'}
                      `}>
                        {sale.paymentStatus.toLowerCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{sale.paymentMethod || 'CASH'}</span>
                        {sale.transactionRef && (
                          <span className="text-[10px] font-mono text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-800 inline-block w-max">
                            Ref: {sale.transactionRef}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-slate-700 dark:text-slate-300">
                      ${Number(sale.taxAmount || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-red-600 dark:text-red-400">
                      ${Number(sale.discount || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-slate-900 dark:text-white">
                      ${Number(sale.grandTotal).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {isCashier ? (
                        <span className="text-slate-400 text-xs font-semibold font-mono flex justify-center items-center gap-1" title="Restricted for Cashier">
                          🔒 Restricted
                        </span>
                      ) : (
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => setSelectedSaleForEdit(sale)}
                            className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-lg transition-colors cursor-pointer"
                            title="Edit Sale"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => setSelectedSaleForDelete(sale)}
                            className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Sale"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Sale Modal */}
      {selectedSaleForEdit && (
        <EditSaleModal
          isOpen={!!selectedSaleForEdit}
          onClose={() => setSelectedSaleForEdit(null)}
          sale={selectedSaleForEdit}
        />
      )}

      {/* Delete Confirmation Modal */}
      {selectedSaleForDelete && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
              <div className="p-2 bg-rose-100 dark:bg-rose-950/60 rounded-xl">
                <AlertTriangle size={24} />
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Tir Iibka (Delete Sale)?</h3>
            </div>
            
            <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
              Ma ziada rabtaa inaad tirto saal-kan <strong>{selectedSaleForDelete.referenceNo}</strong>? Tirtiriddu waxay dib u soo celin doontaa stock-ga alaabta (Product Stock is restored).
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedSaleForDelete(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleteMutation.isPending}
                className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs shadow-md shadow-rose-600/20 disabled:opacity-70 cursor-pointer"
              >
                {deleteMutation.isPending ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}
                <span>{deleteMutation.isPending ? 'Deleting...' : 'Confirm Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
