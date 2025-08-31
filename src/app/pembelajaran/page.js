'use client';
import { useState, useEffect, memo, useMemo, useCallback } from 'react';
import { getAllMaterials, incrementViews } from '../../data/pembelajaran';
import {
  BookOpenIcon,
  PlayIcon,
  DocumentTextIcon,
  AcademicCapIcon,
  StarIcon,
  ClockIcon,
  UserGroupIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import LazySection from '../../components/LazySection';
import dynamic from 'next/dynamic';

// Dynamic imports untuk optimasi bundle size
const VideoPlayer = dynamic(() => import('../../components/VideoPlayer'), {
  loading: () => <div className="flex items-center justify-center aspect-video bg-gray-100 rounded-lg"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
});

// Dynamic imports untuk komponen pembelajaran - akan dibuat sesuai kebutuhan

const PembelajaranPage = memo(() => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('semua');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [materials, setMaterials] = useState([]);
  const [activeCategory, setActiveCategory] = useState('semua');

  const handleCategoryChange = useCallback((categoryId) => {
    setActiveCategory(categoryId);
  }, []);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const categories = useMemo(() => [
    { id: 'semua', name: 'Semua', icon: BookOpenIcon },
    { id: 'matematika', name: 'Matematika', icon: AcademicCapIcon },
    { id: 'bahasa', name: 'Bahasa', icon: DocumentTextIcon },
    { id: 'seni', name: 'Seni & Kreativitas', icon: PlayIcon },
  ], []);

  // Load materials from centralized data
  useEffect(() => {
    const loadMaterials = async () => {
      try {
        const data = getAllMaterials();
        setMaterials(data);
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading materials:', error);
        setIsLoading(false);
      }
    };
    
    loadMaterials();
  }, []);

  const filteredMaterials = activeCategory === 'semua' 
    ? materials 
    : materials.filter(material => material.category === activeCategory);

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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Memuat materi pembelajaran...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-fadeInUp">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              🎓 <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Pembelajaran</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Materi pembelajaran interaktif yang dirancang khusus untuk anak-anak TK dengan metode yang menyenangkan dan mudah dipahami
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-500">
              <div className="flex items-center space-x-2">
                <UserGroupIcon className="w-5 h-5" />
                <span>200+ Siswa Aktif</span>
              </div>
              <div className="flex items-center space-x-2">
                <BookOpenIcon className="w-5 h-5" />
                <span>50+ Materi</span>
              </div>
              <div className="flex items-center space-x-2">
                <StarIcon className="w-5 h-5" />
                <span>Rating 4.8/5</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-2xl font-semibold transition-all duration-300 hover-lift ${
                    activeCategory === category.id
                      ? 'bg-gradient-primary text-white shadow-lg'
                      : 'bg-white text-gray-700 hover:bg-gray-50 shadow-md'
                  }`}
                >
                  <IconComponent className="w-5 h-5" />
                  <span>{category.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Learning Materials */}
      <LazySection className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredMaterials.map((material, index) => (
              <div
                key={material.id}
                className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden hover-lift group"
              >
                {/* Thumbnail */}
                <div className="relative h-48 overflow-hidden">
                  {/* YouTube Thumbnail Background */}
                  {material.videoId ? (
                    <div 
                      className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                      style={{
                        backgroundImage: `url(https://img.youtube.com/vi/${material.videoId}/maxresdefault.jpg)`
                      }}
                    >
                      {/* Overlay untuk readability */}
                      <div className="absolute inset-0 bg-black/20"></div>
                    </div>
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                      <div className="text-6xl mb-4">{material.thumbnail}</div>
                    </div>
                  )}
                  
                  {/* Play Button Overlay untuk video */}
                  {material.type === 'video' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="bg-white/90 backdrop-blur-sm rounded-full p-4 shadow-lg hover:bg-white transition-colors">
                        <PlayIcon className="w-8 h-8 text-red-600" />
                      </div>
                    </div>
                  )}
                  
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2">
                    <span className="text-2xl">{getTypeIcon(material.type)}</span>
                  </div>
                  <div className="absolute bottom-4 left-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getLevelColor(material.level)}`}>
                      {material.level}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {material.title}
                  </h3>
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                    {material.description}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <div className="flex items-center space-x-1">
                      <ClockIcon className="w-4 h-4" />
                      <span>{material.duration}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <UserGroupIcon className="w-4 h-4" />
                      <span>{material.students} siswa</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
                      <span>{material.rating}</span>
                    </div>
                  </div>

                  {/* Action Button */}
                  <Link href={`/pembelajaran/${material.id}`}>
                    <button className="w-full bg-gradient-primary text-white py-3 rounded-2xl font-semibold hover:shadow-lg transition-all duration-300 flex items-center justify-center space-x-2 group">
                      <PlayIcon className="w-5 h-5" />
                      <span>Mulai Belajar</span>
                      <ChevronRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {filteredMaterials.length === 0 && (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">📚</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Belum Ada Materi</h3>
              <p className="text-gray-600">Materi untuk kategori ini sedang dalam pengembangan</p>
            </div>
          )}
        </div>
      </LazySection>
    </div>
  );
});

PembelajaranPage.displayName = 'PembelajaranPage';

export default PembelajaranPage;