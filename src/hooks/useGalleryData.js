'use client';
import { useState, useEffect, useCallback, useRef } from 'react';

// Cache untuk menyimpan data galeri
const galleryCache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 menit

// Static fallback data
const staticGalleryItems = [
  {
    id: 1,
    title: 'Kegiatan Belajar di Kelas',
    category: 'kegiatan',
    type: 'image',
    thumbnail: '/images/gallery/classroom-learning.svg',
    description: 'Suasana pembelajaran yang menyenangkan di ruang kelas'
  },
  {
    id: 2,
    title: 'Bermain di Playground',
    category: 'kegiatan',
    type: 'image',
    thumbnail: '/images/gallery/children-playing-playground.svg',
    description: 'Anak-anak bermain dengan gembira di area playground'
  },
  {
    id: 3,
    title: 'Kelas Seni dan Kreativitas',
    category: 'kegiatan',
    type: 'image',
    thumbnail: '/images/gallery/art-class.svg',
    description: 'Mengembangkan kreativitas melalui kegiatan seni dan melukis'
  },
  {
    id: 4,
    title: 'Kelas Musik',
    category: 'kegiatan',
    type: 'image',
    thumbnail: '/images/gallery/music-class.svg',
    description: 'Belajar musik dan mengembangkan bakat bermusik anak'
  },
  {
    id: 5,
    title: 'Ruang Kelas Modern',
    category: 'fasilitas',
    type: 'image',
    thumbnail: '/images/gallery/classroom-learning.svg',
    description: 'Ruang kelas yang nyaman dan dilengkapi fasilitas modern'
  },
  {
    id: 6,
    title: 'Area Bermain Outdoor',
    category: 'fasilitas',
    type: 'image',
    thumbnail: '/images/gallery/children-playing-playground.svg',
    description: 'Area bermain outdoor yang aman dan menyenangkan'
  },
  {
    id: 7,
    title: 'Perpustakaan Mini',
    category: 'fasilitas',
    type: 'image',
    thumbnail: '/images/gallery/library.svg',
    description: 'Perpustakaan mini dengan koleksi buku anak-anak'
  },
  {
    id: 8,
    title: 'Video Pembelajaran Interaktif',
    category: 'pembelajaran',
    type: 'video',
    thumbnail: '/images/galeri/thumb/video-pembelajaran.jpg',
    description: 'Video pembelajaran yang interaktif dan menarik'
  },
  {
    id: 9,
    title: 'Menari Tradisional',
    category: 'acara',
    type: 'image',
    thumbnail: '/images/galeri/thumb/menari-tradisional.jpg',
    description: 'Pertunjukan tari tradisional oleh siswa-siswi TK'
  },
  {
    id: 10,
    title: 'Bermain Indoor',
    category: 'kegiatan',
    type: 'image',
    thumbnail: '/images/galeri/thumb/bermain-indoor.jpg',
    description: 'Aktivitas bermain indoor yang edukatif'
  },
  {
    id: 11,
    title: 'Ruang Makan',
    category: 'fasilitas',
    type: 'image',
    thumbnail: '/images/galeri/thumb/ruang-makan.jpg',
    description: 'Ruang makan yang bersih dan nyaman'
  },
  {
    id: 12,
    title: 'Pembelajaran Interaktif',
    category: 'pembelajaran',
    type: 'image',
    thumbnail: '/images/gallery/interactive-learning.svg',
    description: 'Metode pembelajaran yang interaktif dan menyenangkan'
  }
];

const useGalleryData = (options = {}) => {
  const {
    limit = 50,
    category = null,
    enableCache = true,
    retryAttempts = 3,
    retryDelay = 1000
  } = options;

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const abortControllerRef = useRef(null);
  const timeoutRef = useRef(null);

  const getCacheKey = useCallback(() => {
    return `gallery_${limit}_${category || 'all'}`;
  }, [limit, category]);

  const getCachedData = useCallback(() => {
    if (!enableCache) return null;
    
    const cacheKey = getCacheKey();
    const cached = galleryCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }
    
    return null;
  }, [enableCache, getCacheKey]);

  const setCachedData = useCallback((data) => {
    if (!enableCache) return;
    
    const cacheKey = getCacheKey();
    galleryCache.set(cacheKey, {
      data,
      timestamp: Date.now()
    });
  }, [enableCache, getCacheKey]);

  const transformApiData = useCallback((apiData) => {
    return apiData.map(item => {
      // Parse gambar jika berupa string JSON
      let images;
      try {
        if (typeof item.gambar === 'string') {
          // Coba parse sebagai JSON array
          if (item.gambar.startsWith('[')) {
            images = JSON.parse(item.gambar);
          } else {
            images = [item.gambar];
          }
        } else if (Array.isArray(item.gambar)) {
          images = item.gambar;
        } else {
          images = [item.gambar || '/images/gallery/default.svg'];
        }
      } catch (error) {
        console.error('Error parsing images:', error);
        images = [item.gambar || '/images/gallery/default.svg'];
      }
      
      return {
        id: item.id,
        title: item.judul,
        category: item.kategori,
        type: item.tipe === 'video' ? 'video' : 'image',
        thumbnail: images[0] || '/images/gallery/default.svg',
        description: item.deskripsi || 'Tidak ada deskripsi',
        url_media: item.url_media || images[0],
        images: images,
        imageCount: images.length
      };
    });
  }, []);

  const fetchWithRetry = useCallback(async (url, attempt = 0) => {
    try {
      // Cancel previous request if exists
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      
      const response = await fetch(url, {
        signal: abortControllerRef.current.signal,
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message || 'API returned unsuccessful response');
      }

      return result.data;
    } catch (err) {
      if (err.name === 'AbortError') {
        throw err; // Don't retry aborted requests
      }

      if (attempt < retryAttempts) {
        setRetryCount(attempt + 1);
        
        // Exponential backoff
        const delay = retryDelay * Math.pow(2, attempt);
        
        return new Promise((resolve, reject) => {
          timeoutRef.current = setTimeout(() => {
            fetchWithRetry(url, attempt + 1)
              .then(resolve)
              .catch(reject);
          }, delay);
        });
      }
      
      throw err;
    }
  }, [retryAttempts, retryDelay]);

  const fetchGalleryData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setRetryCount(0);

      // Check cache first
      const cachedData = getCachedData();
      if (cachedData) {
        setData(cachedData);
        setLoading(false);
        return;
      }

      // Build API URL
      const params = new URLSearchParams({ limit: limit.toString() });
      if (category) {
        params.append('kategori', category);
      }
      
      const url = `/api/galeri?${params.toString()}`;
      const apiData = await fetchWithRetry(url);
      
      const transformedData = transformApiData(apiData);
      
      // Cache the data
      setCachedData(transformedData);
      setData(transformedData);
      
    } catch (err) {
      if (err.name === 'AbortError') {
        return; // Don't set error for aborted requests
      }
      
      console.warn('Gallery API failed, using fallback data:', err.message);
      setError(err.message);
      
      // Use static fallback data
      let fallbackData = staticGalleryItems;
      if (category) {
        fallbackData = staticGalleryItems.filter(item => item.category === category);
      }
      
      setData(fallbackData.slice(0, limit));
    } finally {
      setLoading(false);
    }
  }, [limit, category, getCachedData, setCachedData, fetchWithRetry, transformApiData]);

  const refetch = useCallback(() => {
    // Clear cache for this query
    if (enableCache) {
      const cacheKey = getCacheKey();
      galleryCache.delete(cacheKey);
    }
    
    fetchGalleryData();
  }, [enableCache, getCacheKey, fetchGalleryData]);

  const clearCache = useCallback(() => {
    galleryCache.clear();
  }, []);

  useEffect(() => {
    fetchGalleryData();

    // Cleanup function
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [fetchGalleryData]);

  return {
    data,
    loading,
    error,
    retryCount,
    refetch,
    clearCache
  };
};

export default useGalleryData;