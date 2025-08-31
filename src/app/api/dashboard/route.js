import { NextResponse } from 'next/server';
import { executeQuery, initializeDatabase } from '@/lib/db';
import { cookies } from 'next/headers';

export async function GET(request) {
  try {
    // Check session authentication
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get('session-token')?.value;
    const sessionExpiry = cookieStore.get('session-expiry')?.value;
    
    if (!sessionToken || !sessionExpiry) {
      return NextResponse.json(
        { success: false, message: 'Session tidak ditemukan' },
        { status: 401 }
      );
    }
    
    // Check if session has expired
    const currentTime = new Date().getTime();
    const expiryTime = parseInt(sessionExpiry);
    
    if (currentTime > expiryTime) {
      return NextResponse.json(
        { success: false, message: 'Session telah berakhir' },
        { status: 401 }
      );
    }
    
    // Initialize database if needed
    await initializeDatabase();
    
    // Fetch all dashboard data
    const [news, gallery, registrations] = await Promise.all([
      executeQuery('SELECT * FROM berita ORDER BY id DESC LIMIT 10'),
      executeQuery('SELECT * FROM galeri ORDER BY id DESC LIMIT 10'),
      executeQuery('SELECT * FROM pendaftaran ORDER BY id DESC LIMIT 10')
    ]);
    
    // Get registration stats
    const statsQuery = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected
      FROM pendaftaran
    `;
    
    const statsResult = await executeQuery(statsQuery);
    const stats = statsResult[0] || { total: 0, pending: 0, approved: 0, rejected: 0 };
    
    return NextResponse.json({
      success: true,
      data: {
        news: news || [],
        gallery: gallery || [],
        registrations: registrations || [],
        stats: {
          totalSiswa: stats.total || 0,
          totalBerita: news?.length || 0,
          totalGaleri: gallery?.length || 0,
          pendaftaranBaru: stats.pending || 0,
          ...stats
        }
      }
    });
    
  } catch (error) {
    console.error('Dashboard data fetch error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Terjadi kesalahan server'
      },
      { status: 500 }
    );
  }
}