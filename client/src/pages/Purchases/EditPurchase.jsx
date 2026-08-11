import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useProducts } from '../../api/hooks/useProducts';
import { useSuppliers } from '../../api/hooks/useSuppliers';
import { usePurchase, useUpdatePurchase } from '../../api/hooks/usePurchases';
import { Search, Plus, Minus, Trash2, ArrowLeft, Save, Loader2, PackagePlus, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import ProductFormModal from '../../components/ProductFormModal';

export default function EditPurchase() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: products } = useProducts();
  const { data: suppliers } = useSuppliers();
  const { data: purchase, isLoading: isLoadingPurchase } = usePurchase(id);
  const updateMutation = useUpdatePurchase();

  const [supplierId, setSupplierId] = useState('');
  const [status, setStatus] = useState('RECEIVED');
  const [paymentStatus, setPaymentStatus] = useState('UNPAID');
  const [paidAmount, setPaidAmount] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  useEffect(() => {
    if (purchase) {
      setSupplierId(purchase.supplierId || '');
      setStatus(purchase.status || 'RECEIVED');
      setPaymentStatus(purchase.paymentStatus || 'UNPAID');
      setPaidAmount(Number(purchase.paidAmount) || 0);
      
      if (purchase.items) {
        setSelectedItems(purchase.items.map(item => ({
          productId: item.productId,
          name: item.product?.name || 'Unknown',
          quantity: item.quantity,
          unitCost: Number(item.unitCost),
          subTotal: Number(item.subTotal)
        })));
      }
    }
  }, [purchase]);

  // Search filter
  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return products?.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.sku.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];
  }, [searchQuery, products]);

  const handleAddProduct = (product) => {
    if (!product) return;
    if (selectedItems.find(item => item.productId === product.id)) {
      toast.error('Product already added');
      return;
    }
    const cost = Number(product.purchasePrice) || 0;
    setSelectedItems([
      ...selectedItems, 
      { 
        productId: product.id, 
        name: product.name,
        quantity: 1,
        unitCost: cost,
        subTotal: cost
      }
    ]);
    setSearchQuery('');
  };

  const handleUpdateItem = (index, field, value) => {
    const newItems = [...selectedItems];
    const numValue = Number(value) || 0;
    
    newItems[index][field] = numValue;
    // Auto calculate subtotal
    newItems[index].subTotal = newItems[index].quantity * newItems[index].unitCost;
    setSelectedItems(newItems);
  };

  const handleRemoveItem = (index) => {
    const newItems = [...selectedItems];
    newItems.splice(index, 1);
    setSelectedItems(newItems);
  };

  const grandTotal = selectedItems.reduce((acc, item) => acc + item.subTotal, 0);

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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!supplierId) return toast.error('Please select a supplier');
    if (selectedItems.length === 0) return toast.error('Please add at least one product');

    const selSup = suppliers?.find(s => s.id === supplierId);
    const prevBal = Number(selSup?.outstandingBalance || 0);
    const maxPayable = grandTotal + prevBal;
    const currentPaid = effectivePaidAmount;

    if (currentPaid > maxPayable) {
      if (prevBal <= 0) {
        return toast.error(`Shirkaddan wax lacag hore ah laguguma laha! Wadarta ugu badan ee aad bixin kartid waa iibka cusub ($${grandTotal.toFixed(2)}).`);
      } else {
        return toast.error(`Dayantii hore ($${prevBal.toFixed(2)}) + Iibka cusub ($${grandTotal.toFixed(2)}) = $${maxPayable.toFixed(2)} kaliya ayaa laguuguma leeyahay.`);
      }
    }

    const payload = {
      supplierId,
      status,
      paymentStatus,
      paidAmount: currentPaid,
      grandTotal,
      items: selectedItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitCost: item.unitCost
      }))
    };

    updateMutation.mutate({ id, data: payload }, {
      onSuccess: () => {
        navigate('/dashboard/purchases');
      }
    });
  };

  if (isLoadingPurchase) {
    return <div className="p-6 flex justify-center items-center h-64"><Loader2 className="animate-spin text-primary" size={32} /></div>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 text-slate-900 dark:text-white">
      <div className="flex items-center justify-between gap-4 mb-2">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/dashboard/purchases')} className="p-2.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-300 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Wax Ka Bedel Iibka (Edit Purchase Order)</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Update purchase details and inventory</p>
          </div>
        </div>

        <button 
          type="button"
          onClick={() => setIsProductModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
        >
          <PackagePlus size={18} />
          <span>+ Add New Product (Alaab Cusub)</span>
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Area: Product Selection and List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-base font-black text-slate-900 dark:text-white mb-4">Dooro Alaabta (Select Products)</h3>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                {/* Search Bar */}
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search product name or SKU..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all"
                  />
                  
                  {/* Search Results Dropdown */}
                  {searchQuery.trim() && (
                    <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-60 overflow-y-auto">
                      {filteredProducts.length > 0 ? (
                        filteredProducts.map(product => (
                          <div 
                            key={product.id}
                            onClick={() => handleAddProduct(product)}
                            className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer flex justify-between items-center border-b border-slate-100 dark:border-slate-800 last:border-0 transition-colors"
                          >
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white">{product.name}</p>
                              <p className="text-xs text-slate-400 font-mono">SKU: {product.sku}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-black text-emerald-600 dark:text-emerald-400">${product.purchasePrice}</p>
                              <p className="text-xs text-slate-400">Stock: {product.currentStock}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-slate-400 text-xs italic">No products found</div>
                      )}
                    </div>
                  )}
                </div>

                {/* All Products Dropdown */}
                <div className="flex-1">
                  <select 
                    className="w-full py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary outline-none cursor-pointer"
                    onChange={(e) => {
                      const selectedProd = products?.find(p => p.id === e.target.value);
                      if (selectedProd) {
                        handleAddProduct(selectedProd);
                        e.target.value = ""; // Reset to default
                      }
                    }}
                  >
                    <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">-- Choose from all products --</option>
                    {products?.map(p => (
                      <option key={p.id} value={p.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                        {p.name} ({p.sku})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Order Items Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-800">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase text-xs font-extrabold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="px-4 py-3">Product Name</th>
                      <th className="px-4 py-3 w-40">Quantity</th>
                      <th className="px-4 py-3 w-44">Unit Cost ($)</th>
                      <th className="px-4 py-3 text-right">Subtotal ($)</th>
                      <th className="px-4 py-3 w-16 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {selectedItems.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="px-4 py-8 text-center text-slate-400 italic">
                          Search and add products to the list.
                        </td>
                      </tr>
                    ) : (
                      selectedItems.map((item, index) => (
                        <tr key={item.productId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{item.name}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1 min-w-[120px]">
                              <button
                                type="button"
                                onClick={() => handleUpdateItem(index, 'quantity', Math.max(1, item.quantity - 1))}
                                className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg transition-colors border border-slate-200 dark:border-slate-700 font-bold shrink-0 cursor-pointer"
                                title="Dhim Quantity-ga (-1)"
                              >
                                <Minus size={14} />
                              </button>
                              <input 
                                type="number" min="1" 
                                value={item.quantity}
                                onChange={(e) => handleUpdateItem(index, 'quantity', e.target.value)}
                                className="w-full text-center px-2 py-1.5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary outline-none font-bold"
                              />
                              <button
                                type="button"
                                onClick={() => handleUpdateItem(index, 'quantity', item.quantity + 1)}
                                className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg transition-colors border border-slate-200 dark:border-slate-700 font-bold shrink-0 cursor-pointer"
                                title="Kordhi Quantity-ga (+1)"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1 min-w-[130px]">
                              <button
                                type="button"
                                onClick={() => handleUpdateItem(index, 'unitCost', Math.max(0, Number((item.unitCost - 1).toFixed(2))))}
                                className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg transition-colors border border-slate-200 dark:border-slate-700 font-bold shrink-0 cursor-pointer"
                                title="Dhim Qiimaha (-$1)"
                              >
                                <Minus size={14} />
                              </button>
                              <input 
                                type="number" step="0.01" min="0" 
                                value={item.unitCost}
                                onChange={(e) => handleUpdateItem(index, 'unitCost', e.target.value)}
                                className="w-full text-center px-2 py-1.5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary outline-none font-bold"
                              />
                              <button
                                type="button"
                                onClick={() => handleUpdateItem(index, 'unitCost', Number((item.unitCost + 1).toFixed(2)))}
                                className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg transition-colors border border-slate-200 dark:border-slate-700 font-bold shrink-0 cursor-pointer"
                                title="Kordhi Qiimaha (+$1)"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-black text-emerald-600 dark:text-emerald-400">
                            ${item.subTotal.toFixed(2)}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button 
                              type="button"
                              onClick={() => handleRemoveItem(index)}
                              className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Sidebar: Details and Summary */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-base font-black text-slate-900 dark:text-white mb-4">Faahfaahinta Purchase-ka</h3>
              
              <div className="space-y-4 text-xs font-bold">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1">Supplier / Ganacsadaha *</label>
                  <select 
                    value={supplierId} onChange={(e) => setSupplierId(e.target.value)} required
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none cursor-pointer"
                  >
                    <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">-- Select a Supplier --</option>
                    {suppliers?.map(s => {
                      const isSel = s.id === supplierId;
                      const currentPaid = effectivePaidAmount;
                      const liveBal = isSel 
                        ? Math.max(0, Number(s.outstandingBalance || 0) + grandTotal - currentPaid)
                        : Number(s.outstandingBalance || 0);

                      return (
                        <option key={s.id} value={s.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                          {s.companyName || s.name} (Bal: ${liveBal.toFixed(2)})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1">Status Alaabta *</label>
                  <select 
                    value={status} onChange={(e) => setStatus(e.target.value)} required
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none cursor-pointer"
                  >
                    <option value="RECEIVED" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Received (Hore Loo Hoolay)</option>
                    <option value="PENDING" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Pending (La Sugayo)</option>
                    <option value="RETURNED" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Returned (La Ceshay)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1">Status Lacagta (Payment Status) *</label>
                  <select 
                    value={paymentStatus} onChange={(e) => handlePaymentStatusChange(e.target.value)} required
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none cursor-pointer"
                  >
                    <option value="UNPAID" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Unpaid (Aan La Bixin - Dayan Supplier-ka)</option>
                    <option value="PARTIAL" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Partial Payment (In La Bixiyay)</option>
                    <option value="PAID" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Paid (Dhaman La Bixiyay)</option>
                  </select>
                </div>

                {paymentStatus === 'PAID' && (
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 mb-1">Paid Amount ($) *</label>
                    <input 
                      type="number" step="0.01" 
                      value={grandTotal.toFixed(2)} readOnly
                      className="w-full px-3 py-2.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl outline-none font-bold cursor-not-allowed"
                    />
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-semibold">✓ Lacagta alaabta cusub waa la wada bixiyay ($${grandTotal.toFixed(2)})</p>
                  </div>
                )}

                {paymentStatus === 'PARTIAL' && (
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 mb-1">Paid Amount ($) *</label>
                    <input 
                      type="number" step="0.01" 
                      value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none font-bold"
                    />
                  </div>
                )}

                {/* Live Preview of Supplier Balance & Overpay Validation */}
                {(() => {
                  const selSup = suppliers?.find(s => s.id === supplierId);
                  if (!selSup) return null;
                  const prevBal = Number(selSup.outstandingBalance || 0);
                  const paid = effectivePaidAmount;
                  const maxPayable = grandTotal + prevBal;
                  const isOver = paid > maxPayable;
                  const calcNewBal = Math.max(0, prevBal + grandTotal - paid);

                  return (
                    <div className="space-y-2 mt-3">
                      {isOver && (
                        <div className="p-3 bg-rose-100/90 dark:bg-rose-950/70 text-rose-800 dark:text-rose-200 rounded-xl border border-rose-300 dark:border-rose-800 text-xs font-bold flex items-start gap-2">
                          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                          <div>
                            {prevBal <= 0 ? (
                              <p>Wax lacag hore ah laguguma laha! Wadarta ugu badan ee aad bixin kartid waa iibka cusub <strong>($${grandTotal.toFixed(2)})</strong>.</p>
                            ) : (
                              <p>Lacagta aad qortay waxay ka badatay inta laguuguma leeyahay! Dayantii hore (${prevBal.toFixed(2)}) + Iibka cusub (${grandTotal.toFixed(2)}) = <strong>$${maxPayable.toFixed(2)}</strong> kaliya ayaa laguuguma leeyahay.</p>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="p-3 bg-slate-100 dark:bg-slate-800/80 rounded-xl space-y-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700">
                        <div className="flex justify-between text-slate-600 dark:text-slate-400">
                          <span>Dayantii Hore (Previous Balance):</span>
                          <span className="font-bold">${prevBal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-slate-600 dark:text-slate-400">
                          <span>Iibka Cusub (New Order):</span>
                          <span className="font-bold">+${grandTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold border-t border-slate-200 dark:border-slate-700 pt-1">
                          <span>Lacagta Aad Bixinayso (Paid Amount):</span>
                          <span>-${paid.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-slate-900 dark:text-white font-black text-xs pt-1 border-t border-slate-200 dark:border-slate-700">
                          <span>Dayanta Cusub (Ka dib Submit):</span>
                          <span className={calcNewBal > prevBal ? "text-amber-600 font-bold" : "text-emerald-600 font-bold"}>
                            ${calcNewBal.toFixed(2)}
                          </span>
                        </div>
                        {paymentStatus === 'PAID' && (
                          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold text-center pt-1 italic">
                            ✓ Maadaama aad alaabta cusub bixisay, dayantii hore oo kaliya ayaa kugu taagan (Wax deyn cusub ah kuuma darsamin).
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-base font-black text-slate-900 dark:text-white mb-4">Summary (Wadarta)</h3>
              
              <div className="flex justify-between items-center py-3 border-t border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 font-bold">Grand Total:</span>
                <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">${grandTotal.toFixed(2)}</span>
              </div>

              <button 
                type="submit"
                disabled={updateMutation.isPending}
                className="w-full mt-4 flex justify-center items-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-md shadow-indigo-600/20 disabled:opacity-70 cursor-pointer"
              >
                {updateMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                {updateMutation.isPending ? 'Processing...' : 'Update Purchase Order'}
              </button>
            </div>
          </div>

        </div>
      </form>

      {/* Add New Product Modal */}
      <ProductFormModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
      />
    </div>
  );
}
