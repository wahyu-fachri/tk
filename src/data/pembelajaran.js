// Data pembelajaran terpusat
const defaultLearningMaterials = [
  {
    id: 1,
    title: 'Belajar Angka 1-10',
    category: 'matematika',
    description: 'Pengenalan angka dasar untuk anak-anak dengan cara yang menyenangkan.',
    fullDescription: 'Program pembelajaran angka 1-10 ini merupakan fondasi penting dalam perkembangan matematika anak. Dengan metode pembelajaran yang interaktif dan menyenangkan, anak-anak akan belajar mengenal, menulis, dan memahami konsep angka 1 sampai 10.',
    duration: '15 menit',
    level: 'Pemula',
    students: 45,
    rating: 4.8,
    views: 245,
    likes: 128,
    thumbnail: '🔢',
    type: 'video',
    videoId: 'hq6y9TeyqtI',
    youtubeUrl: 'https://www.youtube-nocookie.com/embed/hq6y9TeyqtI?rel=0&modestbranding=1&showinfo=0',
    objectives: [
      'Mengenal angka 1 sampai 10',
      'Mampu menulis angka dengan benar',
      'Memahami konsep urutan angka',
      'Dapat menghitung benda sederhana'
    ],
    materials: [
      'Video pembelajaran interaktif',
      'Lembar kerja angka',
      'Permainan menghitung',
      'Lagu angka'
    ],
    ageGroup: '3-5 tahun',
    instructor: 'Bu Sari',
    tags: ['matematika', 'angka', 'berhitung', 'dasar'],
    createdAt: '2024-01-15',
    status: 'active'
  },
  {
    id: 2,
    title: 'Mengenal Huruf A-Z',
    category: 'bahasa',
    description: 'Pembelajaran huruf alfabet dengan lagu dan permainan interaktif',
    fullDescription: 'Program komprehensif untuk mengenalkan huruf alfabet A-Z kepada anak-anak. Dengan metode pembelajaran yang menyenangkan melalui lagu, permainan, dan aktivitas kreatif.',
    duration: '20 menit',
    level: 'Pemula',
    students: 38,
    rating: 4.9,
    views: 189,
    likes: 95,
    thumbnail: '🔤',
    type: 'interactive',
    videoId: 'dQw4w9WgXcQ',
    youtubeUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1&showinfo=0',
    objectives: [
      'Mengenal 26 huruf alfabet',
      'Memahami bunyi setiap huruf',
      'Mampu menulis huruf kapital dan kecil',
      'Mengenal kata-kata sederhana'
    ],
    materials: [
      'Video lagu alfabet',
      'Kartu huruf interaktif',
      'Permainan tebak huruf',
      'Lembar latihan menulis'
    ],
    ageGroup: '3-5 tahun',
    instructor: 'Bu Ani',
    tags: ['bahasa', 'huruf', 'alfabet', 'membaca'],
    createdAt: '2024-01-12',
    status: 'active'
  },
  {
    id: 3,
    title: 'Warna dan Bentuk',
    category: 'sains',
    description: 'Eksplorasi warna-warna dasar dan bentuk geometri sederhana',
    fullDescription: 'Pembelajaran mengenai warna-warna dasar dan bentuk-bentuk geometri sederhana yang ada di sekitar kita. Anak-anak akan diajak untuk mengeksplorasi dunia warna dan bentuk melalui aktivitas yang menyenangkan.',
    duration: '12 menit',
    level: 'Pemula',
    students: 52,
    rating: 4.7,
    views: 312,
    likes: 156,
    thumbnail: '🎨',
    type: 'activity',
    videoId: 'dQw4w9WgXcQ',
    youtubeUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1&showinfo=0',
    objectives: [
      'Mengenal warna-warna dasar',
      'Memahami bentuk geometri sederhana',
      'Dapat mengklasifikasi objek berdasarkan warna dan bentuk',
      'Mengembangkan kreativitas melalui seni'
    ],
    materials: [
      'Video eksplorasi warna',
      'Alat gambar dan mewarnai',
      'Puzzle bentuk',
      'Permainan sortir warna'
    ],
    ageGroup: '3-6 tahun',
    instructor: 'Bu Rina',
    tags: ['sains', 'warna', 'bentuk', 'kreativitas'],
    createdAt: '2024-01-10',
    status: 'active'
  }
];

// Fungsi untuk memuat data dari localStorage atau menggunakan data default
const loadMaterials = () => {
  if (typeof window !== 'undefined') {
    const savedMaterials = localStorage.getItem('learningMaterials');
    if (savedMaterials) {
      return JSON.parse(savedMaterials);
    }
  }
  return [...defaultLearningMaterials];
};

// Fungsi untuk menyimpan data ke localStorage
const saveMaterials = (materials) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('learningMaterials', JSON.stringify(materials));
  }
};

// Inisialisasi data pembelajaran
let learningMaterials = loadMaterials();

// Fungsi untuk mendapatkan semua materi
export const getAllMaterials = () => {
  learningMaterials = loadMaterials(); // Selalu ambil data terbaru dari localStorage
  return learningMaterials;
};

// Fungsi untuk mendapatkan materi berdasarkan ID
export const getMaterialById = (id) => {
  learningMaterials = loadMaterials(); // Ambil data terbaru
  return learningMaterials.find(material => material.id === parseInt(id));
};

// Fungsi untuk menambah materi baru
export const addMaterial = (newMaterial) => {
  learningMaterials = loadMaterials(); // Ambil data terbaru
  const id = Math.max(...learningMaterials.map(m => m.id)) + 1;
  const material = {
    ...newMaterial,
    id,
    createdAt: new Date().toISOString().split('T')[0],
    status: 'active',
    views: 0,
    likes: 0
  };
  learningMaterials.push(material);
  saveMaterials(learningMaterials); // Simpan ke localStorage
  return material;
};

// Fungsi untuk mengupdate materi
export const updateMaterial = (id, updatedData) => {
  learningMaterials = loadMaterials(); // Ambil data terbaru
  const index = learningMaterials.findIndex(material => material.id === parseInt(id));
  if (index !== -1) {
    learningMaterials[index] = { ...learningMaterials[index], ...updatedData };
    saveMaterials(learningMaterials); // Simpan ke localStorage
    return learningMaterials[index];
  }
  return null;
};

// Fungsi untuk menghapus materi
export const deleteMaterial = (id) => {
  learningMaterials = loadMaterials(); // Ambil data terbaru
  const index = learningMaterials.findIndex(material => material.id === parseInt(id));
  if (index !== -1) {
    const deletedMaterial = learningMaterials.splice(index, 1)[0];
    saveMaterials(learningMaterials); // Simpan ke localStorage
    return deletedMaterial;
  }
  return null;
};

// Fungsi untuk menambah view
export const incrementViews = (id) => {
  learningMaterials = loadMaterials(); // Ambil data terbaru
  const material = learningMaterials.find(m => m.id === parseInt(id));
  if (material) {
    material.views = (material.views || 0) + 1;
    saveMaterials(learningMaterials); // Simpan ke localStorage
    return material;
  }
  return null;
};

// Fungsi untuk menambah like
export const incrementLikes = (id) => {
  learningMaterials = loadMaterials(); // Ambil data terbaru
  const material = learningMaterials.find(m => m.id === parseInt(id));
  if (material) {
    material.likes = (material.likes || 0) + 1;
    saveMaterials(learningMaterials); // Simpan ke localStorage
    return material;
  }
  return null;
};

// Fungsi untuk mengurangi like
export const decrementLikes = (id) => {
  learningMaterials = loadMaterials(); // Ambil data terbaru
  const material = learningMaterials.find(m => m.id === parseInt(id));
  if (material && material.likes > 0) {
    material.likes = material.likes - 1;
    saveMaterials(learningMaterials); // Simpan ke localStorage
    return material;
  }
  return null;
};