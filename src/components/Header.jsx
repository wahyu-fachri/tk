'use client';
import Link from 'next/link';
import { useState, useEffect, memo, useMemo, useCallback } from 'react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import {
  HomeIcon,
  InformationCircleIcon,
  PhotoIcon,
  NewspaperIcon,
  PhoneIcon,
  AcademicCapIcon,
  ClipboardDocumentListIcon,
  UserCircleIcon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline';
import { useTheme } from '@/contexts/ThemeContext';

const Header = memo(() => {
  const { theme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);

  const handleScroll = () => {
    if (typeof window !== 'undefined') {
      setIsScrolled(window.scrollY > 10);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, []);

  const toggleMenu = useCallback(() => {
    setIsMenuOpen(prev => !prev);
  }, []);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    setActiveDropdown(null);
  }, []);

  const toggleDropdown = useCallback((menu) => {
    setActiveDropdown(prev => prev === menu ? null : menu);
  }, []);

  const mainNavigation = useMemo(() => [
    { name: 'Beranda', href: '/', icon: HomeIcon, color: 'text-blue-500' },
    { 
      name: 'Pembelajaran', 
      href: '/pembelajaran', 
      icon: AcademicCapIcon, 
      color: 'text-indigo-500',
      isNew: true
    },
  ], []);

  const specialNavigation = useMemo(() => [
    { name: 'Pendaftaran', href: '/pendaftaran', icon: ClipboardDocumentListIcon, color: 'text-red-500', special: true },
  ], []);

  const dropdownMenus = {
    informasi: {
      name: 'Informasi',
      icon: InformationCircleIcon,
      color: 'text-purple-500',
      items: [
        { name: 'Tentang Kami', href: '/tentang-kami', icon: InformationCircleIcon },
        { name: 'Galeri', href: '/galeri', icon: PhotoIcon },
        { name: 'Berita', href: '/berita', icon: NewspaperIcon },
        { name: 'Hubungi Kami', href: '/hubungi-kami', icon: PhoneIcon },
      ]
    }
  };

  // Mobile navigation (semua menu)
  const mobileNavigation = [
    { name: 'Beranda', href: '/', icon: HomeIcon, color: 'text-blue-500' },
    { name: 'Pembelajaran', href: '/pembelajaran', icon: AcademicCapIcon, color: 'text-indigo-500', isNew: true },
    { name: 'Tentang Kami', href: '/tentang-kami', icon: InformationCircleIcon, color: 'text-purple-500' },
    { name: 'Galeri', href: '/galeri', icon: PhotoIcon, color: 'text-pink-500' },
    { name: 'Berita', href: '/berita', icon: NewspaperIcon, color: 'text-orange-500' },
    { name: 'Hubungi Kami', href: '/hubungi-kami', icon: PhoneIcon, color: 'text-green-500' },
    { name: 'Pendaftaran', href: '/pendaftaran', icon: ClipboardDocumentListIcon, color: 'text-red-500', special: true },
  ];

  return (
    <header 
      className={`sticky top-0 z-50 transition-all duration-300 backdrop-blur-sm ${
        isScrolled 
          ? 'shadow-xl' 
          : 'shadow-lg'
      }`}
      style={{
        backgroundColor: `${theme.colors.background}95`,
        borderBottom: isScrolled ? `1px solid ${theme.colors.border}50` : 'none'
      }}
    >
      {/* Theme border */}
      <div className="h-1 bg-gradient-rainbow"></div>
      
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-6 group">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-rainbow rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                  <span className="text-white font-bold text-xl">🎓</span>
                </div>
              </div>
              <div className="hidden sm:block">
                <h1 
                  className="text-2xl font-bold group-hover:text-rainbow-bright transition-all duration-500"
                  style={{ color: theme.colors.text }}
                >
                  TK Darussalam
                </h1>
                <p 
                  className="text-sm group-hover:text-green-600 transition-colors duration-300 font-medium"
                  style={{ color: theme.colors.textSecondary }}
                >
                  ✨ Pendidikan Berkualitas Asahan ✨
                </p>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:block">
            <div className="flex items-center space-x-1">
              {/* Beranda */}
              <Link
                href="/"
                className="group relative px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 hover:text-white hover:bg-gradient-primary"
                style={{ color: theme.colors.text }}
              >
                <div className="flex items-center space-x-2">
                  <HomeIcon className="w-5 h-5 transition-colors duration-300 text-blue-500 group-hover:text-white" />
                  <span>Beranda</span>
                </div>
              </Link>
              
              {/* Dropdown Informasi */}
              {Object.entries(dropdownMenus).map(([key, menu]) => {
                const IconComponent = menu.icon;
                return (
                  <div 
                    key={key}
                    className="relative"
                    onMouseEnter={() => setActiveDropdown(key)}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    <button
                      className="group relative px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 hover-lift hover:text-white hover:bg-gradient-primary flex items-center space-x-2"
                      style={{ color: theme.colors.text }}
                    >
                      <IconComponent className={`w-5 h-5 transition-colors duration-300 ${menu.color} group-hover:text-white`} />
                      <span>{menu.name}</span>
                      <svg className={`w-4 h-4 transition-transform duration-200 ${activeDropdown === key ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    {/* Dropdown Menu */}
                    {activeDropdown === key && (
                      <div 
                        className="absolute top-full left-0 mt-1 w-60 backdrop-blur-lg rounded-2xl shadow-2xl py-3 animate-fadeInUp z-50"
                        style={{ 
                          backgroundColor: `${theme.colors.surface}98`,
                          border: `1px solid ${theme.colors.border}50`
                        }}
                      >
                        {menu.items.map((subItem) => {
                          const SubIconComponent = subItem.icon;
                          return (
                            <Link
                              key={subItem.name}
                              href={subItem.href}
                              className="group flex items-center space-x-3 px-5 py-4 text-sm hover:text-white hover:bg-gradient-primary mx-2 rounded-xl transition-all duration-200 cursor-pointer"
                              style={{ color: theme.colors.text }}
                            >
                              <SubIconComponent 
                                className="w-5 h-5 group-hover:text-white" 
                                style={{ color: theme.colors.textSecondary }}
                              />
                              <span className="font-medium">{subItem.name}</span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
              
              {/* Pembelajaran */}
              <Link
                href="/pembelajaran"
                className="group relative px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 hover:text-white hover:bg-gradient-primary"
                style={{ color: theme.colors.text }}
              >
                <div className="flex items-center space-x-2">
                  <AcademicCapIcon className="w-5 h-5 transition-colors duration-300 text-indigo-500 group-hover:text-white" />
                  <span>Pembelajaran</span>
                </div>
              </Link>
              
              {/* Pendaftaran - Minimalis */}
              <Link
                href="/pendaftaran"
                className="group relative px-6 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 hover-lift animate-fadeInUp bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg border border-blue-600 hover:border-blue-700"
              >
                <div className="flex items-center space-x-2">
                  <ClipboardDocumentListIcon className="w-5 h-5" />
                  <span>Pendaftaran</span>
                </div>
              </Link>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="relative inline-flex items-center justify-center p-3 rounded-2xl hover:text-white hover:bg-gradient-primary focus:outline-none focus:ring-4 focus:ring-green-500/30 transition-all duration-300 hover-lift group"
              style={{ color: theme.colors.text }}
            >
              <div className="relative w-6 h-6">
                {isMenuOpen ? (
                  <XMarkIcon className="block h-6 w-6 animate-fadeInUp" />
                ) : (
                  <Bars3Icon className="block h-6 w-6 group-hover:animate-wiggle" />
                )}
              </div>
              

            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden animate-fadeInUp">
            <div 
              className="px-4 pt-4 pb-6 space-y-2 backdrop-blur-lg"
              style={{
                backgroundColor: `${theme.colors.surface}95`,
                borderTop: `1px solid ${theme.colors.border}50`
              }}
            >
              {mobileNavigation.map((item, index) => {
                const IconComponent = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`group flex items-center space-x-3 px-4 py-4 rounded-2xl text-base font-semibold transition-all duration-300 hover-lift animate-fadeInLeft ${
                      item.special 
                        ? 'bg-gradient-rainbow text-white shadow-lg' 
                        : 'hover:text-white hover:bg-gradient-primary'
                    }`}
                    style={{
                      animationDelay: `${index * 0.1}s`,
                      ...(item.special ? {} : { color: theme.colors.text })
                    }}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <div 
                      className={`p-2 rounded-xl ${
                        item.special 
                          ? 'bg-white/20' 
                          : 'group-hover:bg-white/20'
                      }`}
                      style={item.special ? {} : { backgroundColor: `${theme.colors.border}40` }}
                    >
                      <IconComponent className={`w-5 h-5 ${
                        item.special 
                          ? 'text-white' 
                          : `${item.color} group-hover:text-white`
                      }`} />
                    </div>
                    <div className="flex-1 flex items-center">
                      <span>{item.name}</span>

                    </div>
                    
                    {/* Arrow indicator */}
                    <div 
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        item.special 
                          ? 'bg-white' 
                          : 'group-hover:bg-white'
                      }`}
                      style={item.special ? {} : { backgroundColor: theme.colors.textSecondary }}
                    ></div>
                    

                  </Link>
                );
              })}
              
              {/* Mobile menu footer */}
              <div 
                className="pt-4 mt-4"
                style={{ borderTop: `1px solid ${theme.colors.border}50` }}
              >
                <div className="text-center text-sm" style={{ color: theme.colors.textSecondary }}>
                  <p className="font-medium">TK Darussalam Asahan</p>
                  <p className="text-xs mt-1">Pendidikan Berkualitas untuk Masa Depan</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
});

Header.displayName = 'Header';

export default Header;