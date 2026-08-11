import { motion } from 'framer-motion';
import { Package, ShoppingCart, Users, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useDashboardSummary } from '../api/hooks/useDashboard';
import useAuthStore from '../store/useAuthStore';
import Loader from '../components/Loader';

export default function Dashboard() {
  const { user } = useAuthStore();
  const isCashier = user?.role?.name?.toLowerCase() === 'cashier' || user?.role === 'Cashier';
  const { data, isLoading, error } = useDashboardSummary();

  if (isLoading) return <div className="p-6 h-full flex items-center justify-center"><Loader message="Loading dashboard..." /></div>;
  if (error) return <div className="p-6 text-red-500">Error loading dashboard data</div>;

  const todayRevenue = `$${Number(data?.daily?.revenue || 0).toFixed(2)}`;

  const allStats = [
    { title: 'Total Customers', value: `${data?.totalCustomers || 0}`, icon: Users, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400' },
    { title: 'Active Inventory', value: `${data?.activeInventory || 0} Items`, icon: Package, color: 'text-indigo-600 bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400' },
    { title: 'Low Stock Alerts', value: `${data?.lowStockItems?.length || 0}`, icon: AlertTriangle, color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400' },
    { title: 'Completed Sales Today', value: todayRevenue, icon: ShoppingCart, color: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400' },
  ];

  // Cashier only sees Low Stock Alerts card
  const visibleStats = isCashier ? allStats.filter(s => s.title === 'Low Stock Alerts') : allStats;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard Overview</h1>
        <p className="text-slate-500 dark:text-slate-400">Welcome to Carwo Diiriye Management System</p>
      </div>

      {/* Top Stats Cards - Hidden for Cashier */}
      {!isCashier && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {allStats.map((stat, i) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.1 }}
              className="glass p-6 rounded-2xl flex items-center gap-4"
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${stat.color}`}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.title}</p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</h3>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Debt & Credit Position Mini Banner - Hidden for Cashier */}
      {!isCashier && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl flex justify-between items-center">
            <div>
              <span className="text-xs font-black uppercase text-emerald-700 dark:text-emerald-400">Deynta Shirkadu Macamiisha Ku leedahay (Accounts Receivable)</span>
              <p className="text-2xl font-black text-emerald-800 dark:text-emerald-300 mt-0.5">${Number(data?.accountsReceivable || 0).toFixed(2)}</p>
            </div>
            <div className="text-emerald-600 dark:text-emerald-400 font-extrabold text-xs bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800">
              Macamiisha Deyanta
            </div>
          </div>

          <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 rounded-2xl flex justify-between items-center">
            <div>
              <span className="text-xs font-black uppercase text-rose-700 dark:text-rose-400">Deynta Shirkada Lagu leeyahay (Accounts Payable)</span>
              <p className="text-2xl font-black text-rose-800 dark:text-rose-300 mt-0.5">${Number(data?.accountsPayable || 0).toFixed(2)}</p>
            </div>
            <div className="text-rose-600 dark:text-rose-400 font-extrabold text-xs bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800">
              Suppliers-ka Deynta
            </div>
          </div>
        </div>
      )}

      {/* Main Charts & Alerts Section: Sales Trend + Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="glass p-6 rounded-2xl lg:col-span-2 min-h-[400px]"
        >
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Sales Trend (Last 7 Days)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.salesTrend || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: 'none', shadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                  formatter={(value) => [`$${value.toFixed(2)}`, 'Sales']}
                />
                <Area type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="glass p-6 rounded-2xl min-h-[400px] lg:col-span-1"
        >
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Low Stock Alerts</h3>
          <div className="space-y-3">
             {data?.lowStockItems?.length === 0 ? (
               <p className="text-slate-500 text-sm">All products are sufficiently stocked.</p>
             ) : (
               data?.lowStockItems?.map((item) => (
                 <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                   <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 flex items-center justify-center shrink-0">
                        <Package size={18} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[150px]">{item.name}</p>
                        <p className="text-[11px] text-rose-500 font-bold">Only {item.currentStock} left in stock</p>
                      </div>
                   </div>
                 </div>
               ))
             )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
