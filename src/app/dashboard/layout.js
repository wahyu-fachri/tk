'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import '../globals.css';
import './dashboard.css';
import NotificationContainer from '@/components/NotificationContainer';
import { Providers } from '@/contexts';

export default function DashboardLayout({ children }) {
  const router = useRouter();

  useEffect(() => {
    // Check authentication on mount
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        router.push('/login');
      }
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Providers>
        <main className="min-h-screen">
          {children}
        </main>
        <NotificationContainer />
      </Providers>
    </div>
  );
}