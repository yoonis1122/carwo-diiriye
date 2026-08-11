import React, { useState } from 'react';
import { useReports } from '../../api/hooks/useReports';
import Loader from '../../components/Loader';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  Package, 
  Receipt, 
  Wallet, 
  ShoppingCart,
  Download, 
  FileSpreadsheet, 
  Printer, 
  Calendar, 
  Filter,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  PieChart as PieChartIcon
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { exportToExcel } from '../../utils/excelExporter';

const COLORS = ['#10B981', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#64748B'];

export default function Reports() {
  const [datePreset, setDatePreset] = useState('month'); // today, yesterday, week, month, custom
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [activeTab, setActiveTab] = useState('sales'); // sales, purchases, pnl, inventory, expenses

  // Compute actual date parameters based on preset
  const getDateRange = () => {
    const now = new Date();
    if (datePreset === 'today') {
      const todayStr = now.toISOString().split('T')[0];
      return { startDate: todayStr, endDate: todayStr };
    }
    if (datePreset === 'yesterday') {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      const yStr = y.toISOString().split('T')[0];
      return { startDate: yStr, endDate: yStr };
    }
    if (datePreset === 'week') {
      const w = new Date(now);
      w.setDate(w.getDate() - 6);
      return { startDate: w.toISOString().split('T')[0], endDate: now.toISOString().split('T')[0] };
    }
    if (datePreset === 'month') {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      return { startDate: firstDay, endDate: now.toISOString().split('T')[0] };
    }
    return { startDate, endDate };
  };

  const currentRange = getDateRange();
  const { data: reportData, isLoading, error } = useReports({
    startDate: currentRange.startDate,
    endDate: currentRange.endDate,
    reportType: activeTab
  });

  // Export to Excel
  const handleExportExcel = () => {
    if (!reportData) return;

    let exportList = [];
    let sheetName = 'Report';

    if (activeTab === 'sales') {
      sheetName = 'Sales_Report';
      exportList = (reportData.salesList || []).map(s => ({
        'Invoice Ref': s.referenceNo,
        'Date': new Date(s.date).toLocaleString(),
        'Customer': s.customer?.name || 'Walk-in Customer',
        'Payment Method': s.paymentMethod,
        'Transaction Ref': s.transactionRef || '-',
        'Subtotal ($)': Number(s.subtotal).toFixed(2),
        'Discount ($)': Number(s.discount).toFixed(2),
        'Tax ($)': Number(s.taxAmount).toFixed(2),
        'Grand Total ($)': Number(s.grandTotal).toFixed(2),
        'Status': s.status
      }));
    } else if (activeTab === 'purchases') {
      sheetName = 'Purchases_Report';
      exportList = (reportData.purchasesList || []).map(p => ({
        'Reference No': p.referenceNo,
        'Date': new Date(p.createdAt).toLocaleString(),
        'Supplier': p.supplier?.companyName || p.supplier?.name || 'General Supplier',
        'Status': p.status,
        'Payment Status': p.paymentStatus,
        'Grand Total ($)': Number(p.grandTotal).toFixed(2),
        'Paid Amount ($)': Number(p.paidAmount).toFixed(2),
        'Due Amount ($)': Number(p.dueAmount).toFixed(2)
      }));
    } else if (activeTab === 'inventory') {
      sheetName = 'Inventory_Report';
      exportList = (reportData.productsList || []).map(p => ({
        'Product Name': p.name,
        'SKU': p.sku,
        'Category': p.category?.name || 'General',
        'Current Stock': p.currentStock,
        'Purchase Price ($)': Number(p.purchasePrice).toFixed(2),
        'Selling Price ($)': Number(p.sellingPrice).toFixed(2),
        'Total Cost Value ($)': (Number(p.purchasePrice) * p.currentStock).toFixed(2),
        'Total Retail Value ($)': (Number(p.sellingPrice) * p.currentStock).toFixed(2)
      }));
    } else if (activeTab === 'expenses') {
      sheetName = 'Expenses_Report';
      exportList = (reportData.expensesList || []).map(e => ({
        'Reference No': e.referenceNo,
        'Date': new Date(e.date).toLocaleString(),
        'Category': e.category?.name || 'General',
        'Amount ($)': Number(e.amount).toFixed(2),
        'User': `${e.user?.firstName || ''} ${e.user?.lastName || ''}`,
        'Note': e.note || '-'
      }));
    } else {
      sheetName = 'Profit_Loss_Summary';
      exportList = [
        { Metric: 'Total Sales Revenue', 'Amount ($)': reportData.pnlSummary.totalSalesRevenue.toFixed(2) },
        { Metric: 'Cost of Goods Sold (COGS)', 'Amount ($)': reportData.pnlSummary.totalCogs.toFixed(2) },
        { Metric: 'Gross Profit', 'Amount ($)': reportData.pnlSummary.grossProfit.toFixed(2) },
        { Metric: 'Total Operating Expenses', 'Amount ($)': reportData.pnlSummary.totalExpensesAmount.toFixed(2) },
        { Metric: 'Net Profit', 'Amount ($)': reportData.pnlSummary.netProfit.toFixed(2) },
        { Metric: 'Profit Margin (%)', 'Amount ($)': `${reportData.pnlSummary.profitMargin.toFixed(2)}%` }
      ];
    }

    exportToExcel(exportList, sheetName, `Carwo_Diiriye_${sheetName}`);
  };

  // Print Report
  const handlePrint = () => {
    window.print();
  };

  if (isLoading) return <Loader message="Preparing Reports..." />;
  if (error) return <div className="p-6 text-red-600 font-bold">Error loading reports data.</div>;

  const salesSummary = reportData?.salesSummary || {};
  const pnlSummary = reportData?.pnlSummary || {};
  const inventorySummary = reportData?.inventorySummary || {};

  // Chart data formatting for Payment Methods
  const paymentChartData = salesSummary.paymentMethodBreakdown 
    ? Object.keys(salesSummary.paymentMethodBreakdown).map(key => ({
        name: key.replace('_', ' '),
        value: salesSummary.paymentMethodBreakdown[key]
      })).filter(item => item.value > 0)
    : [];

  return (
    <div className="p-6 space-y-6 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-900 dark:text-white print:bg-white print:p-0">
      
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 print:hidden">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <BarChart3 className="h-7 w-7 text-indigo-600 dark:text-indigo-400" />
            Warbixinada & Nidaamka Reports-ka
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Gudbi ama kala soo bax warbixinada iibka, faa'iidada, kharashaadka, iyo qiimaha stock-ga dukaanka.
          </p>
        </div>

        {/* Action Buttons (Print & Export) */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Kala Soo Bax Excel (.xlsx)</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Daabac / PDF (Print)</span>
          </button>
        </div>
      </div>

      {/* Date Range Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto scrollbar-hide">
          <Calendar className="h-4 w-4 text-indigo-600 shrink-0" />
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 shrink-0">Bishii/Muddadii:</span>
          
          <button
            onClick={() => setDatePreset('today')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${datePreset === 'today' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'}`}
          >
            Maanta
          </button>
          <button
            onClick={() => setDatePreset('yesterday')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${datePreset === 'yesterday' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'}`}
          >
            Shalay
          </button>
          <button
            onClick={() => setDatePreset('week')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${datePreset === 'week' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'}`}
          >
            7-dii Maalmood EE Ugu Dambeysay
          </button>
          <button
            onClick={() => setDatePreset('month')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${datePreset === 'month' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'}`}
          >
            Bishan (This Month)
          </button>
          <button
            onClick={() => setDatePreset('custom')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${datePreset === 'custom' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'}`}
          >
            Custom Range
          </button>
        </div>

        {datePreset === 'custom' && (
          <div className="flex items-center gap-2 w-full md:w-auto">
            <input 
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold outline-none"
            />
            <span className="text-xs text-slate-400">ilaa</span>
            <input 
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold outline-none"
            />
          </div>
        )}
      </div>

      {/* KPI Cards Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Total Revenue */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Wadarta Iibka (Sales Revenue)</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">${salesSummary.totalSalesRevenue?.toFixed(2)}</h3>
              <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{salesSummary.totalOrdersCount} orders / invoices</span>
              </p>
            </div>
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <Receipt className="h-6 w-6" />
            </div>
          </div>
        </div>

        {/* Card 2: Net Profit */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Faa'iidada Net (Net Profit)</p>
              <h3 className={`text-2xl font-black mt-1 ${pnlSummary.netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600'}`}>
                ${pnlSummary.netProfit?.toFixed(2)}
              </h3>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1">
                Profit Margin: <span className="font-black text-emerald-600">{pnlSummary.profitMargin?.toFixed(1)}%</span>
              </p>
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-2xl">
              <TrendingUp className="h-6 w-6" />
            </div>
          </div>
        </div>

        {/* Card 3: Total Expenses */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Kharashaadka (Expenses)</p>
              <h3 className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">${pnlSummary.totalExpensesAmount?.toFixed(2)}</h3>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1">
                {reportData.expensesList?.length} expense entries recorded
              </p>
            </div>
            <div className="p-3 bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 rounded-2xl">
              <Wallet className="h-6 w-6" />
            </div>
          </div>
        </div>

        {/* Card 4: Inventory Valuation */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Qiimaha Stock-ga (Retail)</p>
              <h3 className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">${inventorySummary.totalStockValueRetail?.toFixed(2)}</h3>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1">
                Cost: ${inventorySummary.totalStockValueCost?.toFixed(2)} ({inventorySummary.totalStockCount} pcs)
              </p>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-2xl">
              <Package className="h-6 w-6" />
            </div>
          </div>
        </div>

      </div>

      {/* Tabs Selector */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4 overflow-x-auto print:hidden">
        <button
          onClick={() => setActiveTab('sales')}
          className={`pb-3 text-sm font-black transition-all border-b-2 shrink-0 cursor-pointer ${
            activeTab === 'sales' ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          📊 Warbixinta Iibka (Sales Report)
        </button>
        <button
          onClick={() => setActiveTab('purchases')}
          className={`pb-3 text-sm font-black transition-all border-b-2 shrink-0 cursor-pointer ${
            activeTab === 'purchases' ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          🛒 Alaabta Soo Dhacday (Purchases Report)
        </button>
        <button
          onClick={() => setActiveTab('pnl')}
          className={`pb-3 text-sm font-black transition-all border-b-2 shrink-0 cursor-pointer ${
            activeTab === 'pnl' ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          💰 Faa'iidada & Qasaaraha (Profit & Loss P&L)
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`pb-3 text-sm font-black transition-all border-b-2 shrink-0 cursor-pointer ${
            activeTab === 'inventory' ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          📦 Qiimeynta Stock-ga (Inventory Report)
        </button>
        <button
          onClick={() => setActiveTab('expenses')}
          className={`pb-3 text-sm font-black transition-all border-b-2 shrink-0 cursor-pointer ${
            activeTab === 'expenses' ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          💳 Kharashaadka (Expenses Breakdown)
        </button>
      </div>

      {/* TAB: PURCHASES REPORT */}
      {activeTab === 'purchases' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Wadarta Iibka Soo Dhacay (Total Purchases)</p>
              <h4 className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">${reportData.purchasesSummary?.totalPurchasesAmount?.toFixed(2)}</h4>
              <p className="text-[11px] font-bold text-slate-400 mt-1">{reportData.purchasesSummary?.totalPurchasesCount} orders / invoices</p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Lacagta La Bixiyay (Paid Amount)</p>
              <h4 className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">${reportData.purchasesSummary?.totalPurchasesPaid?.toFixed(2)}</h4>
            </div>
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Deynta Supplier-ka Ku Taagan (Outstanding Due)</p>
              <h4 className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">${reportData.purchasesSummary?.totalPurchasesDue?.toFixed(2)}</h4>
            </div>
          </div>

          {/* Purchases List Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-100 dark:bg-slate-800/50 flex justify-between items-center">
              <h3 className="font-black text-sm text-slate-900 dark:text-white">Liiska Alaabta Soo Dhacday (Purchases List)</h3>
              <span className="text-xs text-indigo-600 dark:text-indigo-400 font-black">{reportData.purchasesList?.length} Purchases</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-extrabold uppercase border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="p-3">Ref No</th>
                    <th className="p-3">Taariikhda</th>
                    <th className="p-3">Supplier</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Payment Status</th>
                    <th className="p-3 text-right">Grand Total ($)</th>
                    <th className="p-3 text-right">Paid ($)</th>
                    <th className="p-3 text-right">Due ($)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {reportData.purchasesList?.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">{p.referenceNo}</td>
                      <td className="p-3 text-slate-500">{new Date(p.createdAt).toLocaleString()}</td>
                      <td className="p-3 font-bold">{p.supplier?.companyName || p.supplier?.name || 'General Supplier'}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700">
                          {p.status}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black ${p.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : p.paymentStatus === 'PARTIAL' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'}`}>
                          {p.paymentStatus}
                        </span>
                      </td>
                      <td className="p-3 text-right font-black text-sm text-slate-900 dark:text-white">${Number(p.grandTotal).toFixed(2)}</td>
                      <td className="p-3 text-right font-bold text-emerald-600 dark:text-emerald-400">${Number(p.paidAmount).toFixed(2)}</td>
                      <td className="p-3 text-right font-bold text-amber-600 dark:text-amber-400">${Number(p.dueAmount).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: SALES REPORT */}
      {activeTab === 'sales' && (
        <div className="space-y-6">
          {/* Payment Method Breakdown Chart & Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Chart */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm lg:col-span-2">
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 mb-4">
                Bixinta Lacagaha Sida Looga Kala Helay (Payment Methods Distribution)
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={paymentChartData}>
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
                    <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]}>
                      {paymentChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Side Stats */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-2">
                Natiijada Iibka Muddada
              </h3>
              <div className="space-y-3 text-xs font-bold">
                <div className="flex justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <span className="text-slate-500">Average Invoice Value:</span>
                  <span className="font-black text-slate-900 dark:text-white">${salesSummary.averageOrderValue?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <span className="text-slate-500">Wadarta Discount-ka:</span>
                  <span className="font-black text-rose-600">${salesSummary.totalDiscount?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <span className="text-slate-500">Wadarta Cash-ka (Gacanta):</span>
                  <span className="font-black text-emerald-600">${salesSummary.paymentMethodBreakdown?.CASH?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                  <span className="text-slate-500">Wadarta Mobile Money:</span>
                  <span className="font-black text-amber-600">
                    ${((salesSummary.paymentMethodBreakdown?.EVC_PLUS || 0) + (salesSummary.paymentMethodBreakdown?.SAHAL || 0) + (salesSummary.paymentMethodBreakdown?.EDAHAB || 0) + (salesSummary.paymentMethodBreakdown?.WAAFI || 0)).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Sales Transactions Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-100 dark:bg-slate-800/50 flex justify-between items-center">
              <h3 className="font-black text-sm text-slate-900 dark:text-white">Liiska Iibka (Sales Transactions)</h3>
              <span className="text-xs text-slate-500 font-bold">{reportData.salesList?.length} Transactions</span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-extrabold uppercase border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="p-3">Ref No</th>
                    <th className="p-3">Taariikhda</th>
                    <th className="p-3">Macmiilka</th>
                    <th className="p-3">Payment Method</th>
                    <th className="p-3">Trx Ref</th>
                    <th className="p-3 text-right">Total ($)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {reportData.salesList?.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">{s.referenceNo}</td>
                      <td className="p-3 text-slate-500">{new Date(s.date).toLocaleString()}</td>
                      <td className="p-3 font-bold">{s.customer?.name || 'Walk-in Customer'}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700">
                          {s.paymentMethod}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-slate-500">{s.transactionRef || '-'}</td>
                      <td className="p-3 text-right font-black text-sm text-emerald-600 dark:text-emerald-400">${Number(s.grandTotal).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PNL REPORT */}
      {activeTab === 'pnl' && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <h3 className="text-lg font-black text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            Warbixinta Faa'iidada & Qasaaraha (Profit & Loss Statement)
          </h3>

          <div className="space-y-3 max-w-2xl mx-auto text-sm font-bold">
            <div className="flex justify-between p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <span>1. Wadarta Iibka (Total Sales Revenue):</span>
              <span className="font-black text-emerald-600 text-base">${pnlSummary.totalSalesRevenue?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <span>2. Qiimaha Alaabta La IIbiyay (Cost of Goods Sold - COGS):</span>
              <span className="font-black text-rose-600 text-base">-${pnlSummary.totalCogs?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between p-3.5 bg-indigo-50 dark:bg-indigo-950/60 rounded-xl border border-indigo-200 dark:border-indigo-800 text-indigo-950 dark:text-indigo-200">
              <span className="font-black">Faa'iidada Kaashka (Gross Profit):</span>
              <span className="font-black text-indigo-600 dark:text-indigo-400 text-lg">${pnlSummary.grossProfit?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <span>3. Wadarta Kharashaadka (Operating Expenses):</span>
              <span className="font-black text-rose-600 text-base">-${pnlSummary.totalExpensesAmount?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between p-4 bg-emerald-100 dark:bg-emerald-950/80 rounded-2xl border-2 border-emerald-500 text-emerald-950 dark:text-emerald-100">
              <span className="text-base font-black">FAA'IIDADA SAFIGA AH (NET PROFIT):</span>
              <span className="text-2xl font-black text-emerald-700 dark:text-emerald-400">${pnlSummary.netProfit?.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: INVENTORY REPORT */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <p className="text-xs font-bold text-slate-500">Wadarta Cost Stock-ga:</p>
              <h4 className="text-xl font-black text-slate-900 dark:text-white mt-1">${inventorySummary.totalStockValueCost?.toFixed(2)}</h4>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <p className="text-xs font-bold text-slate-500">Wadarta Retail (Iibka):</p>
              <h4 className="text-xl font-black text-blue-600 mt-1">${inventorySummary.totalStockValueRetail?.toFixed(2)}</h4>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              <p className="text-xs font-bold text-slate-500">Faa'iidada Stock-ga Laga Filayo:</p>
              <h4 className="text-xl font-black text-emerald-600 mt-1">${inventorySummary.expectedStockProfit?.toFixed(2)}</h4>
            </div>
          </div>

          {/* Products List Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-100 dark:bg-slate-800/50 flex justify-between items-center">
              <h3 className="font-black text-sm text-slate-900 dark:text-white">Warbixinta Stock-ga Alaabta (Inventory Table)</h3>
              <span className="text-xs text-slate-500 font-bold">{reportData.productsList?.length} Products</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-extrabold uppercase border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="p-3">Magaca Alaabta</th>
                    <th className="p-3">SKU</th>
                    <th className="p-3">Category</th>
                    <th className="p-3 text-center">Current Stock</th>
                    <th className="p-3 text-right">Cost Price ($)</th>
                    <th className="p-3 text-right">Selling Price ($)</th>
                    <th className="p-3 text-right">Total Cost Value ($)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {reportData.productsList?.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-bold text-slate-900 dark:text-white">{p.name}</td>
                      <td className="p-3 font-mono text-slate-500">{p.sku}</td>
                      <td className="p-3">{p.category?.name || 'General'}</td>
                      <td className="p-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full font-black text-[10px] ${p.currentStock <= (p.minimumStock || 10) ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'}`}>
                          {p.currentStock} pcs
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono">${Number(p.purchasePrice).toFixed(2)}</td>
                      <td className="p-3 text-right font-mono text-blue-600 font-bold">${Number(p.sellingPrice).toFixed(2)}</td>
                      <td className="p-3 text-right font-mono font-black text-slate-900 dark:text-white">
                        ${(Number(p.purchasePrice) * p.currentStock).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: EXPENSES REPORT */}
      {activeTab === 'expenses' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-100 dark:bg-slate-800/50 flex justify-between items-center">
              <h3 className="font-black text-sm text-slate-900 dark:text-white">Liiska Kharashaadka (Expenses List)</h3>
              <span className="text-xs text-rose-600 font-black">${pnlSummary.totalExpensesAmount?.toFixed(2)} Total</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-extrabold uppercase border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="p-3">Ref No</th>
                    <th className="p-3">Taariikhda</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">User</th>
                    <th className="p-3">Note</th>
                    <th className="p-3 text-right">Amount ($)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {reportData.expensesList?.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-mono font-bold text-rose-600">{e.referenceNo}</td>
                      <td className="p-3 text-slate-500">{new Date(e.date).toLocaleString()}</td>
                      <td className="p-3 font-bold">{e.category?.name || 'General'}</td>
                      <td className="p-3 text-slate-500">{e.user?.firstName} {e.user?.lastName}</td>
                      <td className="p-3 text-slate-500 italic">{e.note || '-'}</td>
                      <td className="p-3 text-right font-black text-sm text-rose-600">${Number(e.amount).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
