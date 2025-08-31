import { AcademicCapIcon, HeartIcon, UsersIcon, BuildingOfficeIcon } from '@heroicons/react/24/outline';
import { tentangKamiData } from '@/data/tentang-kami';
import LazyImage from '../../components/LazyImage';
import LazySection from '../../components/LazySection';

export default function TentangKami() {
  const { hero, sejarah, visiMisi, nilai, fasilitas } = tentangKamiData;
  
  // Map icon strings to actual icon components
  const iconMap = {
    HeartIcon,
    AcademicCapIcon,
    UsersIcon,
    BuildingOfficeIcon
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <LazySection className="relative bg-kindergarten-sky py-20 overflow-hidden bg-clouds">
        {/* Floating Elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-10 text-4xl animate-float">🎈</div>
          <div className="absolute top-20 right-20 text-3xl animate-bounce-slow">🌟</div>
          <div className="absolute bottom-20 left-20 text-3xl animate-pulse-slow">🎨</div>
          <div className="absolute bottom-10 right-10 text-4xl animate-float" style={{animationDelay: '1s'}}>🧸</div>
        </div>
        
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-dots opacity-20"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 animate-fadeInUp">
              {hero.title} <span className="text-green-600 text-rainbow"></span> 🏫
            </h1>
            <p className="text-xl text-gray-700 max-w-3xl mx-auto animate-fadeInUp" style={{animationDelay: '0.2s'}}>
              {hero.subtitle}
            </p>
          </div>
        </div>
      </LazySection>

      <LazySection className="relative py-20 bg-white overflow-hidden" style={{
        backgroundImage: 'url("https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundBlendMode: 'overlay',
        backgroundColor: 'rgba(255, 255, 255, 0.9)'
      }}>
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-waves opacity-10"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fadeInLeft">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 text-rainbow">
                {sejarah.title}
              </h2>
              <div className="space-y-4 text-gray-700">
                {sejarah.paragraphs.map((paragraph, index) => (
                  <p key={index} className="hover-lift transition-all duration-300 p-4 rounded-lg hover:bg-white hover:shadow-lg">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
            <div className="card-kindergarten bg-gradient-secondary rounded-lg p-8 animate-fadeInRight">
              <div className="space-y-6">
                {sejarah.timeline.map((item, index) => (
                  <div key={index} className="flex items-center space-x-4 hover-lift transition-all duration-300 group">
                    <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center text-white font-bold group-hover:animate-bounce group-hover:scale-110 transition-all duration-300">
                      {item.year}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 group-hover:text-green-600 transition-colors">{item.title}</h4>
                      <p className="text-gray-600 group-hover:text-gray-800 transition-colors">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </LazySection>

      {/* Visi Misi Section */}
      <LazySection className="relative py-20 bg-gray-50 overflow-hidden" style={{
        backgroundImage: 'url("https://images.unsplash.com/photo-1544717297-fa95b6ee9643?ixlib=rb-4.0.3&auto=format&fit=crop&w=2069&q=80")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundBlendMode: 'overlay',
        backgroundColor: 'rgba(249, 250, 251, 0.95)'
      }}>
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-dots opacity-20"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16 animate-fadeInUp">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 text-rainbow">
              {visiMisi.title}
            </h2>
            <p className="text-lg text-gray-700">
              {visiMisi.subtitle}
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Visi */}
            <div className="card-kindergarten bg-white rounded-lg p-8 shadow-lg hover-lift animate-fadeInLeft">
              <h3 className="text-2xl font-bold text-green-600 mb-6 flex items-center">
                <span className="mr-3 text-3xl animate-pulse-slow">👁️</span> Visi
              </h3>
              <p className="text-gray-700 text-lg leading-relaxed hover:text-gray-900 transition-colors">
                {visiMisi.visi}
              </p>
            </div>
            
            {/* Misi */}
            <div className="card-kindergarten bg-white rounded-lg p-8 shadow-lg hover-lift animate-fadeInRight">
              <h3 className="text-2xl font-bold text-green-600 mb-6 flex items-center">
                <span className="mr-3 text-3xl animate-bounce-slow">🎯</span> Misi
              </h3>
              <ul className="space-y-4">
                {visiMisi.misi.map((item, index) => (
                  <li key={index} className="flex items-start space-x-3 hover-lift transition-all duration-300 group">
                    <div className="w-6 h-6 bg-gradient-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1 group-hover:animate-bounce group-hover:scale-110 transition-all duration-300">
                      <span className="text-white text-sm font-bold">{index + 1}</span>
                    </div>
                    <p className="text-gray-700 group-hover:text-gray-900 transition-colors">{item}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </LazySection>

      {/* Nilai-Nilai Section */}
      <LazySection className="relative py-20 bg-white overflow-hidden" style={{
        backgroundImage: 'url("https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&auto=format&fit=crop&w=2126&q=80")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundBlendMode: 'overlay',
        backgroundColor: 'rgba(255, 255, 255, 0.95)'
      }}>
        {/* Floating Elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-10 text-3xl animate-float">💖</div>
          <div className="absolute top-20 right-20 text-3xl animate-bounce-slow">🌟</div>
          <div className="absolute bottom-20 left-20 text-3xl animate-pulse-slow">🤝</div>
          <div className="absolute bottom-10 right-10 text-3xl animate-float" style={{animationDelay: '1s'}}>🎯</div>
        </div>
        
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-waves opacity-10"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16 animate-fadeInUp">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 text-rainbow">
              {nilai.title}
            </h2>
            <p className="text-lg text-gray-700">
              {nilai.subtitle}
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {nilai.items.map((item, index) => {
              const IconComponent = iconMap[item.icon];
              return (
                <div key={index} className="text-center p-6 rounded-lg card-kindergarten hover-lift transition-all duration-300 animate-fadeInUp group" style={{animationDelay: `${index * 0.1}s`}}>
                  <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 group-hover:animate-bounce group-hover:scale-110 transition-all duration-300">
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-green-600 transition-colors">{item.title}</h3>
                  <p className="text-gray-600 group-hover:text-gray-800 transition-colors">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </LazySection>

      {/* Fasilitas Section */}
      <LazySection className="relative py-20 bg-gradient-to-br from-green-400 via-green-500 to-green-600 overflow-hidden" style={{
        backgroundImage: 'url("/images/backgrounds/children-learning-classroom.svg")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundBlendMode: 'overlay',
        backgroundColor: 'rgba(34, 197, 94, 0.9)'
      }}>
        {/* Floating Elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-10 text-4xl animate-float text-white opacity-30">🏫</div>
          <div className="absolute top-20 right-20 text-3xl animate-bounce-slow text-white opacity-30">🎪</div>
          <div className="absolute bottom-20 left-20 text-3xl animate-pulse-slow text-white opacity-30">🎨</div>
          <div className="absolute bottom-10 right-10 text-4xl animate-float text-white opacity-30" style={{animationDelay: '1s'}}>📚</div>
        </div>
        
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-dots opacity-20"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 animate-fadeInUp text-rainbow">
              {fasilitas.title}
            </h2>
            <p className="text-xl text-green-100 mb-8 max-w-3xl mx-auto animate-fadeInUp" style={{animationDelay: '0.2s'}}>
              {fasilitas.subtitle}
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {fasilitas.items.map((item, index) => (
                <div key={index} className="hover-lift transition-all duration-300 animate-fadeInUp group" style={{animationDelay: `${0.3 + index * 0.1}s`}}>
                  <div className="text-3xl font-bold text-white mb-2 group-hover:animate-bounce group-hover:text-yellow-300 transition-colors">{item.count}</div>
                  <div className="text-green-100 group-hover:text-white transition-colors">{item.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </LazySection>
    </div>
  );
}