import React, { useState, useEffect, useMemo } from 'react';
import { X, Plus, Minus, Trash2, Save, Loader2, Search, AlertCircle } from 'lucide-react';
import { useProducts } from '../../api/hooks/useProducts';
import { useUpdateSale } from '../../api/hooks/useSales';
import toast from 'react-hot-toast';

export default function EditSaleModal({ isOpen, onClose, sale }) {
  const { data: products } = useProducts();
  const updateMutation = useUpdateSale();

  const [status, setStatus] = useState('COMPLETED');
  const [paymentStatus, setPaymentStatus] = useState('PAID');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [transactionRef, setTransactionRef] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [taxAmount, setTaxAmount] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);

  const [selectedItems, setSelectedItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (sale) {
      setStatus(sale.status || 'COMPLETED');
      setPaymentStatus(sale.paymentStatus || 'PAID');
      setPaymentMethod(sale.paymentMethod || 'CASH');
      setTransactionRef(sale.transactionRef || '');
      setCustomerPhone(sale.customerPhone || '');
      setTaxAmount(Number(sale.taxAmount) || 0);
      setDiscount(Number(sale.discount) || 0);
      setPaidAmount(Number(sale.paidAmount) || 0);

      if (sale.items) {
        setSelectedItems(sale.items.map(item => ({
          productId: item.productId,
          name: item.product?.name || 'Product',
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          subTotal: Number(item.subTotal)
        })));
      }
    }
  }, [sale]);

  const subtotal = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + item.subTotal, 0);
  }, [selectedItems]);

  const grandTotal = useMemo(() => {
    return Math.max(0, subtotal + Number(taxAmount || 0) - Number(discount || 0));
  }, [subtotal, taxAmount, discount]);

  const effectivePaidAmount = useMemo(() => {
    if (paymentStatus === 'PAID') return grandTotal;
    if (paymentStatus === 'UNPAID') return 0;
    return Number(paidAmount) || 0;
  }, [paymentStatus, paidAmount, grandTotal]);

  const handlePaymentStatusChange = (newStatus) => {
    setPaymentStatus(newStatus);
    if (newStatus === 'PAID') {
      setPaidAmount(grandTotal);
    } else if (newStatus === 'UNPAID') {
      setPaidAmount(0);
    } else if (newStatus === 'PARTIAL' && (paidAmount === 0 || paidAmount === grandTotal)) {
      setPaidAmount(grandTotal > 0 ? Number((grandTotal / 2).toFixed(2)) : 0);
    }
  };

  const filteredProducts = useMemo(() => {
    if (!products || !searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return products.filter(p => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
  }, [products, searchQuery]);

  const handleAddProduct = (product) => {
    const existingIndex = selectedItems.findIndex(i => i.productId === product.id);
    if (existingIndex > -1) {
      handleUpdateItem(existingIndex, 'quantity', selectedItems[existingIndex].quantity + 1);
    } else {
      const price = Number(product.sellingPrice || product.price) || 0;
      setSelectedItems(prev => [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          quantity: 1,
          unitPrice: price,
          subTotal: price
        }
      ]);
    }
    setSearchQuery('');
  };

  const handleUpdateItem = (index, field, value) => {
    const newItems = [...selectedItems];
    const numValue = Number(value) || 0;
    newItems[index][field] = numValue;
    newItems[index].subTotal = newItems[index].quantity * newItems[index].unitPrice;
    setSelectedItems(newItems);
  };

  const handleRemoveItem = (index) => {
    const newItems = [...selectedItems];
    newItems.splice(index, 1);
    setSelectedItems(newItems);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      return toast.error('Fadlan ku dar ugu yaraan hal alaab');
    }

    const payload = {
      status,
      paymentStatus,
      paymentMethod,
      transactionRef: transactionRef.trim() || null,
      customerPhone: customerPhone.trim() || null,
      taxAmount: Number(taxAmount) || 0,
      discount: Number(discount) || 0,
      paidAmount: effectivePaidAmount,
      items: selectedItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice
      }))
    };

    updateMutation.mutate({ id: sale.id, data: payload }, {
      onSuccess: () => {
        onClose();
      }
    });
  };

  if (!isOpen || !sale) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">Wax Ka Bedel Iibka (Edit Sale)</h2>
            <p className="text-xs text-slate-500 font-mono">Ref: {sale.referenceNo}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6 flex-1">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-bold">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 mb-1">Status Iibka *</label>
              <select
                value={status} onChange={(e) => setStatus(e.target.value)} required
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none cursor-pointer"
              >
                <option value="COMPLETED">Completed (Dhamaystiran)</option>
                <option value="PENDING">Pending (La Sugayo)</option>
                <option value="CANCELLED">Cancelled (La Kansalay)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 mb-1">Status Lacagta *</label>
              <select
                value={paymentStatus} onChange={(e) => handlePaymentStatusChange(e.target.value)} required
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none cursor-pointer"
              >
                <option value="PAID">Paid (Dhaman La Bixiyay)</option>
                <option value="PARTIAL">Partial Payment (In La Bixiyay)</option>
                <option value="UNPAID">Unpaid (Aan La Bixin - Dayan)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 mb-1">Method Lacagta *</label>
              <select
                value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} required
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none cursor-pointer"
              >
                <option value="CASH">CASH (Lashin/Mooftada)</option>
                <option value="EVC_PLUS">EVC_PLUS</option>
                <option value="SAHAL">SAHAL</option>
                <option value="EDAHAB">EDAHAB</option>
                <option value="WAAFI">WAAFI</option>
                <option value="MOBILE_MONEY">MOBILE_MONEY</option>
                <option value="LIVE_API">LIVE_API</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 mb-1">Transaction Ref ID (Opsional)</label>
              <input 
                type="text"
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
                placeholder="E.g. EVC-887766"
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 mb-1">Customer Phone (Opsional)</label>
              <input 
                type="text"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="E.g. 0617152047"
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
              />
            </div>
          </div>

          {/* Add Product Search */}
          <div className="space-y-3">
            <h3 className="text-sm font-black text-slate-900 dark:text-white">Alaabta Iibka (Sale Items)</h3>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search to add products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary"
                />

                {searchQuery.trim() && (
                  <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-48 overflow-y-auto text-xs">
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map(p => (
                        <div
                          key={p.id}
                          onClick={() => handleAddProduct(p)}
                          className="px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer flex justify-between items-center border-b border-slate-100 dark:border-slate-800"
                        >
                          <span className="font-bold">{p.name} ({p.sku})</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">${p.sellingPrice || p.price}</span>
                        </div>
                      ))
                    ) : (
                      <div className="p-3 text-slate-400 italic">No products found</div>
                    )}
                  </div>
                )}
              </div>

              <select
                className="w-1/2 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none cursor-pointer"
                onChange={(e) => {
                  const p = products?.find(prod => prod.id === e.target.value);
                  if (p) {
                    handleAddProduct(p);
                    e.target.value = "";
                  }
                }}
              >
                <option value="">-- Choose product --</option>
                {products?.map(p => (
                  <option key={p.id} value={p.id}>{p.name} (${p.sellingPrice || p.price})</option>
                ))}
              </select>
            </div>

            {/* Table of selected items */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="px-3 py-2">Product</th>
                    <th className="px-3 py-2 w-36">Quantity</th>
                    <th className="px-3 py-2 w-36">Unit Price ($)</th>
                    <th className="px-3 py-2 text-right">Subtotal ($)</th>
                    <th className="px-3 py-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {selectedItems.map((item, index) => (
                    <tr key={item.productId || index} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-3 py-2 font-bold text-slate-900 dark:text-white">{item.name}</td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1 min-w-[110px]">
                          <button
                            type="button"
                            onClick={() => handleUpdateItem(index, 'quantity', Math.max(1, item.quantity - 1))}
                            className="p-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                          >
                            <Minus size={12} />
                          </button>
                          <input 
                            type="number" min="1"
                            value={item.quantity}
                            onChange={(e) => handleUpdateItem(index, 'quantity', e.target.value)}
                            className="w-full text-center py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded font-bold outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleUpdateItem(index, 'quantity', item.quantity + 1)}
                            className="p-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1 min-w-[120px]">
                          <button
                            type="button"
                            onClick={() => handleUpdateItem(index, 'unitPrice', Math.max(0, Number((item.unitPrice - 1).toFixed(2))))}
                            className="p-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                          >
                            <Minus size={12} />
                          </button>
                          <input 
                            type="number" step="0.01" min="0"
                            value={item.unitPrice}
                            onChange={(e) => handleUpdateItem(index, 'unitPrice', e.target.value)}
                            className="w-full text-center py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded font-bold outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleUpdateItem(index, 'unitPrice', Number((item.unitPrice + 1).toFixed(2)))}
                            className="p-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right font-black text-emerald-600 dark:text-emerald-400">
                        ${item.subTotal.toFixed(2)}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index)}
                          className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Discount & Tax inputs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-bold">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 mb-1">Discount ($)</label>
              <input 
                type="number" step="0.01" min="0"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 mb-1">Tax Amount ($)</label>
              <input 
                type="number" step="0.01" min="0"
                value={taxAmount}
                onChange={(e) => setTaxAmount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 mb-1">Paid Amount ($)</label>
              <input 
                type="number" step="0.01" min="0"
                value={paymentStatus === 'PAID' ? grandTotal.toFixed(2) : paidAmount}
                disabled={paymentStatus === 'PAID' || paymentStatus === 'UNPAID'}
                onChange={(e) => setPaidAmount(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl font-bold outline-none ${paymentStatus === 'PAID' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700'}`}
              />
            </div>
          </div>

          {/* Summary Box */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl space-y-2 text-xs border border-slate-200 dark:border-slate-700">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Subtotal:</span>
              <span className="font-bold">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Tax:</span>
              <span className="font-bold">+${Number(taxAmount || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-rose-600 font-bold">
              <span>Discount:</span>
              <span>-${Number(discount || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-900 dark:text-white font-black text-sm pt-2 border-t border-slate-200 dark:border-slate-700">
              <span>Grand Total:</span>
              <span className="text-indigo-600 dark:text-indigo-400">${grandTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-emerald-600 font-bold">
              <span>Paid Amount:</span>
              <span>${effectivePaidAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-amber-600 font-bold">
              <span>Due Amount:</span>
              <span>${Math.max(0, grandTotal - effectivePaidAmount).toFixed(2)}</span>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-md shadow-indigo-600/20 disabled:opacity-70 cursor-pointer"
            >
              {updateMutation.isPending ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
              <span>{updateMutation.isPending ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
