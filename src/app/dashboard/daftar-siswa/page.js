'use client';
import { useState, useEffect } from 'react';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  DocumentArrowDownIcon,
  EyeIcon,
  UserIcon,
  CalendarDaysIcon,
  AcademicCapIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  UserGroupIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

export default function DaftarSiswa() {
  const [siswaData, setSiswaData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterProgram, setFilterProgram] = useState('all');
  const [filterTahunAjar, setFilterTahunAjar] = useState('2024/2025'); // Default tahun ajaran terkini
  const [showModal, setShowModal] = useState(false);
  const [selectedSiswa, setSelectedSiswa] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({
    total: 0,
    regularHalfDay: 0,
    fullDay: 0,
    diterima: 0
  });
  
  // Daftar tahun ajaran yang tersedia
  const tahunAjaranOptions = [
    '2024/2025',
    '2023/2024',
    '2022/2023',
    '2021/2022'
  ];

  useEffect(() => {
    fetchSiswaData();
  }, [currentPage, filterProgram, filterTahunAjar]);

  const fetchSiswaData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: 10,
        status: 'diterima', // Hanya siswa yang diterima
        tahun_ajar: filterTahunAjar
      });
      
      if (filterProgram !== 'all') {
        params.append('program', filterProgram);
      }
      
      if (searchTerm) {
        params.append('search', searchTerm);
      }
      
      const response = await fetch(`/api/pendaftaran?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setSiswaData(data.data);
        setTotalPages(Math.ceil(data.pagination.total / 10));
        
        // Hitung statistik
        const totalSiswa = data.pagination.total;
        const regularCount = data.data.filter(s => s.program.includes('Regular')).length;
        const fullDayCount = data.data.filter(s => s.program.includes('Full')).length;
        
        setStats({
          total: totalSiswa,
          regularHalfDay: regularCount,
          fullDay: fullDayCount,
          diterima: totalSiswa // Semua data yang ditampilkan adalah yang diterima
        });
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const openDetailModal = (siswa) => {
    setSelectedSiswa(siswa);
    setShowModal(true);
  };

  const exportToCSV = async () => {
    try {
      // Fetch semua data untuk export
      const params = new URLSearchParams({
        status: 'diterima',
        tahun_ajar: filterTahunAjar,
        limit: 1000 // Ambil semua data
      });
      
      if (filterProgram !== 'all') {
        params.append('program', filterProgram);
      }
      
      if (searchTerm) {
        params.append('search', searchTerm);
      }
      
      const response = await fetch(`/api/pendaftaran?${params}`);
      const data = await response.json();
      
      if (data.success) {
        const headers = [
          'No',
          'Nama Anak',
          'Tempat Lahir',
          'Tanggal Lahir',
          'Jenis Kelamin',
          'Program',
          'Nama Ayah',
          'Pekerjaan Ayah',
          'Nama Ibu',
          'Pekerjaan Ibu',
          'Telepon',
          'Email',
          'Alamat',
          'Tanggal Daftar'
        ];
        
        const csvContent = [
          headers.join(','),
          ...data.data.map((siswa, index) => [
            index + 1,
            `"${siswa.nama_anak}"`,
            `"${siswa.tempat_lahir || ''}"`,
            new Date(siswa.tanggal_lahir).toLocaleDateString('id-ID'),
            siswa.jenis_kelamin === 'L' || siswa.jenis_kelamin === 'Laki-laki' ? 'Laki-laki' : 'Perempuan',
            `"${siswa.program}"`,
            `"${siswa.nama_ayah}"`,
            `"${siswa.pekerjaan_ayah}"`,
            `"${siswa.nama_ibu}"`,
            `"${siswa.pekerjaan_ibu}"`,
            siswa.telepon,
            `"${siswa.email || ''}"`,
            `"${siswa.alamat}"`,
            new Date(siswa.tanggal_daftar).toLocaleDateString('id-ID')
          ].join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `daftar-siswa-${filterTahunAjar.replace('/', '-')}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error('Error exporting data:', error);
      alert('Gagal mengekspor data!');
    }
  };

  const filteredData = siswaData.filter(siswa => {
    const matchesSearch = siswa.nama_anak?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         siswa.nama_ayah?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         siswa.nama_ibu?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getAgeFromBirthDate = (birthDate) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Daftar Siswa Terdaftar</h1>
          <p className="text-gray-600">Daftar siswa yang telah diterima untuk tahun ajaran {filterTahunAjar}</p>
        </div>
        <button
          onClick={exportToCSV}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
        >
          <DocumentArrowDownIcon className="w-4 h-4 mr-2" />
          Export CSV
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <UserGroupIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Siswa</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <ClockIcon className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Regular (Half Day)</p>
              <p className="text-2xl font-bold text-gray-900">{stats.regularHalfDay}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <AcademicCapIcon className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Full Day</p>
              <p className="text-2xl font-bold text-gray-900">{stats.fullDay}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircleIcon className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Diterima</p>
              <p className="text-2xl font-bold text-gray-900">{stats.diterima}</p>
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
                placeholder="Cari nama anak, ayah, atau ibu..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>
          <div>
            <select
              value={filterTahunAjar}
              onChange={(e) => setFilterTahunAjar(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {tahunAjaranOptions.map(tahun => (
                <option key={tahun} value={tahun}>Tahun Ajaran {tahun}</option>
              ))}
            </select>
          </div>
          <div>
            <select
              value={filterProgram}
              onChange={(e) => setFilterProgram(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Siswa</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Orang Tua</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Program</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kontak</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal Daftar</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredData.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                        Tidak ada data siswa untuk tahun ajaran {filterTahunAjar}
                      </td>
                    </tr>
                  ) : (
                    filteredData.map((siswa) => (
                      <tr key={siswa.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                                <UserIcon className="h-5 w-5 text-green-600" />
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{siswa.nama_anak}</div>
                              <div className="text-sm text-gray-500">
                                {siswa.jenis_kelamin} • {getAgeFromBirthDate(siswa.tanggal_lahir)} tahun
                              </div>
                              <div className="text-xs text-gray-400">
                                {siswa.tempat_lahir}, {new Date(siswa.tanggal_lahir).toLocaleDateString('id-ID')}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm text-gray-900">Ayah: {siswa.nama_ayah}</div>
                            <div className="text-xs text-gray-500">{siswa.pekerjaan_ayah}</div>
                            <div className="text-sm text-gray-900 mt-1">Ibu: {siswa.nama_ibu}</div>
                            <div className="text-xs text-gray-500">{siswa.pekerjaan_ibu}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            siswa.program === 'Full Day' 
                              ? 'bg-purple-100 text-purple-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {siswa.program === 'Full Day' ? (
                              <AcademicCapIcon className="w-3 h-3 mr-1" />
                            ) : (
                              <ClockIcon className="w-3 h-3 mr-1" />
                            )}
                            {siswa.program}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="flex items-center text-sm text-gray-900">
                              <PhoneIcon className="w-3 h-3 mr-1 text-gray-400" />
                              {siswa.telepon}
                            </div>
                            {siswa.email && (
                              <div className="flex items-center text-sm text-gray-500 mt-1">
                                <EnvelopeIcon className="w-3 h-3 mr-1 text-gray-400" />
                                {siswa.email}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center">
                            <CalendarDaysIcon className="w-4 h-4 mr-1 text-gray-400" />
                            {new Date(siswa.tanggal_daftar).toLocaleDateString('id-ID')}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => openDetailModal(siswa)}
                            className="text-green-600 hover:text-green-900 flex items-center"
                          >
                            <EyeIcon className="w-4 h-4 mr-1" />
                            Detail
                          </button>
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

      {/* Detail Modal */}
      {showModal && selectedSiswa && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Detail Siswa</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircleIcon className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Informasi Siswa */}
              <div className="border-b pb-4">
                <h4 className="text-md font-medium text-gray-900 mb-3 flex items-center">
                  <UserIcon className="w-5 h-5 mr-2 text-green-600" />
                  Informasi Siswa
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nama Lengkap</label>
                    <p className="mt-1 text-sm text-gray-900 font-medium">{selectedSiswa.nama_anak}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Tempat, Tanggal Lahir</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {selectedSiswa.tempat_lahir}, {new Date(selectedSiswa.tanggal_lahir).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Jenis Kelamin</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedSiswa.jenis_kelamin}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Usia</label>
                    <p className="mt-1 text-sm text-gray-900">{getAgeFromBirthDate(selectedSiswa.tanggal_lahir)} tahun</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Program</label>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      selectedSiswa.program === 'Full Day' 
                        ? 'bg-purple-100 text-purple-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {selectedSiswa.program === 'Full Day' ? (
                        <AcademicCapIcon className="w-3 h-3 mr-1" />
                      ) : (
                        <ClockIcon className="w-3 h-3 mr-1" />
                      )}
                      {selectedSiswa.program}
                    </span>
                  </div>
                </div>
              </div>

              {/* Informasi Orang Tua */}
              <div className="border-b pb-4">
                <h4 className="text-md font-medium text-gray-900 mb-3 flex items-center">
                  <UserGroupIcon className="w-5 h-5 mr-2 text-blue-600" />
                  Informasi Orang Tua
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h5 className="text-sm font-medium text-gray-700 border-b pb-1">Data Ayah</h5>
                    <div>
                      <label className="block text-xs font-medium text-gray-600">Nama Lengkap</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedSiswa.nama_ayah}</p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600">Pekerjaan</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedSiswa.pekerjaan_ayah}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <h5 className="text-sm font-medium text-gray-700 border-b pb-1">Data Ibu</h5>
                    <div>
                      <label className="block text-xs font-medium text-gray-600">Nama Lengkap</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedSiswa.nama_ibu}</p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600">Pekerjaan</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedSiswa.pekerjaan_ibu}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informasi Kontak */}
              <div className="border-b pb-4">
                <h4 className="text-md font-medium text-gray-900 mb-3 flex items-center">
                  <PhoneIcon className="w-5 h-5 mr-2 text-purple-600" />
                  Informasi Kontak
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nomor Telepon</label>
                    <p className="mt-1 text-sm text-gray-900 flex items-center">
                      <PhoneIcon className="w-4 h-4 mr-2 text-gray-400" />
                      {selectedSiswa.telepon}
                    </p>
                  </div>
                  {selectedSiswa.email && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Email</label>
                      <p className="mt-1 text-sm text-gray-900 flex items-center">
                        <EnvelopeIcon className="w-4 h-4 mr-2 text-gray-400" />
                        {selectedSiswa.email}
                      </p>
                    </div>
                  )}
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700">Alamat</label>
                  <p className="mt-1 text-sm text-gray-900 flex items-start">
                    <MapPinIcon className="w-4 h-4 mr-2 text-gray-400 mt-0.5 flex-shrink-0" />
                    {selectedSiswa.alamat}
                  </p>
                </div>
              </div>

              {/* Informasi Pendaftaran */}
              <div>
                <h4 className="text-md font-medium text-gray-900 mb-3 flex items-center">
                  <CalendarDaysIcon className="w-5 h-5 mr-2 text-green-600" />
                  Informasi Pendaftaran
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Tanggal Pendaftaran</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {new Date(selectedSiswa.tanggal_daftar).toLocaleDateString('id-ID', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-1">
                      <CheckCircleIcon className="w-3 h-3 mr-1" />
                      Diterima
                    </span>
                  </div>
                </div>
                {selectedSiswa.catatan && (
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700">Catatan</label>
                    <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{selectedSiswa.catatan}</p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex justify-end pt-6 border-t mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}