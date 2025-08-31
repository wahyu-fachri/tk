'use client';
import { useState, useEffect, memo, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CalendarIcon, UserIcon, ArrowLeftIcon, ShareIcon, PhotoIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';

// Dynamic imports untuk optimasi performa
const LazyImage = dynamic(() => import('../../../components/LazyImage'), {
  loading: () => <div className="animate-pulse bg-gray-200 w-full h-64 rounded-lg"></div>
});

const GaleriDetail = memo(() => {
  const params = useParams();
  const router = useRouter();
  const [gallery, setGallery] = useState(null);
  const [relatedGallery, setRelatedGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Memoized functions untuk optimasi performa
  const getCategoryName = useCallback((category) => {
    const categories = {
      'semua': 'Semua',
      'kegiatan': 'Kegiatan Belajar',
      'pembelajaran': 'Pembelajaran',
      'fasilitas': 'Fasilitas',
      'acara': 'Acara Khusus'
    };
    return categories[category] || 'Umum';
  }, []);

  const formatDate = useCallback((dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }, []);

  const handleImageNavigation = useCallback((direction) => {
    if (!gallery?.images) return;
    const newIndex = direction === 'next' 
      ? (currentImageIndex + 1) % gallery.images.length
      : (currentImageIndex - 1 + gallery.images.length) % gallery.images.length;
    setCurrentImageIndex(newIndex);
  }, [currentImageIndex, gallery?.images]);

  // Fetch gallery data from API
  useEffect(() => {
    const fetchGalleryData = async () => {
      if (!params.id) return;
      
      try {
        setLoading(true);
        // Fetch specific gallery item
        const galleryResponse = await fetch(`/api/galeri/${params.id}`);
        if (galleryResponse.ok) {
          const galleryData = await galleryResponse.json();
          if (galleryData.success) {
            // Parse gambar jika berupa string JSON
            let images;
            try {
              if (typeof galleryData.data.gambar === 'string') {
                // Coba parse sebagai JSON array
                if (galleryData.data.gambar.startsWith('[')) {
                  images = JSON.parse(galleryData.data.gambar);
                } else {
                  images = [galleryData.data.gambar];
                }
              } else if (Array.isArray(galleryData.data.gambar)) {
                images = galleryData.data.gambar;
              } else {
                images = [galleryData.data.gambar || '/images/gallery/default.svg'];
              }
            } catch (error) {
              console.error('Error parsing images:', error);
              images = [galleryData.data.gambar || '/images/gallery/default.svg'];
            }

            const transformedGallery = {
              id: galleryData.data.id,
              title: galleryData.data.judul,
              description: galleryData.data.deskripsi,
              category: galleryData.data.kategori || 'umum',
              author: galleryData.data.penulis || 'Admin',
              date: new Date(galleryData.data.tanggal_dibuat || galleryData.data.tanggal).toLocaleDateString('id-ID'),
              images: images
            };
            setGallery(transformedGallery);
            
            // Fetch related gallery
            const relatedResponse = await fetch(`/api/galeri?limit=6&exclude=${params.id}`);
            if (relatedResponse.ok) {
              const relatedData = await relatedResponse.json();
              if (relatedData.success) {
                const transformedRelated = relatedData.data.map(item => {
                  // Parse gambar untuk related gallery
                  let image;
                  try {
                    if (typeof item.gambar === 'string' && item.gambar.startsWith('[')) {
                      const parsedImages = JSON.parse(item.gambar);
                      image = Array.isArray(parsedImages) ? parsedImages[0] : item.gambar;
                    } else {
                      image = item.gambar || '/images/gallery/default.svg';
                    }
                  } catch (error) {
                    image = item.gambar || '/images/gallery/default.svg';
                  }

                  return {
                    id: item.id,
                    title: item.judul,
                    description: item.deskripsi ? item.deskripsi.substring(0, 100) + '...' : 'Tidak ada deskripsi',
                    category: item.kategori || 'umum',
                    author: item.penulis || 'Admin',
                    date: new Date(item.tanggal_dibuat || item.tanggal).toLocaleDateString('id-ID'),
                    image: image
                  };
                });
                setRelatedGallery(transformedRelated);
              }
            }
          } else {
            setError('Galeri tidak ditemukan');
          }
        } else {
          setError('Galeri tidak ditemukan');
        }
      } catch (error) {
        setError('Terjadi kesalahan saat memuat galeri');
      } finally {
        setLoading(false);
      }
    };

    fetchGalleryData();
  }, [params.id]);

  const handleShare = (event) => {
    const shareData = {
      title: gallery?.title,
      text: gallery?.description,
      url: window.location.href,
    };

    // Tampilkan modal berbagi ke media sosial
    const shareToSocialMedia = () => {
      const currentUrl = encodeURIComponent(window.location.href);
      const title = encodeURIComponent(gallery?.title || '');
      const description = encodeURIComponent(gallery?.description || '');
      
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
            <button onclick="window.open('${socialLinks.twitter}', '_blank')" class="flex flex-col items-center p-2 rounded-lg hover:bg-blue-50 transition-colors" title="Twitter">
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
  };

  const nextImage = () => {
    if (gallery && gallery.images) {
      setCurrentImageIndex((prev) => (prev + 1) % gallery.images.length);
    }
  };

  const prevImage = () => {
    if (gallery && gallery.images) {
      setCurrentImageIndex((prev) => (prev - 1 + gallery.images.length) % gallery.images.length);
    }
  };

  const goToImage = (index) => {
    setCurrentImageIndex(index);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-4"></div>
            <div className="h-64 bg-gray-300 rounded mb-6"></div>
            <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
            <div className="h-6 bg-gray-300 rounded w-1/2 mb-4"></div>
            <div className="h-32 bg-gray-300 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <PhotoIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Galeri Tidak Ditemukan</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Link
            href="/galeri"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Kembali ke Galeri
          </Link>
        </div>
      </div>
    );
  }

  if (!gallery) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Navigation */}
      <div className="container mx-auto px-4 py-6">
        <Link
          href="/galeri"
          className="inline-flex items-center text-blue-600 hover:text-blue-800 transition-colors mb-6"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Kembali ke Galeri
        </Link>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 pb-12">
        <div className="max-w-4xl mx-auto">
          {/* Gallery Content - Combined Image and Description */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
            <div className="relative h-96 md:h-[500px]">
              <Image
                src={gallery.images[currentImageIndex]}
                alt={`${gallery.title} - ${currentImageIndex + 1}`}
                fill
                className="object-cover cursor-pointer"
                onClick={() => setSelectedImage(gallery.images[currentImageIndex])}
              />
              
              {/* Navigation Arrows - Only show if multiple images */}
              {gallery.images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-200"
                  >
                    <ChevronLeftIcon className="h-6 w-6" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-200"
                  >
                    <ChevronRightIcon className="h-6 w-6" />
                  </button>
                </>
              )}
              
              {/* Image Counter */}
              {gallery.images.length > 1 && (
                <div className="absolute top-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
                  {currentImageIndex + 1} / {gallery.images.length}
                </div>
              )}
            </div>
            
            {/* Thumbnail Navigation - Only show if multiple images */}
            {gallery.images.length > 1 && (
              <div className="flex gap-2 p-4 overflow-x-auto border-b">
                {gallery.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => goToImage(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                      index === currentImageIndex
                        ? 'border-blue-500 ring-2 ring-blue-200'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      width={80}
                      height={80}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Gallery Info - Now directly connected to image */}
            <div className="p-8">
              <div className="mb-6">
                <span className="inline-block px-3 py-1 bg-blue-600 text-white text-sm rounded-full mb-3">
                  {getCategoryName(gallery.category)}
                </span>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                  {gallery.title}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-6 mb-6 text-gray-600">
                <div className="flex items-center">
                  <CalendarIcon className="h-5 w-5 mr-2" />
                  <span>{gallery.date}</span>
                </div>
                <div className="flex items-center">
                  <UserIcon className="h-5 w-5 mr-2" />
                  <span>{gallery.author}</span>
                </div>
                <button
                  onClick={handleShare}
                  className="flex items-center text-blue-600 hover:text-blue-800 transition-colors"
                >
                  <ShareIcon className="h-5 w-5 mr-2" />
                  Bagikan
                </button>
              </div>

              <div className="prose prose-lg max-w-none">
                <p className="text-gray-700 leading-relaxed">
                  {gallery.description}
                </p>
              </div>
            </div>
          </div>

          {/* Related Gallery */}
          {relatedGallery.length > 0 && (
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Galeri Terkait</h2>
              <div className="grid grid-cols-4 gap-4">
                {relatedGallery.slice(0, 4).map((item) => (
                  <Link
                    key={item.id}
                    href={`/galeri/${item.id}`}
                    className="group block bg-gray-50 rounded-lg overflow-hidden hover:shadow-lg transition-all duration-300"
                  >
                    <div className="relative h-32">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-3">
                      <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full mb-2">
                        {getCategoryName(item.category)}
                      </span>
                      <h3 className="font-semibold text-gray-900 text-sm mb-1 group-hover:text-blue-600 transition-colors line-clamp-2">
                        {item.title}
                      </h3>
                      <div className="flex items-center text-xs text-gray-500">
                        <CalendarIcon className="h-3 w-3 mr-1" />
                        <span>{item.date}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl max-h-full">
            <Image
              src={selectedImage}
              alt="Gallery Image"
              width={800}
              height={600}
              className="object-contain max-w-full max-h-full"
            />
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

GaleriDetail.displayName = 'GaleriDetail';

export default GaleriDetail;