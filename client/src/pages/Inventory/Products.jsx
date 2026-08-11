import { useState } from 'react';
import { useProducts, useDeleteProduct, useUpdateProduct } from '../../api/hooks/useProducts';
import { Plus, Search, Edit2, Trash2, Package, Image as ImageIcon, Upload, Loader2, Link as LinkIcon, FileSpreadsheet } from 'lucide-react';
import ProductFormModal from '../../components/ProductFormModal';
import { motion } from 'framer-motion';
import { getImageUrl } from '../../utils/imageUtils';
import { exportToExcel } from '../../utils/excelExporter';

function ProductImageCell({ imageUrl }) {
  const [hasError, setHasError] = useState(false);
  const resolvedUrl = getImageUrl(imageUrl);

  if (!resolvedUrl || hasError) {
    return (
      <ImageIcon 
        size={20} 
        className="text-slate-400 group-hover:opacity-30 transition-opacity" 
      />
    );
  }

  return (
    <img 
      key={resolvedUrl}
      src={resolvedUrl} 
      alt="" 
      className="w-full h-full object-cover group-hover:opacity-30 transition-opacity" 
      onError={() => setHasError(true)}
    />
  );
}

export default function Products() {
  const { data: products, isLoading } = useProducts();
  const deleteMutation = useDeleteProduct();
  const updateMutation = useUpdateProduct();
  
  const [uploadingId, setUploadingId] = useState(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const filteredProducts = products?.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleExport = () => {
    if (!products || products.length === 0) return;
    const data = products.map(p => ({
      'Product Name': p.name,
      'SKU': p.sku,
      'Category': p.category?.name || 'General',
      'Unit': p.unit?.name || 'Pcs',
      'Current Stock': p.currentStock,
      'Purchase Price ($)': Number(p.purchasePrice).toFixed(2),
      'Selling Price ($)': Number(p.sellingPrice).toFixed(2),
      'Total Cost Value ($)': (Number(p.purchasePrice) * p.currentStock).toFixed(2),
      'Total Retail Value ($)': (Number(p.sellingPrice) * p.currentStock).toFixed(2),
      'Status': p.status ? 'Active' : 'Inactive'
    }));

    exportToExcel(data, 'Products', 'Carwo_Diiriye_Products_Catalog');
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Inventory Management</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage your product catalog and stock levels</p>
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
            className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium shadow-md shadow-primary/20 transition-all text-xs active:scale-[0.98] cursor-pointer"
          >
            <Plus size={16} />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Filters Area */}
      <div className="glass p-4 rounded-xl flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by name or SKU..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all dark:text-white"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="glass rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500 dark:text-slate-400 font-semibold tracking-wider">
                <th className="p-4">Product</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Category</th>
                <th className="p-4 text-right">Price</th>
                <th className="p-4 text-center">Stock</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-slate-500">Loading products...</td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-slate-500">No products found.</td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <motion.tr 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    key={product.id} 
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-200 dark:border-slate-700 group shrink-0">
                          <ProductImageCell imageUrl={product.imageUrl} />
                          
                          {uploadingId === product.id ? (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                              <Loader2 size={16} className="text-white animate-spin" />
                            </div>
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-evenly bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity">
                              <label className="cursor-pointer p-1 hover:text-primary transition-colors text-white" title="Upload Image File">
                                <input 
                                  type="file" 
                                  className="hidden" 
                                  accept="image/*"
                                  onChange={(e) => {
                                    if(e.target.files?.[0]) {
                                      setUploadingId(product.id);
                                      const formData = new FormData();
                                      formData.append('image', e.target.files[0]);
                                      updateMutation.mutate({ id: product.id, formData }, {
                                        onSettled: () => setUploadingId(null)
                                      });
                                    }
                                  }}
                                />
                                <Upload size={14} />
                              </label>
                              
                              <button 
                                type="button"
                                title="Paste Image Link"
                                onClick={(e) => {
                                  e.preventDefault();
                                  const url = window.prompt("Paste image URL here:");
                                  if (url && url.trim()) {
                                    setUploadingId(product.id);
                                    const formData = new FormData();
                                    formData.append('imageUrl', url.trim());
                                    updateMutation.mutate({ id: product.id, formData }, {
                                      onSettled: () => setUploadingId(null)
                                    });
                                  }
                                }}
                                className="p-1 hover:text-primary transition-colors text-white"
                              >
                                <LinkIcon size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                        <div className="font-medium text-slate-900 dark:text-white max-w-[200px] truncate" title={product.name}>
                          {product.name}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-400 font-mono text-sm">{product.sku}</td>
                    <td className="p-4 text-slate-500 dark:text-slate-400">{product.category?.name || '-'}</td>
                    <td className="p-4 text-right font-medium text-slate-900 dark:text-white">
                      ${Number(product.sellingPrice).toFixed(2)}
                    </td>
                    <td className="p-4">
                      <div className="flex justify-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                          product.currentStock <= product.minimumStock 
                            ? 'bg-destructive/10 text-destructive'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                        }`}>
                          <Package size={14} />
                          {product.currentStock} {product.unit?.shortName}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex w-2 h-2 rounded-full ${product.status ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`}></span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleEdit(product)}
                          className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(product.id)}
                          className="p-1.5 text-slate-400 hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ProductFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        product={selectedProduct} 
      />
    </div>
  );
}
