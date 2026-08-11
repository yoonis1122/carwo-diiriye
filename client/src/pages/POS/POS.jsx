import React, { useState, useMemo } from 'react';
import { useProducts } from '../../api/hooks/useProducts';
import { useCategories } from '../../api/hooks/useCategories';
import { useCustomers } from '../../api/hooks/useCustomers';
import { useCreateSale } from '../../api/hooks/useSales';
import { useQueryClient } from '@tanstack/react-query';
import { Search, ShoppingCart, Trash2, Plus, Minus, CheckCircle2, Printer, X, Banknote, Smartphone, UserPlus, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';
import { getImageUrl } from '../../utils/imageUtils';

const POS = () => {
  const queryClient = useQueryClient();
  const { data: products, isLoading: loadingProducts } = useProducts();
  const { data: categories, isLoading: loadingCategories } = useCategories();
  const { data: customers } = useCustomers();
  const createSaleMutation = useCreateSale();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH'); // CASH, EVC_PLUS, SAHAL, EDAHAB, CREDIT

  // Customer Selection / Inline Creation State for Credit Sales
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [isNewCustomerMode, setIsNewCustomerMode] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newCustomerAddress, setNewCustomerAddress] = useState('');
  const [creditPaidAmount, setCreditPaidAmount] = useState('');

  // Invoice Receipt Modal State
  const [lastCreatedSale, setLastCreatedSale] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    let filtered = products;

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(p => p.category?.name === selectedCategory || p.categoryId === selectedCategory);
    }

    if (search) {
      filtered = filtered.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase()));
    }

    return filtered;
  }, [products, search, selectedCategory]);

  const addToCart = (product) => {
    if (product.currentStock <= 0) {
      toast.error('Product is out of stock');
      return;
    }

    if (product.currentStock <= product.minimumStock) {
      toast.error(`${product.name} wuu kaa dhamaan rabaa, ${product.currentStock} kaliya ayaa kuu hartay!`, {
        id: `low-stock-${product.id}`,
        icon: '⚠️',
        duration: 4000
      });
    }
    
    setCart((prev) => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.currentStock) {
          toast.error('Cannot exceed current stock');
          return prev;
        }
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1, sellingPrice: product.sellingPrice }];
    });
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(productId);
      return;
    }
    const product = products.find(p => p.id === productId);
    if (product) {
      if (newQuantity > product.currentStock) {
        toast.error('Cannot exceed current stock');
        return;
      }
      if (product.currentStock <= product.minimumStock) {
        toast.error(`${product.name} wuu kaa dhamaan rabaa, ${product.currentStock} kaliya ayaa kuu hartay!`, {
          id: `low-stock-${product.id}`,
          icon: '⚠️',
          duration: 4000
        });
      }
    }
    
    setCart((prev) => prev.map(item => item.id === productId ? { ...item, quantity: newQuantity } : item));
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter(item => item.id !== productId));
  };

  const subtotal = cart.reduce((sum, item) => sum + (Number(item.sellingPrice) * item.quantity), 0);
  
  const tax = cart.reduce((sum, item) => {
    const itemTaxRate = Number(item.tax) || 0;
    return sum + (Number(item.sellingPrice) * item.quantity * (itemTaxRate / 100));
  }, 0);

  const grossProfit = cart.reduce((sum, item) => {
    const cost = Number(item.purchasePrice) || 0;
    const price = Number(item.sellingPrice) || 0;
    return sum + ((price - cost) * item.quantity);
  }, 0);

  const discountVal = Number(discount) || 0;
  const netProfit = Math.max(0, grossProfit - discountVal);
  const total = Math.max(0, subtotal + tax - discountVal);

  // Invoice Generation
  const handleGenerateInvoice = () => {
    if (cart.length === 0) {
      toast.error('Karti-ga waxba kuguma jiraan!');
      return;
    }

    if (paymentMethod === 'CREDIT') {
      if (!selectedCustomerId && (!isNewCustomerMode || !newCustomerName.trim())) {
        toast.error('Fadlan dooro ama geli magaca macmiilka deynta loo qorayo!');
        return;
      }
    }

    const currentCart = [...cart];
    const currentDiscount = discountVal;
    const currentTax = tax;
    const currentTotal = total;

    const paidVal = paymentMethod === 'CREDIT' ? (Number(creditPaidAmount) || 0) : currentTotal;
    const dueVal = Math.max(0, currentTotal - paidVal);
    let calculatedPaymentStatus = 'PAID';
    if (paymentMethod === 'CREDIT') {
      calculatedPaymentStatus = paidVal >= currentTotal ? 'PAID' : (paidVal > 0 ? 'PARTIAL' : 'UNPAID');
    }

    const saleData = {
      taxAmount: currentTax,
      discount: currentDiscount,
      totalAmount: currentTotal,
      paidAmount: paidVal,
      dueAmount: dueVal,
      paymentMethod: paymentMethod,
      paymentStatus: calculatedPaymentStatus,
      customerId: selectedCustomerId ? selectedCustomerId : null,
      newCustomer: isNewCustomerMode && newCustomerName.trim() ? {
        name: newCustomerName.trim(),
        phone: newCustomerPhone.trim(),
        address: newCustomerAddress.trim()
      } : null,
      items: currentCart.map(item => ({
        productId: item.id,
        quantity: item.quantity,
        unitPrice: item.sellingPrice,
        subTotal: Number(item.sellingPrice) * item.quantity
      }))
    };

    createSaleMutation.mutate(saleData, {
      onSuccess: (res) => {
        const createdSale = res?.data?.data || res?.data || res;
        toast.success(paymentMethod === 'CREDIT' ? 'Deynta macmiilka waa la qray!' : 'Invoice-ka waa la abuuray!', {
          icon: '✅',
          duration: 3000
        });
        
        // Refresh customers list so updated debt is immediately visible
        queryClient.invalidateQueries(['customers']);

        const customerName = createdSale?.customer?.name || (isNewCustomerMode ? newCustomerName : (customers?.find(c => String(c.id) === String(selectedCustomerId))?.name || 'Walk-in Customer'));

        setLastCreatedSale({
          referenceNo: createdSale?.referenceNo || 'INV-' + Date.now(),
          date: new Date(),
          customerName,
          items: currentCart,
          subtotal: currentCart.reduce((sum, i) => sum + (Number(i.sellingPrice) * i.quantity), 0),
          discount: currentDiscount,
          taxAmount: currentTax,
          grandTotal: currentTotal,
          paidAmount: paidVal,
          dueAmount: dueVal,
          paymentMethod: paymentMethod
        });
        
        setShowInvoiceModal(true);
        setCart([]);
        setDiscount('');
        setSelectedCustomerId('');
        setIsNewCustomerMode(false);
        setNewCustomerName('');
        setNewCustomerPhone('');
        setNewCustomerAddress('');
        setCreditPaidAmount('');
      }
    });
  };

  const handlePrint = () => {
    window.print();
  };

  if (loadingProducts || loadingCategories) {
    return <Loader message="Loading POS..." />;
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] overflow-hidden bg-gray-50 dark:bg-slate-950">
      <div className="flex flex-1 overflow-hidden">
        {/* Main Content - Products */}
        <div className="flex-1 flex flex-col p-4 md:p-6 overflow-hidden">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Point of Sale</h1>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto pb-3 mb-3 scrollbar-hide">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all ${
                selectedCategory === 'All' ? 'bg-blue-600 text-white shadow' : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 border dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-700'
              }`}
            >
              All Products
            </button>
            {categories?.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all ${
                  selectedCategory === cat.id ? 'bg-blue-600 text-white shadow' : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 border dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-700'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Product Grid */}
          <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 pr-2">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => addToCart(product)}
                className={`bg-white dark:bg-slate-900 rounded-xl border dark:border-slate-800 p-3 flex flex-col justify-between cursor-pointer transition-all hover:shadow-md ${
                  product.currentStock <= 0 ? 'opacity-50 grayscale' : 'hover:border-blue-500'
                }`}
              >
                <div className="relative aspect-square w-full bg-gray-100 dark:bg-slate-800 rounded-lg overflow-hidden mb-2 flex items-center justify-center">
                  {product.imageUrl ? (
                    <img src={getImageUrl(product.imageUrl)} alt={product.name} className="object-cover w-full h-full" />
                  ) : (
                    <div className="text-gray-400 text-xs font-semibold">No Image</div>
                  )}
                  {product.currentStock <= product.minimumStock && product.currentStock > 0 && (
                    <span className="absolute top-1 right-1 bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow">
                      Low: {product.currentStock}
                    </span>
                  )}
                  {product.currentStock <= 0 && (
                    <span className="absolute top-1 right-1 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow">
                      Out of stock
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-white text-sm truncate">{product.name}</h3>
                  <div className="flex justify-between items-center mt-1">
                    <span className="font-bold text-blue-600 dark:text-blue-400">${Number(product.sellingPrice).toFixed(2)}</span>
                    <span className="text-xs text-gray-500 dark:text-slate-400">Stock: {product.currentStock}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Sidebar - Cart */}
        <div className="w-96 lg:w-[420px] bg-white dark:bg-slate-900 border-l dark:border-slate-800 flex flex-col h-full shadow-lg">
          <div className="p-3.5 border-b dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
            <h2 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 text-sm">
              <ShoppingCart className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <span>Current Order ({cart.length})</span>
            </h2>
            {cart.length > 0 && (
              <button
                onClick={() => setCart([])}
                className="text-xs text-rose-600 hover:text-rose-800 font-extrabold cursor-pointer"
              >
                Clear Cart
              </button>
            )}
          </div>

          {/* Cart Items List Container with enlarged height and custom scrollbar */}
          <div className="flex-1 min-h-[160px] max-h-[42vh] overflow-y-auto p-3 space-y-2.5 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
            {cart.length === 0 ? (
              <div className="h-full py-8 flex flex-col items-center justify-center text-slate-400 gap-2">
                <ShoppingCart className="h-10 w-10 stroke-1" />
                <p className="text-xs font-semibold">Cart is empty</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-sm">
                  <div className="flex-1 min-w-0 pr-2">
                    <h4 className="font-bold text-slate-900 dark:text-white text-xs truncate">{item.name}</h4>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs font-black text-blue-600 dark:text-blue-400">${Number(item.sellingPrice).toFixed(2)}</span>
                      <span className="text-[11px] text-slate-400 font-semibold">Total: ${(item.quantity * Number(item.sellingPrice)).toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer">
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-xs font-extrabold w-5 text-center text-slate-900 dark:text-white">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer">
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-slate-400 hover:text-rose-500 p-1 transition-colors cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart Summary & Checkout Controls */}
          <div className="p-3.5 border-t dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 space-y-2.5 max-h-[55vh] overflow-y-auto scrollbar-thin">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-300 font-medium">
                <span>Subtotal</span>
                <span className="font-bold text-slate-800 dark:text-white">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300 font-medium">
                <span>Tax</span>
                <span className="font-bold text-slate-800 dark:text-white">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-600 dark:text-slate-300 font-medium">
                <span>Discount</span>
                <input
                  type="number"
                  placeholder="0.00"
                  className="w-20 text-right px-2 py-0.5 border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-lg text-xs font-extrabold outline-none focus:border-blue-600"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                />
              </div>

              {/* Faa'iidada (Profit) Badge */}
              <div className="flex justify-between items-center text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 font-bold text-xs mt-1">
                <span>Faa'iidada (Profit):</span>
                <span className="text-xs font-black text-emerald-700 dark:text-emerald-400">${netProfit.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-base font-black text-slate-900 dark:text-white border-t dark:border-slate-800 pt-1.5 mt-1.5">
                <span>Total</span>
                <span className="text-blue-600 dark:text-blue-400 font-black">${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Method Dropdown Selector */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Qaabka Bixinta (Payment Method)
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-xl text-xs font-extrabold outline-none focus:border-blue-600 cursor-pointer shadow-sm"
              >
                <option value="CASH">💵 Kaash (Cash)</option>
                <option value="EVC_PLUS">📲 EVC Plus (Hormuud)</option>
                <option value="SAHAL">📲 Sahal (Golis)</option>
                <option value="EDAHAB">📲 eDahab (Somtel)</option>
                <option value="CREDIT">💳 Amaah (Customer Credit)</option>
              </select>
            </div>

            {/* Customer Selection & Inline Registration Card (Rendered ONLY when Payment Method is CREDIT) */}
            {paymentMethod === 'CREDIT' && (
              <div className="p-3 rounded-2xl border transition-all duration-200 space-y-2 shadow-sm bg-gradient-to-br from-amber-500/10 via-amber-400/5 to-amber-600/10 dark:from-amber-950/40 dark:to-slate-900 border-amber-400/50 dark:border-amber-700/60 shadow-amber-500/5">
                
                {/* Warning Banner if Cart is Empty */}
                {cart.length === 0 && (
                  <div className="bg-amber-500/20 text-amber-800 dark:text-amber-300 p-2 rounded-xl text-[11px] font-bold border border-amber-400/40 flex items-center gap-1.5">
                    <span>⚠️</span>
                    <span>Fadlan marka hore alaab ku dar cart-ga ka hor inta aanad deyn ama macmiil gelin!</span>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <label className="text-xs font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <UserCheck size={15} className="text-amber-600 dark:text-amber-400" />
                    <span>Macmiilka (Customer)</span>
                    <span className="bg-rose-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-black ml-1">Required</span>
                  </label>
                  <button
                    type="button"
                    disabled={cart.length === 0}
                    onClick={() => {
                      setIsNewCustomerMode(!isNewCustomerMode);
                      setSelectedCustomerId('');
                    }}
                    className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800 transition-all hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                  >
                    {isNewCustomerMode ? '← Select Existing' : '+ Add Customer'}
                  </button>
                </div>

                {!isNewCustomerMode ? (
                  <select
                    disabled={cart.length === 0}
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="">-- Dooro Macmiil --</option>
                    {customers?.map((cust) => (
                      <option key={cust.id} value={cust.id}>
                        {cust.name} {cust.phone ? `(${cust.phone})` : ''} - Deynta: ${Number(cust.outstandingBalance || 0).toFixed(2)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="space-y-1.5 pt-1">
                    <input
                      type="text"
                      disabled={cart.length === 0}
                      placeholder="Magaca Macmiilka*"
                      value={newCustomerName}
                      onChange={(e) => setNewCustomerName(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        disabled={cart.length === 0}
                        placeholder="Nambarka Telefanka"
                        value={newCustomerPhone}
                        onChange={(e) => setNewCustomerPhone(e.target.value)}
                        className="w-full px-3 py-1 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                      <input
                        type="text"
                        disabled={cart.length === 0}
                        placeholder="Magaalada / Dagmada"
                        value={newCustomerAddress}
                        onChange={(e) => setNewCustomerAddress(e.target.value)}
                        className="w-full px-3 py-1 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>
                )}

                {/* Partial Credit Payment Section */}
                <div className="pt-2 border-t border-amber-200 dark:border-amber-900/60 space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-700 dark:text-slate-200">
                    <span>Lacagta Hada la Bixiyay (Paid Now):</span>
                    <div className="relative w-28">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">$</span>
                      <input
                        type="number"
                        disabled={cart.length === 0}
                        step="0.01"
                        placeholder="0.00"
                        value={cart.length === 0 ? '' : creditPaidAmount}
                        onChange={(e) => setCreditPaidAmount(e.target.value)}
                        className="w-full pl-6 pr-2 py-1 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-lg text-xs font-black text-right outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center text-xs font-black text-rose-600 dark:text-rose-400 bg-rose-100/60 dark:bg-rose-950/40 p-2 rounded-lg border border-rose-200 dark:border-rose-900/40">
                    <span>Deynta Ku Harta (Remaining Debt):</span>
                    <span>${cart.length === 0 ? '0.00' : Math.max(0, total - (Number(creditPaidAmount) || 0)).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Main Action Button: Generate Invoice */}
            <button
              onClick={handleGenerateInvoice}
              disabled={cart.length === 0 || createSaleMutation.isPending}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold rounded-xl shadow-lg shadow-emerald-600/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-base cursor-pointer"
            >
              {createSaleMutation.isPending ? (
                <span>Waa la duubayaa...</span>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Generate Invoice</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Generated Invoice Receipt Modal */}
      {showInvoiceModal && lastCreatedSale && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-100">
            {/* Modal Header (Hidden on print) */}
            <div className="p-5 bg-slate-900 text-white flex justify-between items-center print:hidden no-print">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                <div>
                  <h2 className="text-lg font-black">Invoice Generated</h2>
                  <p className="text-xs text-slate-300">Ref: <span className="font-mono text-emerald-400">{lastCreatedSale.referenceNo}</span></p>
                </div>
              </div>
              <button 
                onClick={() => setShowInvoiceModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded-full transition-colors cursor-pointer"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Invoice Printable View */}
            <div className="printable-receipt p-6 space-y-4 max-h-[65vh] overflow-y-auto text-slate-800 text-sm">
              <div className="text-center border-b pb-3">
                <h3 className="font-black text-xl text-slate-900">CARWO DIIRIYE</h3>
                <p className="text-xs text-slate-500">Point of Sale & Inventory System</p>
                <p className="text-xs font-mono text-slate-400 mt-1">
                  {new Date(lastCreatedSale.date).toLocaleString()}
                </p>
              </div>

              {/* Items List */}
              <div className="space-y-2 border-b pb-3">
                <div className="flex justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Product</span>
                  <span>Qty x Price</span>
                  <span>Total</span>
                </div>
                {lastCreatedSale.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs font-semibold">
                    <span className="truncate max-w-[160px]">{item.name}</span>
                    <span className="text-slate-500">{item.quantity} x ${Number(item.sellingPrice).toFixed(2)}</span>
                    <span className="font-bold text-slate-900">${(item.quantity * Number(item.sellingPrice)).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span className="font-bold">${lastCreatedSale.subtotal.toFixed(2)}</span>
                </div>
                {lastCreatedSale.discount > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span>Discount:</span>
                    <span className="font-bold">-${lastCreatedSale.discount.toFixed(2)}</span>
                  </div>
                )}
                {lastCreatedSale.taxAmount > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Tax:</span>
                    <span className="font-bold">+${lastCreatedSale.taxAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-black text-slate-900 border-t pt-2 mt-2">
                  <span>Grand Total:</span>
                  <span className="text-emerald-600">${lastCreatedSale.grandTotal.toFixed(2)}</span>
                </div>
                {lastCreatedSale.paymentMethod === 'CREDIT' && (
                  <>
                    <div className="flex justify-between text-xs font-bold text-emerald-700 pt-1">
                      <span>Lacagta Hada la Bixiyay:</span>
                      <span>${Number(lastCreatedSale.paidAmount || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs font-black text-rose-600 pt-0.5">
                      <span>Deynta Ku Harta:</span>
                      <span>${Number(lastCreatedSale.dueAmount || 0).toFixed(2)}</span>
                    </div>
                  </>
                )}
                {lastCreatedSale.customerName && (
                  <div className="flex justify-between text-xs font-bold text-slate-500 pt-1">
                    <span>Customer:</span>
                    <span className="text-indigo-700 dark:text-indigo-400 font-extrabold">{lastCreatedSale.customerName}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs font-bold text-slate-500 pt-1">
                  <span>Payment Method:</span>
                  <span className="text-slate-800 font-extrabold uppercase">
                    {lastCreatedSale.paymentMethod === 'EVC_PLUS' ? 'EVC Plus' :
                     lastCreatedSale.paymentMethod === 'SAHAL' ? 'Sahal' :
                     lastCreatedSale.paymentMethod === 'EDAHAB' ? 'eDahab' :
                     lastCreatedSale.paymentMethod === 'CREDIT' ? 'Amaah (Credit)' : 'Kaash (Cash)'}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions (Hidden on print) */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-3 print:hidden no-print">
              <button
                type="button"
                onClick={handlePrint}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-blue-600/20"
              >
                <Printer className="h-4 w-4" />
                <span>Print Invoice</span>
              </button>
              <button
                type="button"
                onClick={() => setShowInvoiceModal(false)}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-emerald-600/20"
              >
                <span>New Sale</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default POS;

