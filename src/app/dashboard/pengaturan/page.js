'use client';
import { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { 
  UserIcon, 
  PaintBrushIcon, 
  BuildingOfficeIcon,
  CameraIcon,
  KeyIcon,
  BellIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline';

export default function PengaturanPage() {
  const { setTheme, currentTheme } = useTheme();
  const [activeSection, setActiveSection] = useState('profil');
  const [showPassword, setShowPassword] = useState(false);
  const [profileData, setProfileData] = useState({
    name: 'Administrator',
    email: 'admin@tkdarussalam.com',
    phone: '0812-3456-7890',
    role: 'Super Admin',
    avatar: null
  });
  const [themeSettings, setThemeSettings] = useState({
    activeTheme: currentTheme || 'default',
    autoSwitch: false,
    darkMode: false
  });

  // Update theme settings when currentTheme changes
  useEffect(() => {
    setThemeSettings(prev => ({ ...prev, activeTheme: currentTheme }));
  }, [currentTheme]);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const themes = [
    {
      id: 'default',
      name: 'Default',
      description: 'Tema standar dengan warna biru dan putih',
      colors: ['#3B82F6', '#FFFFFF', '#F8FAFC']
    },
    {
      id: 'kemerdekaan',
      name: 'Kemerdekaan RI',
      description: 'Tema merah putih untuk perayaan kemerdekaan',
      colors: ['#DC2626', '#FFFFFF', '#FEF2F2']
    },
    {
      id: 'idul-fitri',
      name: 'Idul Fitri',
      description: 'Tema hijau emas untuk perayaan Idul Fitri',
      colors: ['#059669', '#F59E0B', '#F0FDF4']
    },
    {
      id: 'idul-adha',
      name: 'Idul Adha',
      description: 'Tema coklat emas untuk perayaan Idul Adha',
      colors: ['#92400E', '#F59E0B', '#FEF3C7']
    }
  ];

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone) => {
    const phoneRegex = /^[0-9+\-\s()]{10,15}$/;
    return phoneRegex.test(phone);
  };

  const validatePassword = (password) => {
    return password.length >= 8;
  };

  const handleProfileUpdate = (field, value) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
    
    // Clear specific field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handlePasswordChange = (field, value) => {
    setPasswordData(prev => ({ ...prev, [field]: value }));
    
    // Clear specific field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleThemeChange = (themeId) => {
    // Use ThemeContext to change theme
    setTheme(themeId);
    
    setThemeSettings(prev => ({ ...prev, activeTheme: themeId }));
    setSuccessMessage('Tema berhasil diubah!');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const validateProfileForm = () => {
    const newErrors = {};
    
    if (!profileData.name.trim()) {
      newErrors.name = 'Nama lengkap harus diisi';
    }
    
    if (!profileData.email.trim()) {
      newErrors.email = 'Email harus diisi';
    } else if (!validateEmail(profileData.email)) {
      newErrors.email = 'Format email tidak valid';
    }
    
    if (!profileData.phone.trim()) {
      newErrors.phone = 'Nomor telepon harus diisi';
    } else if (!validatePhone(profileData.phone)) {
      newErrors.phone = 'Format nomor telepon tidak valid';
    }
    
    return newErrors;
  };

  const validatePasswordForm = () => {
    const newErrors = {};
    
    if (!passwordData.currentPassword) {
      newErrors.currentPassword = 'Password saat ini harus diisi';
    }
    
    if (!passwordData.newPassword) {
      newErrors.newPassword = 'Password baru harus diisi';
    } else if (!validatePassword(passwordData.newPassword)) {
      newErrors.newPassword = 'Password minimal 8 karakter';
    }
    
    if (!passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Konfirmasi password harus diisi';
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Konfirmasi password tidak cocok';
    }
    
    return newErrors;
  };

  const handleSaveProfile = async () => {
    const formErrors = validateProfileForm();
    
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }
    
    setIsLoading(true);
    setErrors({});
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Apply theme if changed
      if (activeSection === 'tema') {
        setTheme(themeSettings.activeTheme);
      }
      
      setSuccessMessage('Profil berhasil diperbarui!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setErrors({ general: 'Terjadi kesalahan saat menyimpan profil' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePassword = async () => {
    const formErrors = validatePasswordForm();
    
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }
    
    setIsLoading(true);
    setErrors({});
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Apply theme if changed
      if (activeSection === 'tema') {
        setTheme(themeSettings.activeTheme);
      }
      
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setSuccessMessage('Password berhasil diperbarui!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setErrors({ general: 'Terjadi kesalahan saat mengubah password' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Pengaturan</h1>
          <p className="text-gray-600">Kelola profil akun dan pengaturan tema website</p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              {[
                { id: 'profil', label: 'Profil & Akun', icon: UserIcon },
                { id: 'tema', label: 'Manajemen Tema', icon: PaintBrushIcon },
                { id: 'sekolah', label: 'Data Sekolah', icon: BuildingOfficeIcon }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveSection(tab.id)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeSection === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-5 h-5 mr-2" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            {successMessage}
          </div>
        )}

        {/* Error Message */}
        {errors.general && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {errors.general}
          </div>
        )}

        {/* Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {activeSection === 'profil' && (
              <div className="space-y-6">
                {/* Profile Information Card */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">Informasi Profil</h2>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                      {profileData.role}
                    </span>
                  </div>
                  
                  {/* Avatar Section */}
                  <div className="flex items-center space-x-6 mb-8">
                    <div className="relative">
                      <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center">
                        {profileData.avatar ? (
                          <img src={profileData.avatar} alt="Avatar" className="w-24 h-24 rounded-full object-cover" />
                        ) : (
                          <UserIcon className="w-12 h-12 text-gray-400" />
                        )}
                      </div>
                      <button className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors">
                        <CameraIcon className="w-4 h-4" />
                      </button>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{profileData.name}</h3>
                      <p className="text-gray-500">{profileData.email}</p>
                      <button className="mt-2 text-blue-600 hover:text-blue-700 text-sm font-medium">
                        Ubah Foto Profil
                      </button>
                       </div>
                       {errors.currentPassword && (
                         <p className="mt-1 text-sm text-red-600">{errors.currentPassword}</p>
                       )}
                     </div>

                  {/* Profile Form */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nama Lengkap
                      </label>
                      <input
                         type="text"
                         value={profileData.name}
                         onChange={(e) => handleProfileUpdate('name', e.target.value)}
                         className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                           errors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'
                         }`}
                       />
                       {errors.name && (
                         <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                       )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email
                      </label>
                      <input
                         type="email"
                         value={profileData.email}
                         onChange={(e) => handleProfileUpdate('email', e.target.value)}
                         className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                           errors.email ? 'border-red-300 bg-red-50' : 'border-gray-300'
                         }`}
                       />
                       {errors.email && (
                         <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                       )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nomor Telepon
                      </label>
                      <input
                         type="tel"
                         value={profileData.phone}
                         onChange={(e) => handleProfileUpdate('phone', e.target.value)}
                         className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                           errors.phone ? 'border-red-300 bg-red-50' : 'border-gray-300'
                         }`}
                       />
                       {errors.phone && (
                         <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                       )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Role
                      </label>
                      <select
                        value={profileData.role}
                        onChange={(e) => handleProfileUpdate('role', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="Super Admin">Super Admin</option>
                        <option value="Admin">Admin</option>
                        <option value="Editor">Editor</option>
                      </select>
                    </div>
                     
                     {/* Save Profile Button */}
                     <div className="flex justify-end pt-4 border-t border-gray-200">
                       <button 
                         onClick={handleSaveProfile}
                         disabled={isLoading}
                         className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                       >
                         {isLoading && (
                           <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                             <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                             <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                           </svg>
                         )}
                         {isLoading ? 'Menyimpan...' : 'Simpan Profil'}
                       </button>
                     </div>
                   </div>
                 </div>

                {/* Security Settings Card */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center mb-6">
                    <KeyIcon className="w-6 h-6 text-gray-400 mr-3" />
                    <h2 className="text-xl font-semibold text-gray-900">Keamanan</h2>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Password Saat Ini
                      </label>
                      <div className="relative">
                        <input
                           type={showPassword ? 'text' : 'password'}
                           value={passwordData.currentPassword}
                           onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
                           className={`w-full px-3 py-2 pr-10 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                             errors.currentPassword ? 'border-red-300 bg-red-50' : 'border-gray-300'
                           }`}
                           placeholder="Masukkan password saat ini"
                         />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        >
                          {showPassword ? (
                            <EyeSlashIcon className="w-5 h-5 text-gray-400" />
                          ) : (
                            <EyeIcon className="w-5 h-5 text-gray-400" />
                          )}
                        </button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Password Baru
                        </label>
                        <input
                           type="password"
                           value={passwordData.newPassword}
                           onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                           className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                             errors.newPassword ? 'border-red-300 bg-red-50' : 'border-gray-300'
                           }`}
                           placeholder="Password baru"
                         />
                         {errors.newPassword && (
                           <p className="mt-1 text-sm text-red-600">{errors.newPassword}</p>
                         )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Konfirmasi Password
                        </label>
                        <input
                           type="password"
                           value={passwordData.confirmPassword}
                           onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                           className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                             errors.confirmPassword ? 'border-red-300 bg-red-50' : 'border-gray-300'
                           }`}
                           placeholder="Konfirmasi password baru"
                         />
                         {errors.confirmPassword && (
                           <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
                         )}
                      </div>
                    </div>
                    
                    <button 
                       onClick={handleUpdatePassword}
                       disabled={isLoading}
                       className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                     >
                       {isLoading && (
                         <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                           <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                           <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                         </svg>
                       )}
                       {isLoading ? 'Memperbarui...' : 'Update Password'}
                     </button>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'tema' && (
              <div className="space-y-6">
                {/* Theme Management Card */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center">
                      <PaintBrushIcon className="w-6 h-6 text-gray-400 mr-3" />
                      <h2 className="text-xl font-semibold text-gray-900">Manajemen Tema</h2>
                    </div>
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={themeSettings.previewMode}
                          onChange={(e) => setThemeSettings(prev => ({ ...prev, previewMode: e.target.checked }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-600">Mode Preview</span>
                      </label>
                    </div>
                  </div>

                  {/* Theme Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {themes.map((theme) => (
                      <div
                        key={theme.id}
                        className={`relative border-2 rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                          themeSettings.activeTheme === theme.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => handleThemeChange(theme.id)}
                      >
                        {themeSettings.activeTheme === theme.id && (
                          <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full p-1">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                        
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="flex space-x-1">
                            {theme.colors.map((color, index) => (
                              <div
                                key={index}
                                className="w-4 h-4 rounded-full border border-gray-200"
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </div>
                          <h3 className="font-medium text-gray-900">{theme.name}</h3>
                        </div>
                        
                        <p className="text-sm text-gray-600">{theme.description}</p>
                        
                        <div className="mt-3 flex space-x-2">
                          <button className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200 transition-colors">
                            Preview
                          </button>
                          {themeSettings.activeTheme === theme.id && (
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                              Aktif
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Theme Settings Card */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Pengaturan Tema</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Auto Switch Tema</label>
                        <p className="text-xs text-gray-500">Otomatis mengganti tema berdasarkan tanggal perayaan</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={themeSettings.autoSwitch}
                          onChange={(e) => setThemeSettings(prev => ({ ...prev, autoSwitch: e.target.checked }))}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'sekolah' && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center mb-6">
                  <BuildingOfficeIcon className="w-6 h-6 text-gray-400 mr-3" />
                  <h2 className="text-xl font-semibold text-gray-900">Data Sekolah TK</h2>
                </div>
                
                <div className="text-center py-12">
                  <BuildingOfficeIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Pengaturan Data Sekolah</h3>
                  <p className="text-gray-500 mb-6">Kelola informasi sekolah, logo, dan data institusi</p>
                  <button className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors">
                    Kelola Data Sekolah
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions Card */}
             <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
               <h3 className="text-lg font-medium text-gray-900 mb-4">Aksi Cepat</h3>
               <div className="space-y-3">
                 <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors">
                   <BellIcon className="w-4 h-4 inline mr-2" />
                   Pengaturan Notifikasi
                 </button>
                 <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors">
                   <KeyIcon className="w-4 h-4 inline mr-2" />
                   Riwayat Login
                 </button>
                 <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors">
                   <UserIcon className="w-4 h-4 inline mr-2" />
                   Aktivitas Akun
                 </button>
               </div>
             </div>

             {/* Quick Theme Switcher */}
             <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
               <h3 className="text-lg font-medium text-gray-900 mb-4">Ganti Tema Cepat</h3>
               <div className="space-y-3">
                 {themes.map((theme) => (
                   <button
                     key={theme.id}
                     onClick={() => handleThemeChange(theme.id)}
                     className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors flex items-center justify-between ${
                       themeSettings.activeTheme === theme.id
                         ? 'bg-blue-50 text-blue-700 border border-blue-200'
                         : 'text-gray-700 hover:bg-gray-50'
                     }`}
                   >
                     <div className="flex items-center">
                       <div className="flex space-x-1 mr-3">
                         {theme.colors.slice(0, 2).map((color, index) => (
                           <div
                             key={index}
                             className="w-3 h-3 rounded-full border border-gray-200"
                             style={{ backgroundColor: color }}
                           />
                         ))}
                       </div>
                       <span>{theme.name}</span>
                     </div>
                     {themeSettings.activeTheme === theme.id && (
                       <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                         <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                       </svg>
                     )}
                   </button>
                 ))}
               </div>
               
               {/* Quick Theme Settings */}
               <div className="mt-4 pt-4 border-t border-gray-200">
                 <label className="flex items-center justify-between text-sm">
                   <span className="text-gray-700">Auto Switch</span>
                   <input
                     type="checkbox"
                     checked={themeSettings.autoSwitch}
                     onChange={(e) => setThemeSettings(prev => ({ ...prev, autoSwitch: e.target.checked }))}
                     className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 focus:ring-2"
                   />
                 </label>
               </div>
             </div>

            {/* Save Actions */}
             <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
               <div className="space-y-3">
                 <button 
                   onClick={async () => {
                     if (activeSection === 'profil') {
                       await handleSaveProfile();
                     } else if (activeSection === 'tema') {
                       setIsLoading(true);
                       try {
                         setTheme(themeSettings.activeTheme);
                         setSuccessMessage('Perubahan tema berhasil disimpan!');
                         setTimeout(() => setSuccessMessage(''), 3000);
                       } catch (error) {
                         setErrors({ general: 'Gagal menyimpan tema. Silakan coba lagi.' });
                       } finally {
                         setIsLoading(false);
                       }
                     }
                   }}
                   disabled={isLoading}
                   className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                 >
                   {isLoading && (
                     <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                     </svg>
                   )}
                   {isLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
                 </button>
                 <button 
                   onClick={async () => {
                     if (activeSection === 'profil') {
                       setProfileData({
                         name: 'Administrator',
                         email: 'admin@tkdarussalam.com',
                         phone: '0812-3456-7890',
                         role: 'Super Admin',
                         avatar: null
                       });
                       setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                     } else if (activeSection === 'tema') {
                       setIsLoading(true);
                       try {
                         setTheme('default');
                         setThemeSettings({ activeTheme: 'default', autoSwitch: false, previewMode: false });
                       } catch (error) {
                         setErrors({ general: 'Gagal mereset tema. Silakan coba lagi.' });
                       } finally {
                         setIsLoading(false);
                       }
                     }
                     setErrors({});
                     setSuccessMessage('Pengaturan berhasil direset ke default!');
                     setTimeout(() => setSuccessMessage(''), 3000);
                   }}
                   disabled={isLoading}
                   className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                 >
                   Reset ke Default
                 </button>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}