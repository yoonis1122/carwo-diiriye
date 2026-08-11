import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import Login from './pages/Login';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import Products from './pages/Inventory/Products';
import POS from './pages/POS/POS';
import SalesList from './pages/Sales/SalesList';
import PurchasesList from './pages/Purchases/PurchasesList';
import CreatePurchase from './pages/Purchases/CreatePurchase';
import EditPurchase from './pages/Purchases/EditPurchase';
import Customers from './pages/People/Customers';
import Suppliers from './pages/People/Suppliers';
import UsersList from './pages/Users/UsersList';
import ExpensesList from './pages/Expenses/ExpensesList';
import FinanceDashboard from './pages/Finance/FinanceDashboard';
import Settings from './pages/Settings/Settings';
import Reports from './pages/Reports/Reports';
import useAuthStore from './store/useAuthStore';
import useThemeStore from './store/useThemeStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // Prevent refetching on window focus
      refetchOnMount: false, // Don't block screen if data is already in cache
      refetchOnReconnect: false,
      staleTime: 1000 * 60 * 15, // Data is fresh for 15 minutes
      gcTime: 1000 * 60 * 60, // Keep data in memory cache for 1 hour
      retry: 1,
      placeholderData: (previousData) => previousData, // Instantly show previous/cached data without flashing loaders
    },
  },
});

function RootRedirect() {
  const { isAuthenticated } = useAuthStore();
  return <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/dashboard" element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="pos" element={<POS />} />
              <Route path="sales" element={<SalesList />} />
              <Route path="inventory" element={<Products />} />
              <Route path="purchases" element={<PurchasesList />} />
              <Route path="purchases/create" element={<CreatePurchase />} />
              <Route path="purchases/edit/:id" element={<EditPurchase />} />
              <Route path="customers" element={<Customers />} />
              <Route path="suppliers" element={<Suppliers />} />
              <Route path="users" element={<UsersList />} />
              <Route path="expenses" element={<ExpensesList />} />
              <Route path="finance" element={<FinanceDashboard />} />
              <Route path="reports" element={<Reports />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Route>

          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
