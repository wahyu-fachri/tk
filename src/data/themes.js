// Data tema UI/UX untuk website TK Darussalam

export const themes = {
  default: {
    id: 'default',
    name: 'Default',
    description: 'Tema standar website TK Darussalam',
    colors: {
      primary: '#3B82F6', // blue-500
      primaryHover: '#2563EB', // blue-600
      secondary: '#10B981', // emerald-500
      accent: '#F59E0B', // amber-500
      background: '#FFFFFF',
      surface: '#F9FAFB', // gray-50
      text: '#111827', // gray-900
      textSecondary: '#6B7280', // gray-500
      border: '#E5E7EB', // gray-200
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444'
    },
    fonts: {
      primary: 'Inter, sans-serif',
      heading: 'Inter, sans-serif'
    },
    decorations: {
      headerPattern: null,
      footerPattern: null,
      cardBorder: 'rounded-lg',
      buttonStyle: 'rounded-lg'
    },
    animations: {
      transition: 'transition-all duration-200',
      hover: 'hover:scale-105'
    }
  },
  
  kemerdekaan: {
    id: 'kemerdekaan',
    name: 'Kemerdekaan RI',
    description: 'Tema khusus untuk memperingati Hari Kemerdekaan Republik Indonesia',
    colors: {
      primary: '#DC2626', // red-600 (merah)
      primaryHover: '#B91C1C', // red-700
      secondary: '#FFFFFF', // putih
      accent: '#DC2626', // red-600
      background: '#FEF2F2', // red-50
      surface: '#FFFFFF',
      text: '#1F2937', // gray-800
      textSecondary: '#6B7280', // gray-500
      border: '#FCA5A5', // red-300
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444'
    },
    fonts: {
      primary: 'Inter, sans-serif',
      heading: 'Inter, sans-serif'
    },
    decorations: {
      headerPattern: 'bg-gradient-to-r from-red-600 via-white to-red-600',
      footerPattern: 'bg-red-600',
      cardBorder: 'rounded-lg border-2 border-red-200',
      buttonStyle: 'rounded-lg shadow-lg'
    },
    animations: {
      transition: 'transition-all duration-300',
      hover: 'hover:scale-105 hover:shadow-xl'
    },
    specialElements: {
      flag: '🇮🇩',
      garuda: '🦅',
      fireworks: '🎆',
      celebration: '🎉'
    }
  },
  
  idul_fitri: {
    id: 'idul_fitri',
    name: 'Idul Fitri',
    description: 'Tema khusus untuk merayakan Hari Raya Idul Fitri',
    colors: {
      primary: '#059669', // emerald-600 (hijau)
      primaryHover: '#047857', // emerald-700
      secondary: '#FCD34D', // amber-300 (emas)
      accent: '#F59E0B', // amber-500
      background: '#F0FDF4', // green-50
      surface: '#FFFFFF',
      text: '#1F2937', // gray-800
      textSecondary: '#6B7280', // gray-500
      border: '#A7F3D0', // emerald-200
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444'
    },
    fonts: {
      primary: 'Inter, sans-serif',
      heading: 'Inter, sans-serif'
    },
    decorations: {
      headerPattern: 'bg-gradient-to-r from-emerald-600 via-amber-300 to-emerald-600',
      footerPattern: 'bg-emerald-600',
      cardBorder: 'rounded-xl border-2 border-emerald-200 shadow-lg',
      buttonStyle: 'rounded-xl shadow-lg'
    },
    animations: {
      transition: 'transition-all duration-300',
      hover: 'hover:scale-105 hover:shadow-2xl'
    },
    specialElements: {
      mosque: '🕌',
      crescent: '🌙',
      star: '⭐',
      lantern: '🏮',
      ketupat: '🥟'
    }
  },
  
  idul_adha: {
    id: 'idul_adha',
    name: 'Idul Adha',
    description: 'Tema khusus untuk merayakan Hari Raya Idul Adha',
    colors: {
      primary: '#7C3AED', // violet-600 (ungu)
      primaryHover: '#6D28D9', // violet-700
      secondary: '#FCD34D', // amber-300 (emas)
      accent: '#F59E0B', // amber-500
      background: '#F5F3FF', // violet-50
      surface: '#FFFFFF',
      text: '#1F2937', // gray-800
      textSecondary: '#6B7280', // gray-500
      border: '#C4B5FD', // violet-300
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444'
    },
    fonts: {
      primary: 'Inter, sans-serif',
      heading: 'Inter, sans-serif'
    },
    decorations: {
      headerPattern: 'bg-gradient-to-r from-violet-600 via-amber-300 to-violet-600',
      footerPattern: 'bg-violet-600',
      cardBorder: 'rounded-xl border-2 border-violet-300 shadow-lg',
      buttonStyle: 'rounded-xl shadow-lg'
    },
    animations: {
      transition: 'transition-all duration-300',
      hover: 'hover:scale-105 hover:shadow-2xl'
    },
    specialElements: {
      kaaba: '🕋',
      mosque: '🕌',
      crescent: '🌙',
      star: '⭐',
      sacrifice: '🐑'
    }
  }
};

// Fungsi untuk mendapatkan tema berdasarkan ID
export const getThemeById = (themeId) => {
  return themes[themeId] || themes.default;
};

// Fungsi untuk mendapatkan semua tema
export const getAllThemes = () => {
  return Object.values(themes);
};

// Fungsi untuk menyimpan tema aktif ke localStorage
export const saveActiveTheme = (themeId) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('activeTheme', themeId);
  }
};

// Fungsi untuk memuat tema aktif dari localStorage
export const loadActiveTheme = () => {
  if (typeof window !== 'undefined') {
    const savedTheme = localStorage.getItem('activeTheme');
    return savedTheme || 'default';
  }
  return 'default';
};

// Helper function to convert hex to RGB
const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
};

// Fungsi untuk menghasilkan CSS variables dari tema
export const generateThemeCSS = (theme) => {
  const primaryRgb = hexToRgb(theme.colors.primary);
  const accentRgb = hexToRgb(theme.colors.accent);
  
  return `
    :root {
      --color-primary: ${theme.colors.primary};
      --color-primary-hover: ${theme.colors.primaryHover};
      --color-secondary: ${theme.colors.secondary};
      --color-accent: ${theme.colors.accent};
      --color-background: ${theme.colors.background};
      --color-surface: ${theme.colors.surface};
      --color-text: ${theme.colors.text};
      --color-text-secondary: ${theme.colors.textSecondary};
      --color-border: ${theme.colors.border};
      --color-success: ${theme.colors.success};
      --color-warning: ${theme.colors.warning};
      --color-error: ${theme.colors.error};
      --font-primary: ${theme.fonts.primary};
      --font-heading: ${theme.fonts.heading};
      --color-primary-rgb: ${primaryRgb ? `${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}` : '59, 130, 246'};
      --color-accent-rgb: ${accentRgb ? `${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}` : '245, 158, 11'};
    }
  `;
};

// Fungsi untuk menerapkan tema ke halaman
export const applyTheme = (themeId) => {
  const theme = getThemeById(themeId);
  const css = generateThemeCSS(theme);
  
  // Hapus style theme sebelumnya jika ada
  const existingStyle = document.getElementById('theme-styles');
  if (existingStyle) {
    existingStyle.remove();
  }
  
  // Tambahkan style theme baru
  const styleElement = document.createElement('style');
  styleElement.id = 'theme-styles';
  styleElement.textContent = css;
  document.head.appendChild(styleElement);
  
  // Simpan tema aktif
  saveActiveTheme(themeId);
};