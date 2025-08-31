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
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

export default function KelolaPendaftaran() {
  const [pendaftaranData, setPendaftaranData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterProgram, setFilterProgram] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add', 'edit', 'view'
  const [selectedItem, setSelectedItem] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  
  // State untuk pengaturan halaman pendaftaran
  const [pageSettings, setPageSettings] = useState({
    heroTitle: 'Pendaftaran Siswa Baru',
    heroSubtitle: 'Bergabunglah dengan keluarga besar TK Darussalam Asahan dan berikan pendidikan terbaik untuk buah hati Anda.',
    programs: [
      {
        name: 'Regular (Half Day)',
        time: '07:00 - 12:00 WIB',
        price: 'Rp 350.000/bulan',
        features: ['Pembelajaran dasar', 'Snack pagi', 'Kegiatan bermain']
      },
      {
        name: 'Full Day',
        time: '07:00 - 16:00 WIB',
        price: 'Rp 500.000/bulan',
        features: ['Pembelajaran lengkap', 'Makan siang', 'Istirahat siang', 'Ekstrakurikuler']
      }
    ],
    requirements: [
      'Fotokopi Akta Kelahiran',
      'Fotokopi Kartu Keluarga (KK)',
      'Fotokopi KTP Orang Tua',
      'Pas Foto Anak 3x4 (4 lembar)',
      'Surat Keterangan Sehat dari Dokter',
      'Formulir Pendaftaran (diisi lengkap)'
    ],
    timeline: [
      {
        phase: 'Pendaftaran',
        period: 'Januari - Maret 2024',
        status: 'active',
        description: 'Pengisian formulir dan pengumpulan berkas'
      },
      {
        phase: 'Seleksi',
        period: 'April 2024',
        status: 'upcoming',
        description: 'Wawancara dan observasi anak'
      },
      {
        phase: 'Pengumuman',
        period: 'Mei 2024',
        status: 'upcoming',
        description: 'Pengumuman hasil seleksi'
      },
      {
        phase: 'Daftar Ulang',
        period: 'Juni 2024',
        status: 'upcoming',
        description: 'Pembayaran dan konfirmasi kehadiran'
      }
    ],
    contactInfo: {
      phone: '+62 812-3456-7890',
      email: 'pendaftaran@tkdarussalam-asahan.sch.id',
      hours: 'Senin - Jumat: 08:00 - 15:00 WIB',
      address: 'Jl. Pendidikan No. 123, Kisaran, Kabupaten Asahan'
    },
    importantNote: 'Semua dokumen harus dalam kondisi baik dan jelas terbaca. Dokumen asli akan diminta saat verifikasi.'
  });

  const [formData, setFormData] = useState({
    nama_anak: '',
    tempat_lahir: '',
    tanggal_lahir: '',
    jenis_kelamin: '',
    alamat: '',
    nama_ayah: '',
    pekerjaan_ayah: '',
    nama_ibu: '',
    pekerjaan_ibu: '',
    telepon: '',
    email: '',
    program: '',
    catatan: '',
    status: 'pending'
  });

  useEffect(() => {
    fetchPendaftaranData();
  }, [currentPage, filterStatus, filterProgram]);

  useEffect(() => {
    fetchPageSettings();
  }, []);

  const fetchPageSettings = async () => {
    try {
      const response = await fetch('/api/pendaftaran-settings');
      const data = await response.json();
      
      if (data.success) {
        setPageSettings(data.data);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const fetchPendaftaranData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: 10,
        ...(filterStatus !== 'all' && { status: filterStatus }),
        ...(filterProgram !== 'all' && { program: filterProgram })
      });
      
      const response = await fetch(`/api/pendaftaran?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setPendaftaranData(data.data);
        setTotalPages(Math.ceil(data.pagination.total / 10));
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = modalType === 'edit' ? `/api/pendaftaran/${selectedItem.id}` : '/api/pendaftaran';
      const method = modalType === 'edit' ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        setShowModal(false);
        fetchPendaftaranData();
        resetForm();
        alert(modalType === 'edit' ? 'Data berhasil diperbarui!' : 'Data berhasil ditambahkan!');
      } else {
        alert('Terjadi kesalahan saat menyimpan data');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Terjadi kesalahan saat menyimpan data');
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`/api/pendaftaran/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        fetchPendaftaranData();
        setShowDeleteConfirm(false);
        setItemToDelete(null);
        alert('Data berhasil dihapus!');
      } else {
        alert('Terjadi kesalahan saat menghapus data');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Terjadi kesalahan saat menghapus data');
    }
  };

  const resetForm = () => {
    setFormData({
      nama_anak: '',
      tempat_lahir: '',
      tanggal_lahir: '',
      jenis_kelamin: '',
      alamat: '',
      nama_ayah: '',
      pekerjaan_ayah: '',
      nama_ibu: '',
      pekerjaan_ibu: '',
      telepon: '',
      email: '',
      program: '',
      catatan: '',
      status: 'pending'
    });
  };

  const openModal = (type, item = null) => {
    setModalType(type);
    setSelectedItem(item);
    if (item && type === 'edit') {
      setFormData({
        nama_anak: item.nama_anak || '',
        tempat_lahir: item.tempat_lahir || '',
        tanggal_lahir: item.tanggal_lahir || '',
        jenis_kelamin: item.jenis_kelamin || '',
        alamat: item.alamat || '',
        nama_ayah: item.nama_ayah || '',
        pekerjaan_ayah: item.pekerjaan_ayah || '',
        nama_ibu: item.nama_ibu || '',
        pekerjaan_ibu: item.pekerjaan_ibu || '',
        telepon: item.telepon || '',
        email: item.email || '',
        program: item.program || '',
        catatan: item.catatan || '',
        status: item.status || 'pending'
      });
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: ClockIcon, text: 'Menunggu' },
      diterima: { color: 'bg-green-100 text-green-800', icon: CheckCircleIcon, text: 'Diterima' },
      ditolak: { color: 'bg-red-100 text-red-800', icon: XCircleIcon, text: 'Ditolak' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {config.text}
      </span>
    );
  };

  const filteredData = pendaftaranData.filter(item => {
    const matchesSearch = item.nama_anak?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.nama_ayah?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.nama_ibu?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const handleSettingsChange = (field, value, index = null, subField = null) => {
    setPageSettings(prev => {
      if (index !== null && subField) {
        // For nested arrays like programs, timeline
        const newArray = [...prev[field]];
        newArray[index] = { ...newArray[index], [subField]: value };
        return { ...prev, [field]: newArray };
      } else if (index !== null) {
        // For simple arrays like requirements
        const newArray = [...prev[field]];
        newArray[index] = value;
        return { ...prev, [field]: newArray };
      } else if (field.includes('.')) {
        // For nested objects like contactInfo
        const [parentField, childField] = field.split('.');
        return {
          ...prev,
          [parentField]: {
            ...prev[parentField],
            [childField]: value
          }
        };
      } else {
        // For simple fields
        return { ...prev, [field]: value };
      }
    });
  };

  const savePageSettings = async () => {
    try {
      const response = await fetch('/api/pendaftaran-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(pageSettings),
      });
      
      const data = await response.json();
      
      if (data.success) {
        alert('Pengaturan halaman berhasil disimpan!');
        setShowSettings(false);
      } else {
        throw new Error(data.message);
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
          <h1 className="text-2xl font-bold text-gray-900">Kelola Pendaftaran</h1>
          <p className="text-gray-600">Kelola data pendaftaran siswa dan pengaturan halaman</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowSettings(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
          >
            <DocumentTextIcon className="w-4 h-4 mr-2" />
            Pengaturan Halaman
          </button>
          <button
            onClick={() => openModal('add')}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Tambah Pendaftaran
          </button>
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
                placeholder="Cari nama anak, ayah, atau ibu..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
              />
            </div>
          </div>
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
            >
              <option value="all">Semua Status</option>
              <option value="pending">Menunggu</option>
              <option value="diterima">Diterima</option>
              <option value="ditolak">Ditolak</option>
            </select>
          </div>
          <div>
            <select
              value={filterProgram}
              onChange={(e) => setFilterProgram(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
            >
              <option value="all">Semua Program</option>
              <option value="Regular (Half Day)">Regular (Half Day)</option>
              <option value="Full Day">Full Day</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Memuat data...</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Anak</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Orang Tua</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Program</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal Daftar</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredData.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                        Tidak ada data pendaftaran
                      </td>
                    </tr>
                  ) : (
                    filteredData.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{item.nama_anak}</div>
                            <div className="text-sm text-gray-500">{item.tempat_lahir}, {item.tanggal_lahir}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm text-gray-900">Ayah: {item.nama_ayah}</div>
                            <div className="text-sm text-gray-900">Ibu: {item.nama_ibu}</div>
                            <div className="text-sm text-gray-500">{item.telepon}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-900">{item.program}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(item.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(item.tanggal_daftar).toLocaleDateString('id-ID')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => openModal('view', item)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              <EyeIcon className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openModal('edit', item)}
                              className="text-green-600 hover:text-green-900"
                            >
                              <PencilIcon className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setItemToDelete(item);
                                setShowDeleteConfirm(true);
                              }}
                              className="text-red-600 hover:text-red-900"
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
                        Halaman <span className="font-medium">{currentPage}</span> dari{' '}
                        <span className="font-medium">{totalPages}</span>
                      </p>
                    </div>
                    <div>
                      <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                              page === currentPage
                                ? 'z-10 bg-green-50 border-green-500 text-green-600'
                                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                      </nav>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                {modalType === 'add' ? 'Tambah Pendaftaran' : 
                 modalType === 'edit' ? 'Edit Pendaftaran' : 'Detail Pendaftaran'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircleIcon className="w-6 h-6" />
              </button>
            </div>
            
            {modalType === 'view' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nama Anak</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedItem?.nama_anak}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Tempat, Tanggal Lahir</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedItem?.tempat_lahir}, {selectedItem?.tanggal_lahir}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Jenis Kelamin</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedItem?.jenis_kelamin}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Program</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedItem?.program}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nama Ayah</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedItem?.nama_ayah}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Pekerjaan Ayah</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedItem?.pekerjaan_ayah}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nama Ibu</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedItem?.nama_ibu}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Pekerjaan Ibu</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedItem?.pekerjaan_ibu}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Telepon</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedItem?.telepon}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedItem?.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <div className="mt-1">{getStatusBadge(selectedItem?.status)}</div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Alamat</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedItem?.alamat}</p>
                </div>
                {selectedItem?.catatan && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Catatan</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedItem.catatan}</p>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Anak *</label>
                    <input
                      type="text"
                      name="nama_anak"
                      value={formData.nama_anak}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tempat Lahir *</label>
                    <input
                      type="text"
                      name="tempat_lahir"
                      value={formData.tempat_lahir}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Lahir *</label>
                    <input
                      type="date"
                      name="tanggal_lahir"
                      value={formData.tanggal_lahir}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Kelamin *</label>
                    <select
                      name="jenis_kelamin"
                      value={formData.jenis_kelamin}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    >
                      <option value="">Pilih Jenis Kelamin</option>
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Ayah *</label>
                    <input
                      type="text"
                      name="nama_ayah"
                      value={formData.nama_ayah}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Pekerjaan Ayah *</label>
                    <input
                      type="text"
                      name="pekerjaan_ayah"
                      value={formData.pekerjaan_ayah}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Ibu *</label>
                    <input
                      type="text"
                      name="nama_ibu"
                      value={formData.nama_ibu}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Pekerjaan Ibu *</label>
                    <input
                      type="text"
                      name="pekerjaan_ibu"
                      value={formData.pekerjaan_ibu}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Telepon *</label>
                    <input
                      type="tel"
                      name="telepon"
                      value={formData.telepon}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Program *</label>
                    <select
                      name="program"
                      value={formData.program}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    >
                      <option value="">Pilih Program</option>
                      <option value="Regular (Half Day)">Regular (Half Day)</option>
                      <option value="Full Day">Full Day</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    >
                      <option value="pending">Menunggu</option>
                      <option value="diterima">Diterima</option>
                      <option value="ditolak">Ditolak</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Alamat *</label>
                  <textarea
                    name="alamat"
                    value={formData.alamat}
                    onChange={handleInputChange}
                    required
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                  ></textarea>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Catatan</label>
                  <textarea
                    name="catatan"
                    value={formData.catatan}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                  ></textarea>
                </div>
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    {modalType === 'edit' ? 'Perbarui' : 'Simpan'}
                  </button>
                </div>
              </form>
            )}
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
                Apakah Anda yakin ingin menghapus pendaftaran <strong>{itemToDelete?.nama_anak}</strong>?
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
          <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-6xl shadow-lg rounded-md bg-white max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Pengaturan Halaman Pendaftaran</h3>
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
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Subtitle</label>
                    <textarea
                      value={pageSettings.heroSubtitle}
                      onChange={(e) => handleSettingsChange('heroSubtitle', e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Programs */}
              <div className="border-b pb-4">
                <h4 className="text-md font-medium text-gray-900 mb-3">Program yang Tersedia</h4>
                {pageSettings.programs.map((program, index) => (
                  <div key={index} className="border rounded-lg p-4 mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nama Program</label>
                        <input
                          type="text"
                          value={program.name}
                          onChange={(e) => handleSettingsChange('programs', e.target.value, index, 'name')}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Waktu</label>
                        <input
                          type="text"
                          value={program.time}
                          onChange={(e) => handleSettingsChange('programs', e.target.value, index, 'time')}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Harga</label>
                        <input
                          type="text"
                          value={program.price}
                          onChange={(e) => handleSettingsChange('programs', e.target.value, index, 'price')}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Fitur (pisahkan dengan koma)</label>
                      <input
                        type="text"
                        value={program.features.join(', ')}
                        onChange={(e) => handleSettingsChange('programs', e.target.value.split(', '), index, 'features')}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Requirements */}
              <div className="border-b pb-4">
                <h4 className="text-md font-medium text-gray-900 mb-3">Persyaratan Pendaftaran</h4>
                {pageSettings.requirements.map((req, index) => (
                  <div key={index} className="mb-2">
                    <input
                      type="text"
                      value={req}
                      onChange={(e) => handleSettingsChange('requirements', e.target.value, index)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                ))}
              </div>

              {/* Timeline */}
              <div className="border-b pb-4">
                <h4 className="text-md font-medium text-gray-900 mb-3">Timeline Pendaftaran</h4>
                {pageSettings.timeline.map((item, index) => (
                  <div key={index} className="border rounded-lg p-4 mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fase</label>
                        <input
                          type="text"
                          value={item.phase}
                          onChange={(e) => handleSettingsChange('timeline', e.target.value, index, 'phase')}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Periode</label>
                        <input
                          type="text"
                          value={item.period}
                          onChange={(e) => handleSettingsChange('timeline', e.target.value, index, 'period')}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                          value={item.status}
                          onChange={(e) => handleSettingsChange('timeline', e.target.value, index, 'status')}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                        >
                          <option value="active">Aktif</option>
                          <option value="completed">Selesai</option>
                          <option value="upcoming">Akan Datang</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => handleSettingsChange('timeline', e.target.value, index, 'description')}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Contact Info */}
              <div className="border-b pb-4">
                <h4 className="text-md font-medium text-gray-900 mb-3">Informasi Kontak</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Telepon</label>
                    <input
                      type="text"
                      value={pageSettings.contactInfo.phone}
                      onChange={(e) => handleSettingsChange('contactInfo.phone', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={pageSettings.contactInfo.email}
                      onChange={(e) => handleSettingsChange('contactInfo.email', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Jam Operasional</label>
                    <input
                      type="text"
                      value={pageSettings.contactInfo.hours}
                      onChange={(e) => handleSettingsChange('contactInfo.hours', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
                    <input
                      type="text"
                      value={pageSettings.contactInfo.address}
                      onChange={(e) => handleSettingsChange('contactInfo.address', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                </div>
              </div>

              {/* Important Note */}
              <div>
                <h4 className="text-md font-medium text-gray-900 mb-3">Catatan Penting</h4>
                <textarea
                  value={pageSettings.importantNote}
                  onChange={(e) => handleSettingsChange('importantNote', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                ></textarea>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 pt-6 border-t mt-6">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={savePageSettings}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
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