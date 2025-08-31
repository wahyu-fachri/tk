'use client';
import { useState, useEffect } from 'react';
import { getAllMaterials, addMaterial, updateMaterial, deleteMaterial } from '../../../data/pembelajaran';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  PlayIcon,
  BookOpenIcon,
  DocumentTextIcon,
  AcademicCapIcon,
  StarIcon,
  ClockIcon,
  UserGroupIcon,
  XMarkIcon,
  CheckIcon,
  ExclamationTriangleIcon,
  CogIcon,
  HeartIcon
} from '@heroicons/react/24/outline';

const KelolaPembelajaran = () => {
  const [materials, setMaterials] = useState([]);
  const [filteredMaterials, setFilteredMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPageSettingsModal, setShowPageSettingsModal] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add', 'edit', 'delete', 'view'
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('semua');
  const [filterLevel, setFilterLevel] = useState('semua');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);

  // Hero Section Settings State
  const [heroSettings, setHeroSettings] = useState({
    title: 'Pembelajaran Interaktif',
    description: 'Jelajahi berbagai materi pembelajaran yang menyenangkan dan interaktif untuk anak-anak TK Darussalam',
    itemsPerPage: 6,
    gridLayout: 3,
    metaTitle: 'Pembelajaran TK Darussalam - Materi Interaktif untuk Anak',
    metaDescription: 'Temukan berbagai materi pembelajaran interaktif untuk anak TK. Video edukatif, aktivitas menyenangkan, dan materi berkualitas untuk perkembangan optimal anak.'
  });

  const [formData, setFormData] = useState({
    title: '',
    category: 'matematika',
    description: '',
    fullDescription: '',
    duration: '',
    level: 'Pemula',
    thumbnail: '📚',
    type: 'video',
    videoId: '',
    objectives: [''],
    materials: [''],
    ageGroup: '',
    instructor: '',
    tags: ['']
  });

  const categories = [
    { id: 'semua', name: 'Semua Kategori', icon: BookOpenIcon },
    { id: 'matematika', name: 'Matematika', icon: AcademicCapIcon },
    { id: 'bahasa', name: 'Bahasa', icon: DocumentTextIcon },
    { id: 'sains', name: 'Sains', icon: StarIcon },
    { id: 'seni', name: 'Seni & Kreativitas', icon: PlayIcon },
  ];

  const levels = ['semua', 'Pemula', 'Menengah', 'Lanjutan', 'Semua Level'];
  const types = ['video', 'interactive', 'activity', 'story'];
  const thumbnailOptions = ['📚', '🔢', '🔤', '🎨', '🖍️', '➕', '📖', '🎥', '🎮', '✏️', '🌟', '🎯'];

  // Data akan diambil dari file data terpusat

  useEffect(() => {
    // Load data dari file data terpusat
    const loadMaterials = async () => {
      try {
        const data = await getAllMaterials();
        setMaterials(data);
        setFilteredMaterials(data);
        setLoading(false);
      } catch (error) {
        console.error('Error loading materials:', error);
        setLoading(false);
      }
    };
    
    loadMaterials();
  }, []);

  useEffect(() => {
    let filtered = materials;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(material =>
        material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        material.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        material.instructor.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (filterCategory !== 'semua') {
      filtered = filtered.filter(material => material.category === filterCategory);
    }

    // Filter by level
    if (filterLevel !== 'semua') {
      filtered = filtered.filter(material => material.level === filterLevel);
    }

    setFilteredMaterials(filtered);
    setCurrentPage(1);
  }, [materials, searchTerm, filterCategory, filterLevel]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleArrayInputChange = (field, index, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayItem = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeArrayItem = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const handleAdd = () => {
    setModalType('add');
    setSelectedMaterial(null);
    setFormData({
      title: '',
      category: 'matematika',
      description: '',
      fullDescription: '',
      duration: '',
      level: 'Pemula',
      thumbnail: '📚',
      type: 'video',
      videoId: '',
      objectives: [''],
      materials: [''],
      ageGroup: '',
      instructor: '',
      tags: ['']
    });
    setShowModal(true);
  };

  const handleEdit = (material) => {
    setModalType('edit');
    setSelectedMaterial(material);
    setFormData({
      title: material.title,
      category: material.category,
      description: material.description,
      fullDescription: material.fullDescription,
      duration: material.duration,
      level: material.level,
      thumbnail: material.thumbnail,
      type: material.type,
      videoId: material.videoId,
      objectives: material.objectives,
      materials: material.materials,
      ageGroup: material.ageGroup,
      instructor: material.instructor,
      tags: material.tags
    });
    setShowModal(true);
  };

  // Hero Settings Functions
  const handleHeroSettingsChange = (e) => {
    const { name, value } = e.target;
    setHeroSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePageSettingsSubmit = (e) => {
    e.preventDefault();
    // Here you would typically save to database or API
    console.log('Hero settings saved:', heroSettings);
    setShowPageSettingsModal(false);
    // You could add a success notification here
  };

  const handleView = (material) => {
    setModalType('view');
    setSelectedMaterial(material);
    setShowModal(true);
  };

  const handleDelete = (material) => {
    setModalType('delete');
    setSelectedMaterial(material);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (modalType === 'add') {
        const newMaterial = {
          ...formData,
          id: Date.now(),
          students: 0,
          rating: 0,
          views: 0,
          likes: 0,
          createdAt: new Date().toISOString().split('T')[0],
          status: 'active'
        };
        await addMaterial(newMaterial);
        setMaterials(prev => [newMaterial, ...prev]);
      } else if (modalType === 'edit') {
        const updatedMaterial = { ...selectedMaterial, ...formData };
        await updateMaterial(selectedMaterial.id, updatedMaterial);
        setMaterials(prev => prev.map(material => 
          material.id === selectedMaterial.id 
            ? updatedMaterial
            : material
        ));
      }
      
      setShowModal(false);
    } catch (error) {
      console.error('Error saving material:', error);
      // You could add error notification here
    }
  };

  const confirmDelete = async () => {
    try {
      await deleteMaterial(selectedMaterial.id);
      setMaterials(prev => prev.filter(material => material.id !== selectedMaterial.id));
      setShowModal(false);
    } catch (error) {
      console.error('Error deleting material:', error);
      // You could add error notification here
    }
  };

  const getTypeIcon = (type) => {
    switch(type) {
      case 'video': return '🎥';
      case 'interactive': return '🎮';
      case 'activity': return '✏️';
      case 'story': return '📖';
      default: return '📝';
    }
  };

  const getLevelColor = (level) => {
    switch(level) {
      case 'Pemula': return 'bg-green-100 text-green-800';
      case 'Menengah': return 'bg-yellow-100 text-yellow-800';
      case 'Lanjutan': return 'bg-red-100 text-red-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredMaterials.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredMaterials.length / itemsPerPage);

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-gray-200 h-64 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Kelola Pembelajaran</h1>
          <p className="text-gray-600">Manajemen materi pembelajaran TK Darussalam</p>
        </div>
        <div className="flex space-x-3 mt-4 sm:mt-0">
          <button
            onClick={() => setShowPageSettingsModal(true)}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2"
          >
            <CogIcon className="w-5 h-5" />
            <span>Pengaturan Halaman</span>
          </button>
          <button
            onClick={handleAdd}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <PlusIcon className="w-5 h-5" />
            <span>Tambah Materi</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Cari materi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>

          {/* Level Filter */}
          <div>
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
            >
              {levels.map(level => (
                <option key={level} value={level}>
                  {level === 'semua' ? 'Semua Level' : level}
                </option>
              ))}
            </select>
          </div>

          {/* Results Count */}
          <div className="flex items-center text-sm text-gray-600">
            <FunnelIcon className="w-4 h-4 mr-2" />
            {filteredMaterials.length} materi ditemukan
          </div>
        </div>
      </div>

      {/* Materials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {currentItems.map((material) => (
          <div key={material.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
            {/* Thumbnail */}
            <div className="relative h-32 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
              <div className="text-4xl">{material.thumbnail}</div>
              <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm rounded-full p-1">
                <span className="text-lg">{getTypeIcon(material.type)}</span>
              </div>
              <div className="absolute bottom-2 left-2">
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getLevelColor(material.level)}`}>
                  {material.level}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{material.title}</h3>
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{material.description}</p>
              
              {/* Stats */}
              <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                <div className="flex items-center space-x-1">
                  <ClockIcon className="w-3 h-3" />
                  <span>{material.duration}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <EyeIcon className="w-3 h-3" />
                  <span>{material.views || 0}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <HeartIcon className="w-3 h-3 text-red-400" />
                  <span>{material.likes || 0}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex space-x-2">
                <button
                  onClick={() => handleView(material)}
                  className="flex-1 bg-gray-100 text-gray-700 px-3 py-2 rounded text-sm hover:bg-gray-200 transition-colors flex items-center justify-center space-x-1"
                >
                  <EyeIcon className="w-4 h-4" />
                  <span>Lihat</span>
                </button>
                <button
                  onClick={() => handleEdit(material)}
                  className="flex-1 bg-blue-100 text-blue-700 px-3 py-2 rounded text-sm hover:bg-blue-200 transition-colors flex items-center justify-center space-x-1"
                >
                  <PencilIcon className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(material)}
                  className="bg-red-100 text-red-700 px-3 py-2 rounded text-sm hover:bg-red-200 transition-colors flex items-center justify-center"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredMaterials.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📚</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Tidak ada materi ditemukan</h3>
          <p className="text-gray-600 mb-6">Coba ubah filter pencarian atau tambah materi baru</p>
          <button
            onClick={handleAdd}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Tambah Materi Pertama
          </button>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Sebelumnya
          </button>
          
          {[...Array(totalPages)].map((_, index) => (
            <button
              key={index + 1}
              onClick={() => setCurrentPage(index + 1)}
              className={`px-3 py-2 border rounded-lg ${
                currentPage === index + 1
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-gray-300 hover:bg-gray-50'
              }`}
            >
              {index + 1}
            </button>
          ))}
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Selanjutnya
          </button>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {modalType === 'add' && 'Tambah Materi Pembelajaran'}
                {modalType === 'edit' && 'Edit Materi Pembelajaran'}
                {modalType === 'view' && 'Detail Materi Pembelajaran'}
                {modalType === 'delete' && 'Hapus Materi Pembelajaran'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-black hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              {modalType === 'delete' ? (
                <div className="text-center">
                  <ExclamationTriangleIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Hapus Materi "{selectedMaterial?.title}"?
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Tindakan ini tidak dapat dibatalkan. Materi akan dihapus secara permanen.
                  </p>
                  <div className="flex justify-center space-x-4">
                    <button
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                      Batal
                    </button>
                    <button
                      onClick={confirmDelete}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ) : modalType === 'view' ? (
                <div className="space-y-6">
                  {/* View Content */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Informasi Dasar</h4>
                      <div className="space-y-2 text-sm">
                        <div><span className="font-medium">Judul:</span> {selectedMaterial?.title}</div>
                        <div><span className="font-medium">Kategori:</span> {selectedMaterial?.category}</div>
                        <div><span className="font-medium">Level:</span> {selectedMaterial?.level}</div>
                        <div><span className="font-medium">Durasi:</span> {selectedMaterial?.duration}</div>
                        <div><span className="font-medium">Usia:</span> {selectedMaterial?.ageGroup}</div>
                        <div><span className="font-medium">Pengajar:</span> {selectedMaterial?.instructor}</div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Statistik</h4>
                      <div className="space-y-2 text-sm">
                        <div><span className="font-medium">Views:</span> {selectedMaterial?.views || 0}</div>
                        <div><span className="font-medium">Likes:</span> {selectedMaterial?.likes || 0}</div>
                        <div><span className="font-medium">Tipe:</span> {selectedMaterial?.type}</div>
                        <div><span className="font-medium">Video ID:</span> {selectedMaterial?.videoId}</div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Deskripsi</h4>
                    <p className="text-sm text-gray-600">{selectedMaterial?.fullDescription}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Tujuan Pembelajaran</h4>
                    <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                      {selectedMaterial?.objectives?.map((obj, index) => (
                        <li key={index}>{obj}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Materi yang Disediakan</h4>
                    <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                      {selectedMaterial?.materials?.map((material, index) => (
                        <li key={index}>{material}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedMaterial?.tags?.map((tag, index) => (
                        <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  {/* View Modal Actions */}
                  <div className="flex justify-end pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Form Content */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Basic Info */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Judul Materi</label>
                        <input
                          type="text"
                          name="title"
                          value={formData.title}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                          placeholder="Masukkan judul materi"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Kategori</label>
                        <select
                          name="category"
                          value={formData.category}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        >
                          {categories.slice(1).map(category => (
                            <option key={category.id} value={category.id}>{category.name}</option>
                          ))}
                        </select>
                      </div>
                      

                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Durasi</label>
                        <input
                          type="text"
                          name="duration"
                          value={formData.duration}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                          placeholder="Contoh: 15 menit"
                        />
                      </div>
                      

                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Pengajar</label>
                        <input
                          type="text"
                          name="instructor"
                          value={formData.instructor}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                          placeholder="Nama pengajar"
                        />
                      </div>
                    </div>
                    
                    {/* Media & Content */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Thumbnail</label>
                        <div className="grid grid-cols-6 gap-2">
                          {thumbnailOptions.map(emoji => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, thumbnail: emoji }))}
                              className={`p-2 text-2xl border rounded-lg hover:bg-gray-50 ${
                                formData.thumbnail === emoji ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                              }`}
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      </div>
                      

                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">YouTube Video ID</label>
                        <input
                          type="text"
                          name="videoId"
                          value={formData.videoId}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                          placeholder="Contoh: dQw4w9WgXcQ"
                        />
                      </div>
                      

                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Deskripsi Lengkap</label>
                        <textarea
                          name="fullDescription"
                          value={formData.fullDescription}
                          onChange={handleInputChange}
                          required
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                          placeholder="Deskripsi lengkap materi pembelajaran"
                        ></textarea>
                      </div>
                    </div>
                  </div>
                  
                  {/* Dynamic Arrays */}
                  <div className="space-y-6">
                    {/* Objectives */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Tujuan Pembelajaran</label>
                      {formData.objectives.map((objective, index) => (
                        <div key={index} className="flex space-x-2 mb-2">
                          <input
                            type="text"
                            value={objective}
                            onChange={(e) => handleArrayInputChange('objectives', index, e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                            placeholder="Tujuan pembelajaran"
                          />
                          {formData.objectives.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeArrayItem('objectives', index)}
                              className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                            >
                              <XMarkIcon className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addArrayItem('objectives')}
                        className="text-blue-600 hover:text-blue-700 text-sm flex items-center space-x-1"
                      >
                        <PlusIcon className="w-4 h-4" />
                        <span>Tambah Tujuan</span>
                      </button>
                    </div>
                    

                    

                  </div>
                  
                  {/* Form Actions */}
                  <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                    >
                      <CheckIcon className="w-5 h-5" />
                      <span>{modalType === 'add' ? 'Tambah' : 'Simpan'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Page Settings Modal */}
      {showPageSettingsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900">Pengaturan Halaman Pembelajaran</h3>
                <button
                  onClick={() => setShowPageSettingsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handlePageSettingsSubmit} className="space-y-6">
                {/* Hero Section Settings */}
                <div className="border-b border-gray-200 pb-6">
                  <h4 className="text-lg font-medium text-gray-900 mb-4">Hero Section</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Judul Halaman</label>
                      <input
                        type="text"
                        name="title"
                        value={heroSettings.title}
                        onChange={handleHeroSettingsChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        placeholder="Judul halaman pembelajaran"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Deskripsi Halaman</label>
                      <textarea
                        rows={3}
                        name="description"
                        value={heroSettings.description}
                        onChange={handleHeroSettingsChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        placeholder="Deskripsi halaman pembelajaran"
                      ></textarea>
                    </div>
                  </div>
                </div>

                {/* Display Settings */}
                <div className="border-b border-gray-200 pb-6">
                  <h4 className="text-lg font-medium text-gray-900 mb-4">Pengaturan Tampilan</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Jumlah Materi per Halaman</label>
                      <select 
                        name="itemsPerPage"
                        value={heroSettings.itemsPerPage}
                        onChange={handleHeroSettingsChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      >
                        <option value="6">6 materi</option>
                        <option value="9">9 materi</option>
                        <option value="12">12 materi</option>
                        <option value="15">15 materi</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Layout Grid</label>
                      <select 
                        name="gridLayout"
                        value={heroSettings.gridLayout}
                        onChange={handleHeroSettingsChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      >
                        <option value="3">3 kolom (Desktop)</option>
                        <option value="2">2 kolom (Desktop)</option>
                        <option value="4">4 kolom (Desktop)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* SEO Settings */}
                <div className="pb-6">
                  <h4 className="text-lg font-medium text-gray-900 mb-4">SEO & Meta</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Meta Title</label>
                      <input
                        type="text"
                        name="metaTitle"
                        value={heroSettings.metaTitle}
                        onChange={handleHeroSettingsChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        placeholder="Meta title untuk SEO"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Meta Description</label>
                      <textarea
                        rows={2}
                        name="metaDescription"
                        value={heroSettings.metaDescription}
                        onChange={handleHeroSettingsChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        placeholder="Meta description untuk SEO"
                      ></textarea>
                    </div>
                  </div>
                </div>

                {/* Modal Actions */}
                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowPageSettingsModal(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                  >
                    <CheckIcon className="w-5 h-5" />
                    <span>Simpan Pengaturan</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KelolaPembelajaran;