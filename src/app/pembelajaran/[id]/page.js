'use client';
import { useState, useEffect, memo, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getMaterialById, incrementViews, incrementLikes, decrementLikes } from '../../../data/pembelajaran';
import {
  PlayIcon,
  ClockIcon,
  UserGroupIcon,
  StarIcon,
  BookOpenIcon,
  ArrowLeftIcon,
  ShareIcon,
  HeartIcon,
  CheckCircleIcon,
  DocumentTextIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import dynamic from 'next/dynamic';

// Dynamic imports untuk optimasi performa
const VideoPlayer = dynamic(() => import('../../../components/VideoPlayer'), {
  loading: () => <div className="animate-pulse bg-gray-200 w-full h-64 rounded-lg flex items-center justify-center"><PlayIcon className="w-12 h-12 text-gray-400" /></div>
});

const DetailPembelajaranPage = memo(() => {
  const params = useParams();
  const router = useRouter();
  const [material, setMaterial] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [progress, setProgress] = useState(0);
  const [likeCount, setLikeCount] = useState(0);
  const [canLike, setCanLike] = useState(true);

  // Fungsi untuk mengecek apakah user bisa like (batasan 5 jam)
  const checkCanLike = useCallback(() => {
    const lastLikeTime = localStorage.getItem(`lastLike_pembelajaran_${params.id}`);
    if (!lastLikeTime) return true;
    
    const fiveHoursInMs = 5 * 60 * 60 * 1000; // 5 jam dalam milidetik
    const timeDiff = Date.now() - parseInt(lastLikeTime);
    return timeDiff >= fiveHoursInMs;
  }, [params.id]);

  // Memoized functions untuk optimasi performa

  const handleVideoToggle = useCallback(() => {
    setShowVideo(!showVideo);
  }, [showVideo]);

  const getCategoryIcon = useCallback((category) => {
    const icons = {
      'matematika': AcademicCapIcon,
      'bahasa': DocumentTextIcon,
      'seni': StarIcon
    };
    return icons[category] || BookOpenIcon;
  }, []);

  // Data akan diambil dari file data terpusat

  useEffect(() => {
    const fetchMaterial = async () => {
      try {
        setIsLoading(true);
        const foundMaterial = getMaterialById(params.id);
        if (foundMaterial) {
          setMaterial(foundMaterial);
          setLikeCount(foundMaterial.likes || 0);
          
          // Increment views when material is loaded
          incrementViews(params.id);
          
          // Cek status like dari localStorage
          const isLikedStored = localStorage.getItem(`liked_pembelajaran_${params.id}`) === 'true';
          setIsLiked(isLikedStored);
          
          // Cek apakah user bisa like lagi
          setCanLike(checkCanLike());
        } else {
          router.push('/pembelajaran');
        }
      } catch (error) {
        console.error('Error fetching material:', error);
        router.push('/pembelajaran');
      } finally {
        setIsLoading(false);
      }
    };

    if (params.id) {
      fetchMaterial();
    }
  }, [params.id, router, checkCanLike]);

  const getTypeIcon = useCallback((type) => {
    switch(type) {
      case 'video': return '🎥';
      case 'interactive': return '🎮';
      case 'activity': return '✏️';
      case 'story': return '📖';
      default: return '📝';
    }
  }, []);



  // Fungsi untuk handle like
  const handleLikeToggle = useCallback(() => {
    if (!canLike) {
      alert('Anda sudah memberikan like. Silakan coba lagi dalam 5 jam.');
      return;
    }

    const newLikedState = !isLiked;
    setIsLiked(newLikedState);
    
    if (newLikedState) {
      // Tambah like
      const updatedMaterial = incrementLikes(params.id);
      if (updatedMaterial) {
        setLikeCount(updatedMaterial.likes);
      }
      localStorage.setItem(`lastLike_pembelajaran_${params.id}`, Date.now().toString());
      localStorage.setItem(`liked_pembelajaran_${params.id}`, 'true');
      setCanLike(false);
    } else {
      // Kurangi like (jika user unlike)
      const updatedMaterial = decrementLikes(params.id);
      if (updatedMaterial) {
        setLikeCount(updatedMaterial.likes);
      }
      localStorage.removeItem(`liked_pembelajaran_${params.id}`);
    }
  }, [isLiked, canLike, params.id]);

  const handleShare = useCallback((event) => {
    const shareData = {
      title: material?.title,
      text: material?.description,
      url: window.location.href,
    };

    // Tampilkan modal berbagi ke media sosial
    const shareToSocialMedia = () => {
      const currentUrl = encodeURIComponent(window.location.href);
      const title = encodeURIComponent(material?.title || '');
      const description = encodeURIComponent(material?.description || '');
      
      const socialLinks = {
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${currentUrl}`,
        twitter: `https://twitter.com/intent/tweet?url=${currentUrl}&text=${title}`,
        whatsapp: `https://wa.me/?text=${title}%20${currentUrl}`,
        telegram: `https://t.me/share/url?url=${currentUrl}&text=${title}`
      };

      // Fungsi untuk menyalin link dengan fallback
      const copyToClipboard = async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(window.location.href);
            alert('Link berhasil disalin!');
          } else {
            // Fallback untuk browser lama
            const textArea = document.createElement('textarea');
            textArea.value = window.location.href;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            textArea.style.top = '-999999px';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            document.execCommand('copy');
            textArea.remove();
            alert('Link berhasil disalin!');
          }
        } catch (err) {
          console.error('Gagal menyalin:', err);
          alert('Gagal menyalin link. Silakan salin manual: ' + window.location.href);
        }
      };

      // Dapatkan posisi tombol yang ditekan
      const buttonRect = event.target.getBoundingClientRect();
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
      
      // Hitung posisi modal
      const modalTop = buttonRect.bottom + scrollTop + 8; // 8px gap
      const modalLeft = buttonRect.left + scrollLeft;
      
      // Buat modal yang muncul di atas tombol
      const modal = document.createElement('div');
      modal.className = 'fixed z-50 animate-fade-in';
      modal.style.top = `${modalTop}px`;
      modal.style.left = `${modalLeft}px`;
      modal.innerHTML = `
        <div class="bg-white rounded-xl shadow-2xl border border-gray-200 p-4 w-80 max-w-sm">
          <div class="flex justify-between items-center mb-3">
            <h3 class="text-sm font-semibold text-gray-800">Bagikan</h3>
            <button onclick="this.closest('.fixed').remove()" class="text-gray-400 hover:text-gray-600 p-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
          <div class="grid grid-cols-4 gap-2 mb-3">
            <button onclick="window.open('${socialLinks.facebook}', '_blank')" class="flex flex-col items-center p-2 rounded-lg hover:bg-blue-50 transition-colors" title="Facebook">
              <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm mb-1">f</div>
              <span class="text-xs text-gray-600">Facebook</span>
            </button>
            <button onclick="window.open('${socialLinks.twitter}', '_blank')" class="flex flex-col items-center p-2 rounded-lg hover:bg-sky-50 transition-colors" title="Twitter">
              <div class="w-8 h-8 bg-sky-500 rounded-full flex items-center justify-center text-white text-sm mb-1">𝕏</div>
              <span class="text-xs text-gray-600">Twitter</span>
            </button>
            <button onclick="window.open('${socialLinks.whatsapp}', '_blank')" class="flex flex-col items-center p-2 rounded-lg hover:bg-green-50 transition-colors" title="WhatsApp">
              <div class="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-sm mb-1">💬</div>
              <span class="text-xs text-gray-600">WhatsApp</span>
            </button>
            <button onclick="window.open('${socialLinks.telegram}', '_blank')" class="flex flex-col items-center p-2 rounded-lg hover:bg-blue-50 transition-colors" title="Telegram">
              <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm mb-1">✈️</div>
              <span class="text-xs text-gray-600">Telegram</span>
            </button>
          </div>
          <button id="copyLinkBtn" class="w-full p-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium">
            📋 Salin Link
          </button>
        </div>
      `;
      
      // Tambahkan CSS untuk animasi
      if (!document.querySelector('#share-modal-styles')) {
        const style = document.createElement('style');
        style.id = 'share-modal-styles';
        style.textContent = `
          .animate-fade-in {
            animation: fadeIn 0.2s ease-out;
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `;
        document.head.appendChild(style);
      }
      
      document.body.appendChild(modal);
      
      // Event listener untuk tombol salin
      modal.querySelector('#copyLinkBtn').addEventListener('click', copyToClipboard);
      
      // Tutup modal ketika klik di luar
      const closeModal = (e) => {
        if (!modal.contains(e.target)) {
          modal.remove();
          document.removeEventListener('click', closeModal);
        }
      };
      
      // Delay sedikit untuk mencegah event bubbling
      setTimeout(() => {
        document.addEventListener('click', closeModal);
      }, 100);
      
      // Auto close setelah 10 detik
      setTimeout(() => {
        if (modal.parentNode) {
          modal.remove();
          document.removeEventListener('click', closeModal);
        }
      }, 10000);
    };

    // Coba gunakan Web Share API dulu, jika tidak tersedia gunakan modal
    if (navigator.share && /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
      navigator.share(shareData).catch(() => shareToSocialMedia());
    } else {
      shareToSocialMedia();
    }
  }, [material]);

  const handleStartLearning = useCallback(() => {
    setShowVideo(true);
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 1000);
  }, []);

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

  if (!material) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Materi tidak ditemukan</h1>
            <button
              onClick={() => router.push('/pembelajaran')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Kembali ke Pembelajaran
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <button
          onClick={() => router.back()}
          className="flex items-center text-blue-600 hover:text-blue-800 mb-6 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Kembali
        </button>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">

          <div className="p-8">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-2">
                {/* Video YouTube Embed */}
                <div className="mb-8">
                  <div className="aspect-video rounded-lg overflow-hidden shadow-lg">
                    <iframe
                      src={material.youtubeUrl}
                      title={material.title}
                      className="w-full h-full"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                </div>

                <div className="mb-8">
                  <h1 className="text-3xl font-bold text-gray-800 mb-2">{material.title}</h1>
                  {material.fullDescription}
                </div>

                <div className="mb-8">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Tujuan Pembelajaran</h3>
                  <ul className="space-y-2">
                    {material.objectives?.map((objective, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircleIcon className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-600">{objective}</span>
                      </li>
                    ))}
                  </ul>
                </div>


              </div>

              <div>
                <div className="bg-gray-50 rounded-xl p-6 mb-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Detail Materi</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Durasi</span>
                      <div className="flex items-center text-gray-800">
                        <ClockIcon className="w-4 h-4 mr-1" />
                        {material.duration}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Penonton</span>
                      <div className="flex items-center text-gray-800">
                        <UserGroupIcon className="w-4 h-4 mr-1" />
                        {material.students}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Disukai</span>
                      <div className="flex items-center">
                        <HeartSolidIcon className="w-4 h-4 text-red-400 mr-1" />
                        <span className="text-gray-800">{likeCount}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={handleLikeToggle}
                    className={`w-full py-3 px-6 rounded-lg transition-colors flex items-center justify-center ${
                      isLiked 
                        ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {isLiked ? (
                      <HeartSolidIcon className="w-5 h-5 mr-2" />
                    ) : (
                      <HeartIcon className="w-5 h-5 mr-2" />
                    )}
                    {isLiked ? 'Disukai' : 'Suka'}
                  </button>
                  
                  <button
                    onClick={handleShare}
                    className="w-full bg-gray-100 text-gray-600 py-3 px-6 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center"
                  >
                    <ShareIcon className="w-5 h-5 mr-2" />
                    Bagikan
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

DetailPembelajaranPage.displayName = 'DetailPembelajaranPage';

export default DetailPembelajaranPage;