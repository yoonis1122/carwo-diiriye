import { motion } from 'framer-motion';
import { Package, ShoppingCart, TrendingUp, DollarSign, ArrowUpRight, ArrowDownLeft, Scale, Users, Building2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useDashboardSummary } from '../../api/hooks/useDashboard';
import Loader from '../../components/Loader';

export default function FinanceDashboard() {
  const { data, isLoading, error } = useDashboardSummary();

  if (isLoading) return <div className="p-6 h-full flex items-center justify-center"><Loader message="Loading finance data..." /></div>;
  if (error) return <div className="p-6 text-red-500">Error loading finance data</div>;

  const periods = [
    { label: 'Today', data: data?.daily },
    { label: 'This Week', data: data?.weekly },
    { label: 'This Year', data: data?.yearly },
  ];

  const ar = Number(data?.accountsReceivable || 0);
  const ap = Number(data?.accountsPayable || 0);
  const netPosition = Number(data?.netCreditPosition || 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Finance & Debt Overview</h1>
        <p className="text-slate-500 dark:text-slate-400">Track your revenue, expenses, Accounts Receivable (AR), and Accounts Payable (AP)</p>
      </div>

      {/* Accounts Receivable & Accounts Payable KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="glass p-6 rounded-2xl border-l-4 border-l-emerald-500 relative overflow-hidden"
        >
          <div className="flex justify-between items-start mb-3">
            <div>
              <span className="text-xs font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-wider">Accounts Receivable (AR)</span>
              <h3 className="text-sm text-slate-500 dark:text-slate-400 font-medium">Deynta Shirkadu Macamiisha Ku leedahay</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ArrowUpRight size={22} />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white">
            ${ar.toFixed(2)}
          </div>
          <p className="text-xs text-slate-400 mt-2">Wadarta lacagaha macamiishu ku leeyihiin Carwo Diiriye</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="glass p-6 rounded-2xl border-l-4 border-l-rose-500 relative overflow-hidden"
        >
          <div className="flex justify-between items-start mb-3">
            <div>
              <span className="text-xs font-black uppercase text-rose-600 dark:text-rose-400 tracking-wider">Accounts Payable (AP)</span>
              <h3 className="text-sm text-slate-500 dark:text-slate-400 font-medium">Deynta Shirkada Lagu leeyahay (Suppliers)</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <ArrowDownLeft size={22} />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white">
            ${ap.toFixed(2)}
          </div>
          <p className="text-xs text-slate-400 mt-2">Wadarta deynta Shirkada lagu leeyahay alaab-qeybiyaasha</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className={`glass p-6 rounded-2xl border-l-4 ${netPosition >= 0 ? 'border-l-indigo-500' : 'border-l-amber-500'} relative overflow-hidden`}
        >
          <div className="flex justify-between items-start mb-3">
            <div>
              <span className="text-xs font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-wider">Net Position (Salhi)</span>
              <h3 className="text-sm text-slate-500 dark:text-slate-400 font-medium">Farqiga Deymaha (AR - AP)</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Scale size={22} />
            </div>
          </div>
          <div className={`text-3xl font-black ${netPosition >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-amber-600 dark:text-amber-400'}`}>
            ${netPosition.toFixed(2)}
          </div>
          <p className="text-xs text-slate-400 mt-2">{netPosition >= 0 ? 'Shirkadu waxay leedahay deyn ka badan tii lagu lahaa' : 'Deynta lagu leeyahay shirkada ayaa ka badan tii ay lahayd'}</p>
        </motion.div>
      </div>

      {/* Financial Periods Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {periods.map((period, i) => (
          <motion.div
            key={period.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.1 }}
            className="glass p-6 rounded-2xl flex flex-col gap-4 relative overflow-hidden"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                <DollarSign size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{period.label}'s Summary</h3>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800/50">
                <span className="text-sm font-medium text-slate-500">Gross Revenue</span>
                <span className="font-bold text-slate-900 dark:text-white">${period.data?.revenue?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800/50">
                <span className="text-sm font-medium text-slate-500">Expenses Deducted</span>
                <span className="font-bold text-red-500">-${period.data?.totalExpenses?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Net Profit</span>
                <span className={`font-bold text-lg ${period.data?.netProfit >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                  ${period.data?.netProfit?.toFixed(2) || '0.00'}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Top Debtors & Top Creditors Side-by-Side Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Customer Debtors */}
        <div className="glass p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Users size={20} className="text-emerald-500" />
            <span>Macamiisha Deynta ugu Badan Lagu Leeyahay (Top AR)</span>
          </h3>
          {(!data?.topDebtorCustomers || data.topDebtorCustomers.length === 0) ? (
            <p className="text-sm text-slate-500 py-4 text-center">Wax macmiil ah oo deyn lagu leeyahay ma jiraan.</p>
          ) : (
            <div className="space-y-3">
              {data.topDebtorCustomers.map(cust => (
                <div key={cust.id} className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{cust.name}</h4>
                    <p className="text-xs text-slate-400">{cust.phone || 'N/A'}</p>
                  </div>
                  <span className="font-black text-rose-600 dark:text-rose-400 text-sm">
                    ${Number(cust.outstandingBalance).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Supplier Creditors */}
        <div className="glass p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Building2 size={20} className="text-rose-500" />
            <span>Suppliers-ka Deynta ugu Badan Shirkada ku Leeyahay (Top AP)</span>
          </h3>
          {(!data?.topCreditorSuppliers || data.topCreditorSuppliers.length === 0) ? (
            <p className="text-sm text-slate-500 py-4 text-center">Wax supplier ah oo deyn ku leeyahay shirkada ma jiraan.</p>
          ) : (
            <div className="space-y-3">
              {data.topCreditorSuppliers.map(supp => (
                <div key={supp.id} className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{supp.name} {supp.companyName ? `(${supp.companyName})` : ''}</h4>
                    <p className="text-xs text-slate-400">{supp.phone || 'N/A'}</p>
                  </div>
                  <span className="font-black text-rose-600 dark:text-rose-400 text-sm">
                    ${Number(supp.outstandingBalance).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Revenue vs Expenses Chart */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="glass p-6 rounded-2xl min-h-[400px]"
      >
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Revenue vs Expenses (Last 6 Months)</h3>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.financeChart?.slice().reverse() || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                itemStyle={{ fontWeight: 'bold' }}
                formatter={(value) => `$${Number(value).toFixed(2)}`}
              />
              <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
              <Bar dataKey="revenue" name="Revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="profit" name="Net Profit" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
}
