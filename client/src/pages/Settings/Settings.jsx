import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  User, 
  Building, 
  Upload, 
  Camera, 
  Save, 
  Lock, 
  Eye, 
  EyeOff, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  Loader2 
} from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';
import { useSettings, useUpdateSettings } from '../../api/hooks/useSettings';
import { useUpdateUser } from '../../api/hooks/useUsers';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function Settings() {
  const { user, updateProfileState } = useAuthStore();
  const isCashier = user?.role?.name?.toLowerCase() === 'cashier' || user?.role === 'Cashier';

  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = isCashier ? 'profile' : (searchParams.get('tab') || 'profile');
  const [activeTab, setActiveTab] = useState(initialTab);

  const { data: settings, isLoading: isLoadingSettings } = useSettings();
  const updateSettingsMutation = useUpdateSettings();
  const updateUserMutation = useUpdateUser();

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState(null);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Company Settings Form State
  const [companyForm, setCompanyForm] = useState({
    companyName: '',
    email: '',
    phone: '',
    address: '',
    currency: 'USD',
    currencySymbol: '$',
    timezone: 'UTC'
  });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);

  // Load user details into profileForm
  useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        password: '',
        confirmPassword: ''
      });
      if (user.imageUrl) {
        setProfileImagePreview(
          user.imageUrl.startsWith('http') ? user.imageUrl : `http://localhost:5000${user.imageUrl}`
        );
      }
    }
  }, [user]);

  // Load settings details into companyForm
  useEffect(() => {
    if (settings) {
      setCompanyForm({
        companyName: settings.companyName || '',
        email: settings.email || '',
        phone: settings.phone || '',
        address: settings.address || '',
        currency: settings.currency || 'USD',
        currencySymbol: settings.currencySymbol || '$',
        timezone: settings.timezone || 'UTC'
      });
      if (settings.imageUrl) {
        setLogoPreview(
          settings.imageUrl.startsWith('http') ? settings.imageUrl : `http://localhost:5000${settings.imageUrl}`
        );
      }
    }
  }, [settings]);

  // Sync tab change with URL
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Profile Image Selection Handler
  const handleProfileImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileImageFile(file);
      setProfileImagePreview(URL.createObjectURL(file));
    }
  };

  // Company Logo Selection Handler
  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  // Submit Profile Changes
  const handleSaveProfile = async (e) => {
    e.preventDefault();

    if (!profileForm.firstName.trim()) {
      toast.error('First Name is required (Fadlan qor magacaaga)');
      return;
    }
    if (!profileForm.lastName.trim()) {
      toast.error('Last Name is required (Fadlan qor magaca aabahaa)');
      return;
    }
    if (!profileForm.email.trim()) {
      toast.error('Email Address is required (Fadlan qor email-kaaga)');
      return;
    }
    if (profileForm.password && profileForm.password !== profileForm.confirmPassword) {
      toast.error("Passwords don't match (Password-yadu ma iska mid aha)!");
      return;
    }

    setIsUpdatingProfile(true);

    try {
      const formData = new FormData();
      formData.append('firstName', profileForm.firstName.trim());
      formData.append('lastName', profileForm.lastName.trim());
      formData.append('email', profileForm.email.trim());
      if (profileForm.phone) formData.append('phone', profileForm.phone.trim());
      if (profileForm.password) formData.append('password', profileForm.password);
      if (profileImageFile) {
        formData.append('image', profileImageFile);
      }

      const response = await api.put(`/users/${user.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const updatedUser = response.data.data;
      updateProfileState(updatedUser);
      toast.success('Profile updated successfully');
      setProfileForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
      setProfileImageFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  // Submit Company Settings
  const handleSaveCompanySettings = async (e) => {
    e.preventDefault();

    if (!companyForm.companyName.trim()) {
      toast.error('Company Name is required (Fadlan qor magaca carwada/shirkadda)');
      return;
    }
    if (!companyForm.email.trim()) {
      toast.error('Business Email is required (Fadlan qor email-ka dukaanka)');
      return;
    }
    if (!companyForm.phone.trim()) {
      toast.error('Business Phone is required (Fadlan qor telefoonka dukaanka)');
      return;
    }
    if (!companyForm.address.trim()) {
      toast.error('Physical Address is required (Fadlan qor cinwaanka dukaanka)');
      return;
    }
    if (!companyForm.currencySymbol.trim()) {
      toast.error('Currency Symbol is required (Fadlan qor calaamadda lacagta)');
      return;
    }

    const formData = new FormData();
    formData.append('companyName', companyForm.companyName.trim());
    formData.append('email', companyForm.email.trim());
    formData.append('phone', companyForm.phone.trim());
    formData.append('address', companyForm.address.trim());
    formData.append('currency', companyForm.currency);
    formData.append('currencySymbol', companyForm.currencySymbol.trim());
    formData.append('timezone', companyForm.timezone);
    if (logoFile) {
      formData.append('logo', logoFile);
    }

    updateSettingsMutation.mutate(formData, {
      onSuccess: () => {
        setLogoFile(null);
        toast.success('Settings saved successfully');
      },
      onError: (err) => {
        toast.error(err.response?.data?.message || 'Failed to save settings');
      }
    });
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 rounded-2xl shadow-xl border border-indigo-500/20">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">System & Account Settings</h1>
          <p className="text-sm text-slate-300 mt-1">
            Manage your personal profile details, security settings, and store configuration.
          </p>
        </div>
      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2">
        <button
          type="button"
          onClick={() => handleTabChange('profile')}
          className={`flex items-center gap-2.5 px-5 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'profile'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <User size={18} />
          <span>My Profile</span>
        </button>

        {!isCashier && (
          <button
            type="button"
            onClick={() => handleTabChange('company')}
            className={`flex items-center gap-2.5 px-5 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
              activeTab === 'company'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Building size={18} />
            <span>Company & Store Settings</span>
          </button>
        )}
      </div>

      {/* TAB 1: MY PROFILE */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Avatar Uploader Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center text-center space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Profile Photo</h2>
              
              <div className="relative group cursor-pointer">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-indigo-500/20 dark:border-indigo-500/30 bg-slate-100 dark:bg-slate-800 flex items-center justify-center shadow-md">
                  {profileImagePreview ? (
                    <img 
                      src={profileImagePreview} 
                      alt="Profile Avatar" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-bold text-3xl flex items-center justify-center">
                      {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </div>
                  )}
                </div>

                <label 
                  htmlFor="profile-avatar-input"
                  className="absolute inset-0 bg-slate-900/60 rounded-full opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-xs font-semibold transition-opacity cursor-pointer backdrop-blur-xs"
                >
                  <Camera size={22} className="mb-1 text-white" />
                  <span>Change Photo</span>
                </label>
                <input 
                  id="profile-avatar-input" 
                  type="file" 
                  accept="image/*" 
                  onChange={handleProfileImageChange}
                  className="hidden" 
                />
              </div>

              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                  Role: {user?.role?.name || 'Administrator'}
                </p>
              </div>

              <label 
                htmlFor="profile-avatar-input"
                className="px-4 py-2 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all cursor-pointer flex items-center gap-2"
              >
                <Upload size={14} />
                <span>Upload New Avatar</span>
              </label>
            </div>

            {/* Profile Form Details */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
                Personal Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.firstName}
                    onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Last Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.lastName}
                    onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="email"
                      required
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      placeholder="+252 61 XXXXXXX"
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Password Section */}
              <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 pt-2">
                Security & Password
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    New Password (optional)
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={profileForm.password}
                      onChange={(e) => setProfileForm({ ...profileForm, password: e.target.value })}
                      placeholder="Leave blank to keep unchanged"
                      className="w-full pl-9 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={profileForm.confirmPassword}
                      onChange={(e) => setProfileForm({ ...profileForm, confirmPassword: e.target.value })}
                      placeholder="Re-enter new password"
                      className="w-full pl-9 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="submit"
                  disabled={isUpdatingProfile}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-semibold rounded-xl text-sm transition-all shadow-md flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {isUpdatingProfile ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      <span>Save Profile Changes</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: COMPANY / SYSTEM SETTINGS */}
      {activeTab === 'company' && (
        <form onSubmit={handleSaveCompanySettings} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Company Logo Uploader Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center text-center space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Company Logo</h2>

              <div className="relative group cursor-pointer">
                <div className="w-36 h-36 rounded-2xl overflow-hidden border-2 border-dashed border-indigo-500/30 dark:border-indigo-500/40 bg-slate-50 dark:bg-slate-800/80 flex items-center justify-center shadow-inner p-2">
                  {logoPreview ? (
                    <img 
                      src={logoPreview} 
                      alt="Company Logo" 
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="text-slate-400 flex flex-col items-center space-y-2">
                      <Building size={36} />
                      <span className="text-xs">No Logo Uploaded</span>
                    </div>
                  )}
                </div>

                <label 
                  htmlFor="company-logo-input"
                  className="absolute inset-0 bg-slate-900/60 rounded-2xl opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-xs font-semibold transition-opacity cursor-pointer backdrop-blur-xs"
                >
                  <Camera size={24} className="mb-1 text-white" />
                  <span>Upload Logo</span>
                </label>
                <input 
                  id="company-logo-input" 
                  type="file" 
                  accept="image/*" 
                  onChange={handleLogoChange}
                  className="hidden" 
                />
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                Recommended aspect ratio: Square or horizontal logo PNG / SVG format.
              </p>

              <label 
                htmlFor="company-logo-input"
                className="px-4 py-2 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all cursor-pointer flex items-center gap-2"
              >
                <Upload size={14} />
                <span>Choose Logo File</span>
              </label>
            </div>

            {/* Store & System Configuration */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
                Business & Contact Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Company Name
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="text"
                      required
                      value={companyForm.companyName}
                      onChange={(e) => setCompanyForm({ ...companyForm, companyName: e.target.value })}
                      placeholder="e.g. Carwo Diiriye"
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Business Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="email"
                      value={companyForm.email}
                      onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })}
                      placeholder="info@carwodiiriye.com"
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Business Phone
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="text"
                      value={companyForm.phone}
                      onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })}
                      placeholder="+252 61 0000000"
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Physical Address
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="text"
                      value={companyForm.address}
                      onChange={(e) => setCompanyForm({ ...companyForm, address: e.target.value })}
                      placeholder="Mogadishu, Somalia"
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Localization Section */}
              <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 pt-2">
                Currency & Localization
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Primary Currency
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <select
                      value={companyForm.currency}
                      onChange={(e) => {
                        const cur = e.target.value;
                        let symbol = '$';
                        if (cur === 'EUR') symbol = '€';
                        if (cur === 'GBP') symbol = '£';
                        if (cur === 'KES') symbol = 'KSh';
                        if (cur === 'SOS') symbol = '$';
                        setCompanyForm({ ...companyForm, currency: cur, currencySymbol: symbol });
                      }}
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="KES">KES (KSh)</option>
                      <option value="SOS">SOS (Sh.So)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Currency Symbol
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="text"
                      required
                      value={companyForm.currencySymbol}
                      onChange={(e) => setCompanyForm({ ...companyForm, currencySymbol: e.target.value })}
                      placeholder="$"
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Timezone
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <select
                      value={companyForm.timezone}
                      onChange={(e) => setCompanyForm({ ...companyForm, timezone: e.target.value })}
                      className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white"
                    >
                      <option value="UTC">UTC</option>
                      <option value="Africa/Mogadishu">Africa/Mogadishu (EAT UTC+3)</option>
                      <option value="Africa/Nairobi">Africa/Nairobi (EAT UTC+3)</option>
                      <option value="Asia/Dubai">Asia/Dubai (GST UTC+4)</option>
                      <option value="America/New_York">America/New_York (EST UTC-5)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="submit"
                  disabled={updateSettingsMutation.isPending}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-semibold rounded-xl text-sm transition-all shadow-md flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {updateSettingsMutation.isPending ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Saving System Settings...</span>
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      <span>Save Settings</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
