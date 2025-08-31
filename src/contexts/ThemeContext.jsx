'use client';
import { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import { themes, getThemeById, loadActiveTheme, saveActiveTheme, applyTheme } from '../data/themes';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [currentTheme, setCurrentTheme] = useState('default');
  const [mounted, setMounted] = useState(false);

  // Initialize theme from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = loadActiveTheme();
      const initialTheme = savedTheme || 'default';
      
      setCurrentTheme(initialTheme);
      setMounted(true);
      
      // Apply theme CSS
      applyTheme(initialTheme);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    // Cycle through available themes
    const themeKeys = Object.keys(themes);
    const currentIndex = themeKeys.indexOf(currentTheme);
    const nextIndex = (currentIndex + 1) % themeKeys.length;
    const newTheme = themeKeys[nextIndex];
    
    setCurrentTheme(newTheme);
    if (typeof window !== 'undefined') {
      applyTheme(newTheme);
    }
  }, [currentTheme]);

  const setTheme = useCallback((themeId) => {
    if (themes[themeId]) {
      setCurrentTheme(themeId);
      if (typeof window !== 'undefined') {
        applyTheme(themeId);
      }
    }
  }, []);

  const resetTheme = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('activeTheme');
      setCurrentTheme('default');
      applyTheme('default');
    }
  }, []);

  const contextValue = useMemo(() => ({
    theme: getThemeById(currentTheme),
    currentTheme,
    toggleTheme,
    setTheme,
    resetTheme,
    isDefault: currentTheme === 'default',
    isKemerdekaan: currentTheme === 'kemerdekaan',
    isIdulFitri: currentTheme === 'idul_fitri',
    isIdulAdha: currentTheme === 'idul_adha',
    availableThemes: Object.values(themes),
    mounted
  }), [currentTheme, toggleTheme, setTheme, resetTheme, mounted]);

  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <ThemeContext.Provider value={contextValue}>
        <div style={{ visibility: 'hidden' }}>
          {children}
        </div>
      </ThemeContext.Provider>
    );
  }

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// CSS-in-JS helper for theme-aware styles
export function useThemeStyles() {
  const { theme } = useTheme();
  
  return useMemo(() => ({
    // Common style generators
    card: {
      backgroundColor: theme.colors.surface,
      color: theme.colors.text,
      borderColor: theme.colors.border,
      boxShadow: `0 1px 3px rgba(0, 0, 0, 0.1)`
    },
    button: {
      primary: {
        backgroundColor: theme.colors.primary,
        color: theme.colors.background,
        borderColor: theme.colors.primary
      },
      secondary: {
        backgroundColor: 'transparent',
        color: theme.colors.text,
        borderColor: theme.colors.border
      },
      accent: {
        backgroundColor: theme.colors.accent,
        color: theme.colors.background,
        borderColor: theme.colors.accent
      }
    },
    text: {
      primary: { color: theme.colors.text },
      secondary: { color: theme.colors.textSecondary },
      accent: { color: theme.colors.accent }
    },
    background: {
      primary: { backgroundColor: theme.colors.background },
      surface: { backgroundColor: theme.colors.surface }
    },
    decorations: theme.decorations,
    specialElements: theme.specialElements || {}
  }), [theme]);
}

// Helper function to get theme-specific classes
export function useThemeClasses() {
  const { theme } = useTheme();
  
  return useMemo(() => ({
    headerPattern: theme.decorations?.headerPattern || '',
    footerPattern: theme.decorations?.footerPattern || '',
    cardBorder: theme.decorations?.cardBorder || 'rounded-lg',
    buttonStyle: theme.decorations?.buttonStyle || 'rounded-lg',
    transition: theme.animations?.transition || 'transition-all duration-200',
    hover: theme.animations?.hover || 'hover:scale-105'
  }), [theme]);
}

export { themes };