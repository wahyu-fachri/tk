'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserGroupIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function LoginPage() {
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Check if already authenticated
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/verify-session', {
        credentials: 'include'
      });
      
      if (response.ok) {
        // Already authenticated, redirect to dashboard
        router.push('/dashboard');
      }
    } catch (error) {
      // Not authenticated, stay on login page
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError('');
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...loginForm,
          sessionTimeout: 2 * 60 * 60 * 1000 // 2 hours in milliseconds
        }),
        credentials: 'include'
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Set session timeout in localStorage for client-side tracking
        if (typeof window !== 'undefined') {
          const expiryTime = Date.now() + (2 * 60 * 60 * 1000); // 2 hours
          localStorage.setItem('sessionExpiry', expiryTime.toString());
        }
        
        // Redirect to dashboard
        router.push('/dashboard');
      } else {
        setLoginError(data.message || 'Login gagal');
      }
    } catch (error) {
      setLoginError('Terjadi kesalahan saat login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-rainbow relative overflow-hidden flex items-center justify-center py-12">
      <div className="absolute inset-0 bg-clouds opacity-30"></div>
      <div className="absolute inset-0 bg-pattern-dots opacity-20"></div>
      
      {/* Floating Elements */}
      <div className="absolute top-10 left-10 text-6xl animate-float">🌈</div>
      <div className="absolute top-20 right-20 text-5xl animate-bounce-slow" style={{animationDelay: '1s'}}>⭐</div>
      <div className="absolute bottom-20 left-1/4 text-4xl animate-pulse-slow" style={{animationDelay: '2s'}}>🎨</div>
      <div className="absolute bottom-10 right-10 text-5xl animate-float" style={{animationDelay: '3s'}}>🎈</div>
      
      <div className="max-w-md w-full bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-white/20 relative z-10">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce-slow">
            <UserGroupIcon className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">🎓 Admin Login</h1>
          <p className="text-gray-600 font-medium">TK Darussalam Asahan</p>
          <div className="w-16 h-1 bg-gradient-primary rounded-full mx-auto mt-2"></div>
        </div>

        {loginError && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg mb-6 animate-fadeInUp">
            <div className="flex items-center">
              <XMarkIcon className="w-5 h-5 mr-2" />
              {loginError}
            </div>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="animate-fadeInUp" style={{animationDelay: '0.1s'}}>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              👤 Username
            </label>
            <input
              type="text"
              value={loginForm.username}
              onChange={(e) => setLoginForm(prev => ({ ...prev, username: e.target.value }))}
              required
              className="w-full px-4 py-3 border-2 text-black border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-300 bg-gray-50 hover:bg-white"
              placeholder="Masukkan username admin"
            />
          </div>

          <div className="animate-fadeInUp" style={{animationDelay: '0.2s'}}>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              🔒 Password
            </label>
            <input
              type="password"
              value={loginForm.password}
              onChange={(e) => setLoginForm(prev => ({ ...prev, password: e.target.value }))}
              required
              className="w-full px-4 py-3 border-2 text-black border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-300 bg-gray-50 hover:bg-white"
              placeholder="Masukkan password admin"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full btn-kindergarten hover-lift disabled:opacity-50 disabled:cursor-not-allowed animate-fadeInUp"
            style={{animationDelay: '0.3s'}}
          >
            {isLoading ? '🔄 Sedang Masuk...' : '🚀 Masuk Dashboard'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500 animate-fadeInUp" style={{animationDelay: '0.4s'}}>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="font-medium text-blue-800">💡 Demo Login:</p>
            <p><strong>Username:</strong> admin</p>
            <p><strong>Password:</strong> admin123</p>
          </div>
          <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="font-medium text-yellow-800">⏰ Session Info:</p>
            <p className="text-xs">Session akan berakhir dalam 5 menit atau saat browser ditutup</p>
          </div>
        </div>
      </div>
    </div>
  );
}