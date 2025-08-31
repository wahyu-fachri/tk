'use client';
import { useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import './dashboard.css';
import { 
  UserGroupIcon,
  NewspaperIcon,
  PhotoIcon,
  DocumentTextIcon,
  ChartBarIcon,
  CogIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  ArrowRightOnRectangleIcon,
  CheckIcon,
  XMarkIcon,
  CalendarIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  HomeIcon,
  PhoneIcon,
  BookOpenIcon
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import dynamic from 'next/dynamic';

// Optimized loading component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center p-8">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
  </div>
);

// Lazy load components only when needed with better optimization
const componentMap = {
  'tentang-kami': dynamic(() => import('./tentang-kami/page'), {
    loading: LoadingSpinner,
    ssr: false
  }),
  'news': dynamic(() => import('./kelola-berita/page'), {
    loading: LoadingSpinner,
    ssr: false
  }),
  'gallery': dynamic(() => import('./kelola-galeri/page'), {
    loading: LoadingSpinner,
    ssr: false
  }),
  'hubungi-kami': dynamic(() => import('./kelola-hubungi-kami/page'), {
    loading: LoadingSpinner,
    ssr: false
  }),
  'registrations': dynamic(() => import('./kelola-pendaftaran/page'), {
    loading: LoadingSpinner,
    ssr: false
  }),
  'pembelajaran': dynamic(() => import('./kelola-pembelajaran/page'), {
    loading: LoadingSpinner,
    ssr: false
  }),
  'settings': dynamic(() => import('./pengaturan/page'), {
    loading: LoadingSpinner,
    ssr: false
  })
};

export default function DashboardPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [sessionTime, setSessionTime] = useState(300); // 5 minutes in seconds
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('add');
  const [editingItem, setEditingItem] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteItemId, setDeleteItemId] = useState(null);
  const [realData, setRealData] = useState({
    news: [],
    gallery: [],
    registrations: [],
    stats: { total: 0, pending: 0, approved: 0, rejected: 0 }
  });

  // Memoized sample data to prevent unnecessary re-renders
  const newsData = useMemo(() => [
    {
      id: 1,
      title: "Penerimaan Siswa Baru Tahun Ajaran 2024/2025",
      category: "Pengumuman",
      date: "2024-01-15",
      status: "Published",
      views: 245,
      content: "Pendaftaran siswa baru telah dibuka..."
    },
    {
      id: 2,
      title: "Kegiatan Pembelajaran Outdoor di Taman Kota",
      category: "Kegiatan",
      date: "2024-01-10",
      status: "Published",
      views: 189,
      content: "Siswa-siswi TK Darussalam mengikuti pembelajaran outdoor..."
    }
  ], []);

  // Memoized data to prevent unnecessary re-renders
  const galleryData = useMemo(() => [
    {
      id: 1,
      title: "Kegiatan Belajar Sambil Bermain",
      category: "Kegiatan Belajar",
      type: "image",
      date: "2024-01-12",
      status: "Active",
      url: "/images/gallery/learning-1.jpg"
    }
  ], []);

  const registrationData = useMemo(() => [
    {
      id: 1,
      childName: "Ahmad Rizki",
      parentName: "Budi Santoso",
      email: "budi.santoso@email.com",
      phone: "081234567890",
      age: 5,
      program: "TK A",
      date: "2024-01-15",
      year: 2024,
      status: "Pending"
    }
  ], []);

  const menuItems = useMemo(() => [
    { id: 'dashboard', label: 'Dashboard', icon: ChartBarIcon },
    { id: 'tentang-kami', label: 'Tentang Kami', icon: DocumentTextIcon },
    { id: 'news', label: 'Kelola Berita', icon: NewspaperIcon },
    { id: 'gallery', label: 'Kelola Galeri', icon: PhotoIcon },
    { id: 'hubungi-kami', label: 'Kelola Hubungi Kami', icon: PhoneIcon },
    { id: 'pembelajaran', label: 'Kelola Pembelajaran', icon: BookOpenIcon },
    { id: 'registrations', label: 'Pendaftaran', icon: UserGroupIcon },
    { id: 'settings', label: 'Pengaturan', icon: CogIcon }
  ], []);

  useEffect(() => {
    checkAuth();
    // Add dashboard class to body
    if (typeof window !== 'undefined') {
      document.body.classList.add('dashboard-page');
      // Restore last active tab from localStorage
      const savedTab = localStorage.getItem('dashboard-active-tab');
      if (savedTab && menuItems.some(item => item.id === savedTab)) {
        setActiveTab(savedTab);
      }
    }
    
    // Cleanup on unmount
    return () => {
      if (typeof window !== 'undefined') {
        document.body.classList.remove('dashboard-page');
      }
    };
  }, [menuItems]);

  useEffect(() => {
    if (isAuthenticated && sessionTime > 0) {
      const timer = setInterval(() => {
        setSessionTime(prev => {
          if (prev <= 1) {
            handleLogout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isAuthenticated, sessionTime]);

  const fetchAllData = useCallback(async () => {
    // Only fetch data when needed, not on every auth check
    try {
      // Implement lazy loading of data
      console.log('Fetching dashboard data...');
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  }, []);

  const checkAuth = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/verify-session', {
        method: 'GET',
        credentials: 'include'
      });
      
      if (!response.ok) {
        setIsAuthenticated(false);
        router.push('/login');
        return;
      }
      
      const data = await response.json();
      
      if (data.success) {
        setIsAuthenticated(true);
        setUser(data.user);
        
        if (data.session) {
          setSessionTime(Math.floor(data.session.remainingTime / 1000));
        }
        // Only fetch data if needed
        if (activeTab === 'dashboard') {
          fetchAllData();
        }
      } else {
        setIsAuthenticated(false);
        router.push('/login');
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setIsAuthenticated(false);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  }, [router, fetchAllData, activeTab]);

  const handleLogout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear authentication data
      if (typeof window !== 'undefined') {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
      }
      setIsAuthenticated(false);
      setUser(null);
      setSessionTime(0);
      // Redirect to login
      router.push('/login');
    }
  }, [router]);

  const handleTabChange = useCallback((tabId) => {
    setActiveTab(tabId);
    // Save active tab to localStorage for persistence
    if (typeof window !== 'undefined') {
      localStorage.setItem('dashboard-active-tab', tabId);
    }
    // Preload component if not already loaded
    if (componentMap[tabId]) {
      // Component will be loaded on demand
    }
  }, []);



  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getFilteredRegistrations = () => {
    return registrationData.filter(reg => {
      const matchesStatus = statusFilter === 'all' || reg.status.toLowerCase() === statusFilter;
      const matchesYear = reg.year === selectedYear;
      const matchesSearch = reg.childName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           reg.parentName.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesStatus && matchesYear && matchesSearch;
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-xl font-semibold text-gray-700">Memuat Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dashboard-container">
      <style jsx global>{`
        /* Hide main website header and footer for dashboard */
        body.dashboard-page header,
        body.dashboard-page footer,
        body.dashboard-page nav:not(.dashboard-nav) {
          display: none !important;
        }
        
        body.dashboard-page {
          margin: 0;
          padding: 0;
        }
      `}</style>
      {/* Minimalist Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-full px-6">
          <div className="flex justify-between items-center h-14">
            <div className="flex items-center space-x-4">
              <h1 className="text-lg font-semibold text-gray-900">Dashboard TK Darussalam</h1>
              <div className="text-xs text-gray-500">
                Sesi: <span className="font-medium text-green-600">{formatTime(sessionTime)}</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Link
                href="/"
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-sm transition-colors duration-200 flex items-center space-x-1"
              >
                <HomeIcon className="w-3 h-3" />
                <span>Kunjungi Website</span>
              </Link>
              
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded text-sm transition-colors duration-200 flex items-center space-x-1"
              >
                <ArrowRightOnRectangleIcon className="w-3 h-3" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-full px-6 py-6">
        <div className="flex gap-6 dashboard-content">
          {/* Compact Sidebar */}
          <div className="w-56 dashboard-sidebar">
            <nav className="dashboard-nav bg-white shadow-sm rounded-lg p-4 border border-gray-200">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Menu Kontrol</h3>
              </div>
              <ul className="space-y-1">
                {menuItems.map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => handleTabChange(item.id)}
                      className={`w-full flex items-center px-3 py-2.5 text-left rounded-lg text-sm transition-all duration-200 dashboard-menu-item ${
                        activeTab === item.id
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                      }`}
                    >
                      <item.icon className="w-4 h-4 mr-3" />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 dashboard-tab-content">
            {/* Debug info */}
            <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4">
              <p>Debug: Current activeTab = {activeTab}</p>
              <p>Debug: Available components = {Object.keys(componentMap).join(', ')}</p>
            </div>
            
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-1">Dashboard Overview</h2>
                  <p className="text-gray-600 mb-6">Selamat datang di panel kontrol TK Darussalam Asahan</p>
                  
                  {/* Compact Stats Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <UserGroupIcon className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="ml-3">
                          <p className="text-xs font-medium text-gray-600">Total Siswa</p>
                          <p className="text-2xl font-bold text-gray-900">{realData.stats.total || 0}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                          <NewspaperIcon className="w-5 h-5 text-green-600" />
                        </div>
                        <div className="ml-3">
                          <p className="text-xs font-medium text-gray-600">Total Berita</p>
                          <p className="text-2xl font-bold text-gray-900">{realData.news.length || 0}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                          <PhotoIcon className="w-5 h-5 text-purple-600" />
                        </div>
                        <div className="ml-3">
                          <p className="text-xs font-medium text-gray-600">Total Galeri</p>
                          <p className="text-2xl font-bold text-gray-900">{realData.gallery.length || 0}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                          <DocumentTextIcon className="w-5 h-5 text-orange-600" />
                        </div>
                        <div className="ml-3">
                          <p className="text-xs font-medium text-gray-600">Pendaftaran Baru</p>
                          <p className="text-2xl font-bold text-gray-900">{realData.stats.pending || 0}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recent Activities */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                      <div className="p-4 border-b border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900">Berita Terbaru</h3>
                      </div>
                      <div className="p-4">
                        <div className="space-y-3">
                          {newsData.slice(0, 3).map((news) => (
                            <div key={news.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50">
                              <div>
                                <p className="font-medium text-gray-900 text-sm">{news.title}</p>
                                <p className="text-xs text-gray-500">{news.date}</p>
                              </div>
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                                Published
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                      <div className="p-4 border-b border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900">Pendaftaran Terbaru</h3>
                      </div>
                      <div className="p-4">
                        <div className="space-y-3">
                          {registrationData.slice(0, 3).map((reg) => (
                            <div key={reg.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50">
                              <div>
                                <p className="font-medium text-gray-900 text-sm">{reg.childName}</p>
                                <p className="text-xs text-gray-500">{reg.parentName}</p>
                              </div>
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                                Pending
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Optimized component rendering */}
            {activeTab !== 'dashboard' && componentMap[activeTab] && (
              <Suspense fallback={<LoadingSpinner />}>
                {(() => {
                  const Component = componentMap[activeTab];
                  return <Component />;
                })()}
              </Suspense>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}