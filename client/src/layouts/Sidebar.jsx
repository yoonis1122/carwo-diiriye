import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  UserCog,
  Settings,
  Store,
  LogOut,
  Receipt,
  Truck,
  Wallet,
  Landmark,
  BarChart3
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import api from '../api/axios';

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const queryClient = useQueryClient();

  const isCashier = user?.role?.name?.toLowerCase() === 'cashier' || user?.role === 'Cashier';

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'POS', path: '/dashboard/pos', icon: ShoppingCart },
    { name: 'Sales', path: '/dashboard/sales', icon: Receipt },
    { name: 'Inventory', path: '/dashboard/inventory', icon: Package },
    { name: 'Purchases', path: '/dashboard/purchases', icon: Receipt },
    { name: 'Customers', path: '/dashboard/customers', icon: Users },
    { name: 'Suppliers', path: '/dashboard/suppliers', icon: Truck },
    { name: 'Users', path: '/dashboard/users', icon: UserCog },
    { name: 'Expenses', path: '/dashboard/expenses', icon: Wallet },
    { name: 'Finance', path: '/dashboard/finance', icon: Landmark },
    { name: 'Reports', path: '/dashboard/reports', icon: BarChart3 },
    { name: 'Settings', path: '/dashboard/settings', icon: Settings },
  ];

  const visibleNavItems = navItems.filter(item => {
    if (isCashier) {
      const allowedPaths = ['/dashboard', '/dashboard/pos', '/dashboard/sales', '/dashboard/inventory', '/dashboard/settings'];
      return allowedPaths.includes(item.path);
    }
    return true;
  });

  // Prefetch data when mouse hovers over link or on mount
  const handleMouseEnter = (path) => {
    try {
      if (path === '/dashboard' || path === '/dashboard/finance') {
        queryClient.prefetchQuery({ queryKey: ['dashboard-summary'], queryFn: async () => (await api.get('/dashboard/summary')).data.data });
      } else if (path === '/dashboard/inventory' || path === '/dashboard/pos') {
        queryClient.prefetchQuery({ queryKey: ['products'], queryFn: async () => (await api.get('/products')).data.data.products });
      } else if (path === '/dashboard/sales') {
        queryClient.prefetchQuery({ queryKey: ['sales', ''], queryFn: async () => (await api.get('/sales')).data.data.sales });
      } else if (path === '/dashboard/purchases') {
        queryClient.prefetchQuery({ queryKey: ['purchases'], queryFn: async () => (await api.get('/purchases')).data.data.purchases });
      } else if (path === '/dashboard/customers') {
        queryClient.prefetchQuery({ queryKey: ['customers', ''], queryFn: async () => (await api.get('/customers')).data.data.customers });
      } else if (path === '/dashboard/suppliers') {
        queryClient.prefetchQuery({ queryKey: ['suppliers', ''], queryFn: async () => (await api.get('/suppliers')).data.data.suppliers });
      } else if (path === '/dashboard/users') {
        queryClient.prefetchQuery({ queryKey: ['users', ''], queryFn: async () => (await api.get('/users')).data.data.users });
      } else if (path === '/dashboard/expenses') {
        queryClient.prefetchQuery({ queryKey: ['expenses', ''], queryFn: async () => (await api.get('/expenses')).data.data.expenses });
      } else if (path === '/dashboard/settings') {
        queryClient.prefetchQuery({ queryKey: ['settings'], queryFn: async () => (await api.get('/settings')).data.data });
      }
    } catch (e) {
      // Ignore prefetch errors silently
    }
  };

  // Pre-warm cache for main sections on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isCashier) handleMouseEnter('/dashboard');
      handleMouseEnter('/dashboard/pos');
      handleMouseEnter('/dashboard/sales');
    }, 1000);
    return () => clearTimeout(timer);
  }, [isCashier]);

  return (
    <aside className="w-64 h-screen bg-slate-900 border-r border-slate-800 flex flex-col transition-all duration-300 z-20 shrink-0">
      {/* Logo Area */}
      <div className="h-16 flex items-center gap-3 px-5 border-b border-slate-800">
        <img src="/logo.jpg" alt="Carwo Diiriye Logo" className="w-9 h-9 rounded-xl object-cover border border-sky-500/30 shadow-md shrink-0" />
        <span className="font-bold text-base text-white tracking-tight">Carwo Diiriye</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {visibleNavItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.path === '/dashboard'}
            onMouseEnter={() => handleMouseEnter(item.path)}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
              ${isActive 
                ? 'bg-primary text-white shadow-sm shadow-primary/30' 
                : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
              }
            `}
          >
            <item.icon size={18} />
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-all cursor-pointer"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
