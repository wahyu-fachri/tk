'use client';
import { useState, useEffect } from 'react';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  DocumentTextIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  UserIcon,
  CalendarDaysIcon,
  EnvelopeIcon,
  PhoneIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  ChatBubbleLeftRightIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';

export default function KelolaHubungiKami() {
  const [pesanData, setPesanData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('view'); // 'view', 'reply'
  const [selectedItem, setSelectedItem] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  const [stats, setStats] = useState({
    total_pesan: 0,
    pesan_baru: 0,
    pesan_dibaca: 0,
    pesan_dibalas: 0
  });
  
  // State untuk pengaturan halaman hubungi kami
  const [pageSettings, setPageSettings] = useState({
    heroTitle: 'Hubungi Kami',
    heroSubtitle: 'Kami siap membantu Anda. Jangan ragu untuk menghubungi kami melalui berbagai cara di bawah ini.',
    contactInfo: {
      alamat: 'Jl. Pendidikan No. 123, Kisaran, Kabupaten Asahan, Sumatera Utara 21224',
      telepon: '+62 812-3456-7890',
      email: 'info@tkdarussalam-asahan.sch.id',
      jamOperasional: 'Senin - Jumat: 07:00 - 16:00 WIB\nSabtu: 07:00 - 12:00 WIB\nMinggu: Tutup'
    },
    socialMedia: {
      facebook: 'https://facebook.com/tkdarussalam.asahan',
      instagram: 'https://instagram.com/tkdarussalam_asahan',
      whatsapp: '+62 812-3456-7890',
      youtube: 'https://youtube.com/@tkdarussalam-asahan'
    },
    mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3984.123456789!2d99.123456!3d2.987654!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMsKwNTknMTUuNiJOIDk5wrAwNyc0NC40IXCI!5e0!3m2!1sen!2sid!4v1234567890123!5m2!1sen!2sid',
    faq: [
      {
        question: 'Bagaimana cara mendaftarkan anak di TK Darussalam?',
        answer: 'Anda dapat mendaftar melalui halaman pendaftaran online kami atau datang langsung ke sekolah dengan membawa dokumen yang diperlukan.'
      },
      {
        question: 'Apa saja program yang tersedia?',
        answer: 'Kami menyediakan program Regular (Half Day) dan Full Day dengan berbagai kegiatan pembelajaran dan ekstrakurikuler.'
      },
      {
        question: 'Berapa biaya pendidikan di TK Darussalam?',
        answer: 'Biaya bervariasi tergantung program yang dipilih. Silakan hubungi kami untuk informasi detail mengenai biaya pendidikan.'
      }
    ],
    quickContact: {
      phone: '+62 812-3456-7890',
      whatsapp: '+62 812-3456-7890',
      email: 'info@tkdarussalam-asahan.sch.id'
    }
  });

  const [replyData, setReplyData] = useState({
    catatan_admin: ''
  });

  useEffect(() => {
    fetchPesanData();
  }, [currentPage, filterStatus]);

  useEffect(() => {
    fetchPageSettings();
  }, []);

  const fetchPageSettings = async () => {
    try {
      const response = await fetch('/api/hubungi-kami');
      const data = await response.json();
      
      if (data.success) {
        // Data sudah dikelompokkan dari API
        const grouped = data.data;
        
        // Map to pageSettings structure
        const settings = { ...pageSettings };
        
        if (grouped.contact) {
          grouped.contact.forEach(item => {
            if (item.key === 'heroTitle') settings.heroTitle = item.value;
            if (item.key === 'heroSubtitle') settings.heroSubtitle = item.value;
            if (item.key === 'alamat') settings.contactInfo.alamat = item.value;
            if (item.key === 'telepon') settings.contactInfo.telepon = item.value;
            if (item.key === 'email') settings.contactInfo.email = item.value;
            if (item.key === 'jamOperasional') settings.contactInfo.jamOperasional = item.value;
            if (item.key === 'mapEmbed') settings.mapEmbed = item.value;
          });
        }
        
        if (grouped.social) {
          grouped.social.forEach(item => {
            if (item.key === 'facebook') settings.socialMedia.facebook = item.value;
            if (item.key === 'instagram') settings.socialMedia.instagram = item.value;
            if (item.key === 'whatsapp') settings.socialMedia.whatsapp = item.value;
            if (item.key === 'youtube') settings.socialMedia.youtube = item.value;
          });
        }
        
        if (grouped.faq) {
          settings.faq = grouped.faq.map(item => ({
            question: item.key,
            answer: item.value
          }));
        }
        
        setPageSettings(settings);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const fetchPesanData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: 10,
        ...(filterStatus !== 'all' && { status: filterStatus }),
        ...(searchTerm && { search: searchTerm })
      });
      
      const response = await fetch(`/api/hubungi-kami/pesan?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setPesanData(data.data.messages);
        setTotalPages(data.data.pagination.totalPages);
        setStats(data.data.stats);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`/api/hubungi-kami/pesan/${selectedItem.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'dibalas',
          catatan_admin: replyData.catatan_admin
        }),
      });
      
      if (response.ok) {
        setShowModal(false);
        fetchPesanData();
        setReplyData({ catatan_admin: '' });
        alert('Balasan berhasil disimpan!');
      } else {
        alert('Terjadi kesalahan saat menyimpan balasan');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Terjadi kesalahan saat menyimpan balasan');
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`/api/hubungi-kami/pesan/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        fetchPesanData();
        setShowDeleteConfirm(false);
        setItemToDelete(null);
        alert('Pesan berhasil dihapus!');
      } else {
        alert('Terjadi kesalahan saat menghapus pesan');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Terjadi kesalahan saat menghapus pesan');
    }
  };

  const openModal = (type, item = null) => {
    setModalType(type);
    setSelectedItem(item);
    if (item && type === 'reply') {
      setReplyData({
        catatan_admin: item.catatan_admin || ''
      });
    }
    setShowModal(true);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      baru: { color: 'bg-blue-100 text-blue-800', icon: ClockIcon, text: 'Baru' },
      dibaca: { color: 'bg-yellow-100 text-yellow-800', icon: EyeIcon, text: 'Dibaca' },
      dibalas: { color: 'bg-green-100 text-green-800', icon: CheckCircleIcon, text: 'Dibalas' }
    };
    
    const config = statusConfig[status] || statusConfig.baru;
    const Icon = config.icon;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {config.text}
      </span>
    );
  };

  const handleSettingsChange = (field, value, index = null) => {
    setPageSettings(prev => {
      if (field.includes('.')) {
        // For nested objects like contactInfo, socialMedia
        const [parentField, childField] = field.split('.');
        return {
          ...prev,
          [parentField]: {
            ...prev[parentField],
            [childField]: value
          }
        };
      } else if (field === 'faq' && index !== null) {
        // For FAQ array
        const newFaq = [...prev.faq];
        newFaq[index] = { ...newFaq[index], ...value };
        return { ...prev, faq: newFaq };
      } else {
        // For simple fields
        return { ...prev, [field]: value };
      }
    });
  };

  const savePageSettings = async () => {
    try {
      // Simpan data contact
      const contactData = [
        { title: 'heroTitle', content: pageSettings.heroTitle },
        { title: 'heroSubtitle', content: pageSettings.heroSubtitle },
        { title: 'alamat', content: pageSettings.contactInfo.alamat },
        { title: 'telepon', content: pageSettings.contactInfo.telepon },
        { title: 'email', content: pageSettings.contactInfo.email },
        { title: 'jamOperasional', content: pageSettings.contactInfo.jamOperasional },
        { title: 'mapEmbed', content: pageSettings.mapEmbed }
      ];
      
      const contactResponse = await fetch('/api/hubungi-kami', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type: 'contact', data: contactData }),
      });
      
      // Simpan data social
      const socialData = [
        { title: 'facebook', content: pageSettings.socialMedia.facebook },
        { title: 'instagram', content: pageSettings.socialMedia.instagram },
        { title: 'whatsapp', content: pageSettings.socialMedia.whatsapp },
        { title: 'youtube', content: pageSettings.socialMedia.youtube }
      ];
      
      const socialResponse = await fetch('/api/hubungi-kami', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type: 'social', data: socialData }),
      });
      
      // Simpan data FAQ
      const faqData = pageSettings.faq.map(faq => ({
        title: faq.question,
        content: faq.answer
      }));
      
      const faqResponse = await fetch('/api/hubungi-kami', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type: 'faq', data: faqData }),
      });
      
      const contactResult = await contactResponse.json();
      const socialResult = await socialResponse.json();
      const faqResult = await faqResponse.json();
      
      if (contactResult.success && socialResult.success && faqResult.success) {
        alert('Pengaturan halaman berhasil disimpan!');
        setShowSettings(false);
      } else {
        throw new Error('Gagal menyimpan beberapa pengaturan');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Terjadi kesalahan saat menyimpan pengaturan');
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kelola Hubungi Kami</h1>
          <p className="text-gray-600">Kelola pesan masuk dan pengaturan halaman kontak</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowSettings(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
          >
            <DocumentTextIcon className="w-4 h-4 mr-2" />
            Pengaturan Halaman
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <EnvelopeIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Total Pesan</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total_pesan}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <ClockIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Pesan Baru</p>
              <p className="text-2xl font-bold text-blue-600">{stats.pesan_baru}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <EyeIcon className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Dibaca</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pesan_dibaca}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircleIcon className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Dibalas</p>
              <p className="text-2xl font-bold text-green-600">{stats.pesan_dibalas}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-64">
            <div className="relative">
              <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Cari nama, email, atau subjek..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && fetchPesanData()}
                className="text-black"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              />
            </div>
          </div>
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
            >
              <option value="all">Semua Status</option>
              <option value="baru">Pesan Baru</option>
              <option value="dibaca">Dibaca</option>
              <option value="dibalas">Dibalas</option>
            </select>
          </div>
          <button
            onClick={fetchPesanData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
          >
            <MagnifyingGlassIcon className="w-4 h-4 mr-2" />
            Cari
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Memuat data...</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pengirim</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subjek</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {pesanData.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                        Tidak ada pesan
                      </td>
                    </tr>
                  ) : (
                    pesanData.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{item.nama}</div>
                            <div className="text-sm text-gray-500">{item.email}</div>
                            {item.telepon && (
                              <div className="text-sm text-gray-500">{item.telepon}</div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 max-w-xs truncate">{item.subjek}</div>
                          <div className="text-sm text-gray-500 max-w-xs truncate">{item.pesan}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(item.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(item.tanggal_kirim).toLocaleDateString('id-ID', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => openModal('view', item)}
                              className="text-blue-600 hover:text-blue-900"
                              title="Lihat Detail"
                            >
                              <EyeIcon className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openModal('reply', item)}
                              className="text-green-600 hover:text-green-900"
                              title="Balas/Catatan"
                            >
                              <ChatBubbleLeftRightIcon className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setItemToDelete(item);
                                setShowDeleteConfirm(true);
                              }}
                              className="text-red-600 hover:text-red-900"
                              title="Hapus"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1 flex justify-between sm:hidden">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                    >
                      Sebelumnya
                    </button>
                    <button
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                    >
                      Selanjutnya
                    </button>
                  </div>
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Menampilkan halaman <span className="font-medium">{currentPage}</span> dari{' '}
                        <span className="font-medium">{totalPages}</span>
                      </p>
                    </div>
                    <div>
                      <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                        <button
                          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                          disabled={currentPage === 1}
                          className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                        >
                          Sebelumnya
                        </button>
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          const page = i + Math.max(1, currentPage - 2);
                          if (page > totalPages) return null;
                          return (
                            <button
                              key={page}
                              onClick={() => setCurrentPage(page)}
                              className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                page === currentPage
                                  ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                  : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                              }`}
                            >
                              {page}
                            </button>
                          );
                        })}
                        <button
                          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                          disabled={currentPage === totalPages}
                          className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                        >
                          Selanjutnya
                        </button>
                      </nav>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* View/Reply Modal */}
      {showModal && selectedItem && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                {modalType === 'view' ? 'Detail Pesan' : 'Balas Pesan'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircleIcon className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              {/* Sender Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nama</label>
                    <p className="text-sm text-gray-900">{selectedItem.nama}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <p className="text-sm text-gray-900">{selectedItem.email}</p>
                  </div>
                  {selectedItem.telepon && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Telepon</label>
                      <p className="text-sm text-gray-900">{selectedItem.telepon}</p>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Tanggal Kirim</label>
                    <p className="text-sm text-gray-900">
                      {new Date(selectedItem.tanggal_kirim).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Message Content */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subjek</label>
                <p className="text-sm text-gray-900 bg-gray-50 rounded-lg p-3">{selectedItem.subjek}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pesan</label>
                <div className="text-sm text-gray-900 bg-gray-50 rounded-lg p-3 whitespace-pre-wrap">
                  {selectedItem.pesan}
                </div>
              </div>
              
              {/* Status and Admin Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  {getStatusBadge(selectedItem.status)}
                </div>
                {selectedItem.tanggal_dibaca && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Dibaca Pada</label>
                    <p className="text-sm text-gray-900">
                      {new Date(selectedItem.tanggal_dibaca).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                )}
              </div>
              
              {/* Admin Reply Form */}
              {modalType === 'reply' && (
                <form onSubmit={handleReplySubmit} className="border-t pt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Catatan Admin / Balasan
                    </label>
                    <textarea
                      value={replyData.catatan_admin}
                      onChange={(e) => setReplyData({ catatan_admin: e.target.value })}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="Tulis catatan atau balasan untuk pesan ini..."
                    ></textarea>
                  </div>
                  
                  <div className="flex justify-end space-x-3 mt-4">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                      Simpan Balasan
                    </button>
                  </div>
                </form>
              )}
              
              {/* Existing Admin Notes */}
              {modalType === 'view' && selectedItem.catatan_admin && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Catatan Admin</label>
                  <div className="text-sm text-gray-900 bg-blue-50 rounded-lg p-3 whitespace-pre-wrap">
                    {selectedItem.catatan_admin}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <ExclamationTriangleIcon className="w-12 h-12 text-red-600 mx-auto" />
              <h3 className="text-lg font-medium text-gray-900 mt-2">Konfirmasi Hapus</h3>
              <p className="text-sm text-gray-500 mt-2">
                Apakah Anda yakin ingin menghapus pesan dari <strong>{itemToDelete?.nama}</strong>?
                Tindakan ini tidak dapat dibatalkan.
              </p>
              <div className="flex justify-center space-x-3 mt-4">
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setItemToDelete(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  onClick={() => handleDelete(itemToDelete.id)}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-4 mx-auto p-5 border w-11/12 max-w-6xl shadow-lg rounded-md bg-white min-h-[90vh] max-h-[95vh] overflow-y-auto mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Pengaturan Halaman Hubungi Kami</h3>
              <button
                onClick={() => setShowSettings(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircleIcon className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Hero Section */}
              <div className="border-b pb-4">
                <h4 className="text-md font-medium text-gray-900 mb-3">Hero Section</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Judul Utama</label>
                    <input
                      type="text"
                      value={pageSettings.heroTitle}
                      onChange={(e) => handleSettingsChange('heroTitle', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Subtitle</label>
                    <textarea
                      value={pageSettings.heroSubtitle}
                      onChange={(e) => handleSettingsChange('heroSubtitle', e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="border-b pb-4">
                <h4 className="text-md font-medium text-gray-900 mb-3">Informasi Kontak</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
                    <textarea
                      value={pageSettings.contactInfo.alamat}
                      onChange={(e) => handleSettingsChange('contactInfo.alamat', e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    ></textarea>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Telepon</label>
                    <input
                      type="text"
                      value={pageSettings.contactInfo.telepon}
                      onChange={(e) => handleSettingsChange('contactInfo.telepon', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={pageSettings.contactInfo.email}
                      onChange={(e) => handleSettingsChange('contactInfo.email', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Jam Operasional</label>
                    <textarea
                      value={pageSettings.contactInfo.jamOperasional}
                      onChange={(e) => handleSettingsChange('contactInfo.jamOperasional', e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="Senin - Jumat: 07:00 - 16:00 WIB\nSabtu: 07:00 - 12:00 WIB\nMinggu: Tutup"
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Social Media */}
              <div className="border-b pb-4">
                <h4 className="text-md font-medium text-gray-900 mb-3">Media Sosial</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Facebook</label>
                    <input
                      type="url"
                      value={pageSettings.socialMedia.facebook}
                      onChange={(e) => handleSettingsChange('socialMedia.facebook', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="https://facebook.com/..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Instagram</label>
                    <input
                      type="url"
                      value={pageSettings.socialMedia.instagram}
                      onChange={(e) => handleSettingsChange('socialMedia.instagram', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="https://instagram.com/..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
                    <input
                      type="text"
                      value={pageSettings.socialMedia.whatsapp}
                      onChange={(e) => handleSettingsChange('socialMedia.whatsapp', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="+62 812-3456-7890"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">YouTube</label>
                    <input
                      type="url"
                      value={pageSettings.socialMedia.youtube}
                      onChange={(e) => handleSettingsChange('socialMedia.youtube', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      placeholder="https://youtube.com/..."
                    />
                  </div>
                </div>
              </div>

              {/* Google Maps */}
              <div className="border-b pb-4 text-black">
                <h4 className="text-md font-medium mb-3">Google Maps</h4>
                <div>
                  <label className="block text-sm font-medium  mb-1">Embed URL</label>
                  <textarea
                    value={pageSettings.mapEmbed}
                    onChange={(e) => handleSettingsChange('mapEmbed', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    placeholder="https://www.google.com/maps/embed?pb=..."
                  ></textarea>
                  <p className="text-xs  mt-1">
                    Dapatkan embed URL dari Google Maps dengan klik "Share" → "Embed a map" → Copy HTML
                  </p>
                </div>
              </div>

              {/* FAQ */}
              <div className="border-b pb-4">
                <h4 className="text-md font-medium text-gray-900 mb-3">FAQ (Frequently Asked Questions)</h4>
                {pageSettings.faq.map((faq, index) => (
                  <div key={index} className="border rounded-lg p-4 mb-4">
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Pertanyaan</label>
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) => handleSettingsChange('faq', { question: e.target.value, answer: faq.answer }, index)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Jawaban</label>
                        <textarea
                          value={faq.answer}
                          onChange={(e) => handleSettingsChange('faq', { question: faq.question, answer: e.target.value }, index)}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        ></textarea>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Save Button */}
            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={savePageSettings}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Simpan Pengaturan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}