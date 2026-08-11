import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Search, UserCircle, Sun, Moon, LogOut, Settings as SettingsIcon, User, Smartphone, CheckCircle2 } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import useThemeStore from '../store/useThemeStore';
import { useUnclaimedPayments } from '../api/hooks/usePayments';

export default function Header() {
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { data: unclaimedPayments } = useUnclaimedPayments();
  
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [seenPaymentIds, setSeenPaymentIds] = useState([]);

  const dropdownRef = useRef(null);
  const notifRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = unclaimedPayments ? unclaimedPayments.filter(p => !seenPaymentIds.includes(p.id)).length : 0;

  const toggleNotifications = () => {
    setNotifDropdownOpen(prev => !prev);
    if (unclaimedPayments && unclaimedPayments.length > 0) {
      setSeenPaymentIds(prev => [...new Set([...prev, ...unclaimedPayments.map(p => p.id)])]);
    }
  };

  const handleSelectPayment = (pmt) => {
    setNotifDropdownOpen(false);
    navigate('/dashboard/pos', { state: { claimPayment: pmt } });
  };

  const getInitial = () => {
    if (user?.firstName) {
      return (user.firstName[0] + (user.lastName ? user.lastName[0] : '')).toUpperCase();
    }
    return 'U';
  };

  const getImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `http://localhost:5000${url}`;
  };

  return (
    <header className="h-16 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 z-20 sticky top-0">
      <div className="flex items-center gap-4 flex-1">
        {/* Search Bar */}
        <div className="relative w-full max-w-md hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search products, customers, or invoices..." 
            className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-transparent rounded-lg text-sm focus:bg-white dark:focus:bg-slate-900 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all dark:text-white"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Theme Toggle (Dark / Light) */}
        <button 
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer shadow-sm active:scale-95"
        >
          {theme === 'dark' ? (
            <>
              <Sun size={16} className="text-amber-400 animate-spin-slow" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon size={16} className="text-indigo-500" />
              <span>Dark Mode</span>
            </>
          )}
        </button>

        {/* Notifications Bell with Dropdown & Badge */}
        <div className="relative" ref={notifRef}>
          <button 
            type="button"
            onClick={toggleNotifications}
            className="relative p-2 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Lacagaha Dhawaan Soo Dhacay (Notifications)"
          >
            <Bell size={22} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[11px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 animate-bounce shadow-md">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {notifDropdownOpen && (
            <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="p-3.5 bg-slate-900 text-white flex justify-between items-center border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-emerald-400" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-emerald-400">Lacagaha Soo Dhacay (SMS Feed)</h3>
                </div>
                <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-300 font-mono">
                  {unclaimedPayments ? unclaimedPayments.length : 0} total
                </span>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {unclaimedPayments && unclaimedPayments.length > 0 ? (
                  unclaimedPayments.map((pmt) => (
                    <div 
                      key={pmt.id}
                      onClick={() => handleSelectPayment(pmt)}
                      className="p-3.5 hover:bg-emerald-50/60 dark:hover:bg-slate-800/80 cursor-pointer transition-colors group"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-black text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                          <Smartphone className="h-4 w-4" />
                          ${Number(pmt.amount).toFixed(2)}
                        </span>
                        <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300">
                          {pmt.senderPhone}
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-amber-700 dark:text-amber-400 font-bold border border-slate-200 dark:border-slate-700">
                          Ref: {pmt.transactionRef}
                        </span>
                        <span className="font-bold text-emerald-600 group-hover:underline text-[10px]">
                          Hal Click Ku Aadi POS →
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-slate-400 dark:text-slate-500 italic text-xs">
                    Ma jiraan lacagaha cusub oo soo dhacay hal mar ku shubay.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile & Dropdown */}
        <div className="relative pl-4 border-l border-slate-200 dark:border-slate-700" ref={dropdownRef}>
          <button 
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity focus:outline-none cursor-pointer"
          >
            <div className="flex flex-col items-end hidden sm:flex">
              <span className="text-sm font-medium text-slate-900 dark:text-white">
                {user?.firstName} {user?.lastName}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                {user?.role?.name || 'Administrator'}
              </span>
            </div>

            {user?.imageUrl ? (
              <img 
                src={getImageUrl(user.imageUrl)} 
                alt={`${user.firstName} ${user.lastName}`} 
                className="w-9 h-9 rounded-full object-cover ring-2 ring-indigo-500/30"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.style.display = 'none';
                  if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                }}
              />
            ) : null}

            <div 
              className={`w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 text-white font-semibold flex items-center justify-center text-sm shadow-sm ${user?.imageUrl ? 'hidden' : 'flex'}`}
            >
              {getInitial()}
            </div>
          </button>

          {/* User Dropdown Menu */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-3 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {user?.email}
                </p>
              </div>

              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/dashboard/settings?tab=profile');
                  }}
                  className="w-full px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 font-medium transition-colors"
                >
                  <User size={16} className="text-slate-400" />
                  <span>My Profile</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/dashboard/settings?tab=company');
                  }}
                  className="w-full px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 font-medium transition-colors"
                >
                  <SettingsIcon size={16} className="text-slate-400" />
                  <span>System Settings</span>
                </button>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-1 mt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  className="w-full px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2.5 font-medium transition-colors"
                >
                  <LogOut size={16} />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
