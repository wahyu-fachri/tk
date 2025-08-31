'use client';
import { useState, useEffect } from 'react';
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon, 
  EyeIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon,
  CheckIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';

export default function KelolaGaleri() {
  const [galeriList, setGaleriList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add', 'edit', 'view'
  const [selectedGaleri, setSelectedGaleri] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteItemId, setDeleteItemId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [formData, setFormData] = useState({
    judul: '',
    deskripsi: '',
    kategori: 'fasilitas',
    gambar: []
  });
  const [keepExistingImages, setKeepExistingImages] = useState(true);

  useEffect(() => {
    fetchGaleri();
  }, [currentPage, searchTerm, kategoriFilter]);

  const fetchGaleri = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: 5,
        search: searchTerm,
        kategori: kategoriFilter === 'all' ? '' : kategoriFilter
      });
      
      const response = await fetch(`/api/dashboard/galeri?${params}`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setGaleriList(data.data);
          setTotalPages(data.pagination.totalPages);
        }
      }
    } catch (error) {
      console.error('Error fetching galeri:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setModalType('add');
    setSelectedGaleri(null);
    setFormData({
      judul: '',
      deskripsi: '',
      kategori: '',
      gambar: []
    });
    setKeepExistingImages(false);
    setShowModal(true);
  };

  const handleEdit = (galeri) => {
    setModalType('edit');
    setSelectedGaleri(galeri);
    setFormData({
      judul: galeri.judul,
      deskripsi: galeri.deskripsi,
      kategori: galeri.kategori,
      gambar: []
    });
    setKeepExistingImages(true);
    setShowModal(true);
  };

  const handleView = (galeri) => {
    setModalType('view');
    setSelectedGaleri(galeri);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    setDeleteItemId(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      const response = await fetch(`/api/dashboard/galeri/${deleteItemId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      
      if (response.ok) {
        fetchGaleri();
        setShowDeleteConfirm(false);
        setDeleteItemId(null);
      }
    } catch (error) {
      console.error('Error deleting galeri:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const submitData = new FormData();
      submitData.append('judul', formData.judul);
      submitData.append('deskripsi', formData.deskripsi);
      submitData.append('kategori', formData.kategori);
      
      // Append multiple images
      if (formData.gambar && formData.gambar.length > 0) {
        formData.gambar.forEach((file, index) => {
          submitData.append(`gambar_${index}`, file);
        });
        submitData.append('gambar_count', formData.gambar.length);
        
        // For edit mode, indicate whether to keep existing images
        if (modalType === 'edit') {
          submitData.append('keep_existing_images', keepExistingImages);
        }
      } else if (modalType === 'edit' && keepExistingImages) {
        // For edit mode, if keeping existing images and no new images, don't send any image data
        // API will keep existing images
      }
      
      const url = modalType === 'add' 
        ? '/api/dashboard/galeri'
        : `/api/dashboard/galeri/${selectedGaleri.id}`;
      
      const method = modalType === 'add' ? 'POST' : 'PUT';
      
      const response = await fetch(url, {
        method,
        body: submitData,
        credentials: 'include'
      });
      
      if (response.ok) {
        fetchGaleri();
        setShowModal(false);
        setFormData({ judul: '', deskripsi: '', kategori: 'fasilitas', gambar: [] });
      }
    } catch (error) {
      console.error('Error saving galeri:', error);
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 10) {
      alert('Maksimal 10 gambar yang dapat dipilih');
      return;
    }
    setFormData({ ...formData, gambar: files });
  };

  const removeImage = (index) => {
    const newImages = formData.gambar.filter((_, i) => i !== index);
    setFormData({ ...formData, gambar: newImages });
  };

  const getFilteredGaleri = () => {
    return galeriList.filter(galeri => {
      const matchesSearch = galeri.judul.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (galeri.deskripsi && galeri.deskripsi.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesKategori = kategoriFilter === 'all' || galeri.kategori === kategoriFilter;
      return matchesSearch && matchesKategori;
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const truncateText = (text, maxLength = 100) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const getKategoriLabel = (kategori) => {
    const labels = {
      'fasilitas': 'Fasilitas',
      'acara': 'Acara',
      'prestasi': 'Prestasi',
      'kegiatan': 'Kegiatan',
      'umum': 'Umum'
    };
    return labels[kategori] || kategori;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">🖼️ Kelola Galeri</h1>
          <p className="text-gray-600 mt-1">Manajemen foto dan gambar TK Darussalam</p>
        </div>
        <button
          onClick={handleAdd}
          className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl transition-colors"
        >
          <PlusIcon className="w-5 h-5" />
          <span>Tambah Foto</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Cari foto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
              />
            </div>
          </div>
          <div className="sm:w-48">
            <select
              value={kategoriFilter}
              onChange={(e) => setKategoriFilter(e.target.value)}
              className="w-full px-4 py-3 border border-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
            >
              <option value="all">Semua Kategori</option>
              <option value="fasilitas">Fasilitas</option>
              <option value="acara">Acara</option>
              <option value="prestasi">Prestasi</option>
              <option value="kegiatan">Kegiatan</option>
              <option value="umum">Umum</option>
            </select>
          </div>
        </div>
      </div>

      {/* Galeri List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Memuat data galeri...</p>
          </div>
        ) : getFilteredGaleri().length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <PhotoIcon className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-600">Tidak ada foto ditemukan</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Foto</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Judul</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Deskripsi</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Kategori</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {getFilteredGaleri().map((galeri) => (
                  <tr key={galeri.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        {galeri.gambar ? (() => {
                          // Parse gambar jika berupa string JSON
                          let imageUrl, imageCount = 1;
                          try {
                            if (typeof galeri.gambar === 'string' && galeri.gambar.startsWith('[')) {
                              const parsedImages = JSON.parse(galeri.gambar);
                              if (Array.isArray(parsedImages)) {
                                imageUrl = parsedImages[0];
                                imageCount = parsedImages.length;
                              } else {
                                imageUrl = galeri.gambar;
                              }
                            } else {
                              imageUrl = galeri.gambar;
                            }
                          } catch (error) {
                            imageUrl = galeri.gambar;
                          }
                          
                          return (
                            <div className="flex items-center space-x-3">
                              <div className="relative">
                                <img 
                                  src={imageUrl} 
                                  alt={galeri.judul}
                                  className="w-16 h-16 rounded-lg object-cover"
                                />
                                {imageCount > 1 && (
                                  <div className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold">
                                    {imageCount}
                                  </div>
                                )}
                              </div>
                              <div className="text-xs text-gray-500">
                                {imageCount > 1 ? `${imageCount} foto` : '1 foto'}
                              </div>
                            </div>
                          );
                        })() : (
                          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                            <PhotoIcon className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-900">{galeri.judul}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600">{truncateText(galeri.deskripsi)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {getKategoriLabel(galeri.kategori)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatDate(galeri.tanggal_dibuat)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleView(galeri)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Lihat"
                        >
                          <EyeIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(galeri)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(galeri.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center space-x-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                currentPage === page
                  ? 'bg-green-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900">
                  {modalType === 'add' ? '➕ Tambah Foto' : 
                   modalType === 'edit' ? '✏️ Edit Foto' : '👁️ Detail Foto'}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-black"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {modalType === 'view' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Judul</label>
                    <p className="text-gray-900">{selectedGaleri?.judul}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Deskripsi</label>
                    <div className="prose max-w-none">
                      <p className="text-gray-900 whitespace-pre-wrap">{selectedGaleri?.deskripsi}</p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Kategori</label>
                    <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-blue-100 text-blue-800">
                      {getKategoriLabel(selectedGaleri?.kategori)}
                    </span>
                  </div>
                  {selectedGaleri?.gambar && (() => {
                    // Parse gambar jika berupa string JSON
                    let images;
                    try {
                      if (typeof selectedGaleri.gambar === 'string' && selectedGaleri.gambar.startsWith('[')) {
                        images = JSON.parse(selectedGaleri.gambar);
                      } else if (Array.isArray(selectedGaleri.gambar)) {
                        images = selectedGaleri.gambar;
                      } else {
                        images = [selectedGaleri.gambar];
                      }
                    } catch (error) {
                      images = [selectedGaleri.gambar];
                    }
                    
                    return (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Foto</label>
                        {images.length > 1 ? (
                          <div className="space-y-4">
                            <p className="text-sm text-black">Total: {images.length} gambar</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {images.map((img, index) => (
                                <div key={index} className="relative">
                                  <img 
                                    src={img} 
                                    alt={`${selectedGaleri.judul} ${index + 1}`}
                                    className="w-full h-48 object-cover rounded-lg"
                                  />
                                  <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white text-sm px-2 py-1 rounded">
                                    {index + 1}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <img 
                            src={images[0]} 
                            alt={selectedGaleri.judul}
                            className="w-full max-w-md rounded-lg"
                          />
                        )}
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Judul *</label>
                    <input
                      type="text"
                      value={formData.judul}
                      onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                      className="w-full px-4 py-3 border border-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Deskripsi</label>
                    <textarea
                      value={formData.deskripsi}
                      onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                      rows={4}
                      className="w-full px-4 py-3 border border-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Kategori</label>
                    <select
                      value={formData.kategori}
                      onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                      className="w-full px-4 py-3 border border-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                    >
                      <option value="fasilitas">Fasilitas</option>
                      <option value="acara">Acara</option>
                      <option value="prestasi">Prestasi</option>
                      <option value="kegiatan">Kegiatan</option>
                      <option value="umum">Umum</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Foto {modalType === 'add' ? '*' : ''}</label>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileChange}
                      className="w-full px-4 py-3 border border-black rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
                      required={modalType === 'add'}
                    />
                    <p className="text-sm text-black mt-1">Pilih satu atau lebih gambar (maksimal 10 gambar)</p>
                    
                    {/* Preview selected images */}
                    {formData.gambar && formData.gambar.length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm font-medium text-black mb-2">Gambar yang dipilih ({formData.gambar.length}):</p>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {formData.gambar.map((file, index) => (
                            <div key={index} className="relative group">
                              <img
                                src={URL.createObjectURL(file)}
                                alt={`Preview ${index + 1}`}
                                className="w-full h-24 object-cover rounded-lg"
                              />
                              <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                ×
                              </button>
                              <div className="absolute bottom-1 left-1 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                                {index + 1}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {modalType === 'edit' && selectedGaleri?.gambar && (
                      <div className="mt-4">
                        <div className="flex items-center mb-3">
                          <input
                            type="checkbox"
                            id="keepExistingImages"
                            checked={keepExistingImages}
                            onChange={(e) => setKeepExistingImages(e.target.checked)}
                            className="mr-2"
                          />
                          <label htmlFor="keepExistingImages" className="text-sm text-black">
                            Pertahankan foto yang ada (centang untuk menambah foto baru tanpa menghapus foto lama)
                          </label>
                        </div>
                        <p className="text-sm text-black mb-2">Foto saat ini:</p>
                        {(() => {
                          // Parse gambar existing untuk form edit
                          let existingImages;
                          try {
                            if (typeof selectedGaleri.gambar === 'string' && selectedGaleri.gambar.startsWith('[')) {
                              existingImages = JSON.parse(selectedGaleri.gambar);
                            } else if (Array.isArray(selectedGaleri.gambar)) {
                              existingImages = selectedGaleri.gambar;
                            } else {
                              existingImages = [selectedGaleri.gambar];
                            }
                          } catch (error) {
                            existingImages = [selectedGaleri.gambar];
                          }
                          
                          return existingImages.length > 1 ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                              {existingImages.map((img, index) => (
                                <div key={index} className="relative">
                                  <img 
                                    src={img} 
                                    alt={`${selectedGaleri.judul} ${index + 1}`}
                                    className="w-full h-24 object-cover rounded-lg"
                                  />
                                  <div className="absolute bottom-1 left-1 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                                    {index + 1}
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <img 
                              src={existingImages[0]} 
                              alt={selectedGaleri.judul}
                              className="w-32 h-32 rounded-lg object-cover"
                            />
                          );
                        })()}
                        {!keepExistingImages && (
                          <p className="text-sm text-red-600 mt-2">
                            ⚠️ Foto baru akan menggantikan semua foto yang ada
                          </p>
                        )}
                        {keepExistingImages && formData.gambar && formData.gambar.length > 0 && (
                          <p className="text-sm text-green-600 mt-2">
                            ✓ Foto baru akan ditambahkan ke foto yang sudah ada
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-6 py-3 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      {modalType === 'add' ? 'Tambah' : 'Simpan'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mr-4">
                  <TrashIcon className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Hapus Foto</h3>
                  <p className="text-gray-600">Apakah Anda yakin ingin menghapus foto ini?</p>
                </div>
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}