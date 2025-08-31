import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { executeQuery, initializeDatabase } from '@/lib/db';

export async function POST(request) {
  try {
    await initializeDatabase();
    
    const cookieStore = await cookies();
    
    // Get session token from cookies
    const sessionToken = cookieStore.get('session-token')?.value;
    const dashboardSession = cookieStore.get('dashboard-session')?.value;
    const adminToken = cookieStore.get('admin_token')?.value;
    
    // Remove session from database if exists
    if (sessionToken) {
      try {
        await executeQuery(
          'DELETE FROM admin_sessions WHERE token_hash = ?',
          [sessionToken]
        );
      } catch (error) {
        console.error('Error removing session from database:', error);
      }
    }
    
    if (adminToken) {
      try {
        await executeQuery(
          'DELETE FROM admin_sessions WHERE token_hash = ?',
          [adminToken]
        );
      } catch (error) {
        console.error('Error removing admin session from database:', error);
      }
    }
    
    // Create response
    const response = NextResponse.json({
      success: true,
      message: 'Logout berhasil'
    });
    
    // Clear all authentication cookies
    response.cookies.set('session-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0,
      path: '/'
    });
    
    response.cookies.set('session-expiry', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0,
      path: '/'
    });
    
    response.cookies.set('dashboard-session', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0,
      path: '/'
    });
    
    response.cookies.set('admin_token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0,
      path: '/'
    });
    
    return response;
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}