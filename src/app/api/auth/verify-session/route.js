import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request) {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get('session-token')?.value;
    const sessionExpiry = cookieStore.get('session-expiry')?.value;
    
    // Handle potential JSON parsing issues
    if (!sessionToken || sessionToken === 'undefined' || sessionToken === 'null') {
      return NextResponse.json(
        {
          success: false,
          message: 'Session tidak ditemukan'
        },
        { status: 401 }
      );
    }
    
    if (!sessionExpiry || sessionExpiry === 'undefined' || sessionExpiry === 'null') {
      return NextResponse.json(
        {
          success: false,
          message: 'Session tidak ditemukan'
        },
        { status: 401 }
      );
    }
    

    
    // Check if session has expired
    const currentTime = new Date().getTime();
    let expiryTime;
    
    try {
      expiryTime = parseInt(sessionExpiry);
      if (isNaN(expiryTime) || expiryTime <= 0) {
        throw new Error('Invalid expiry time');
      }
    } catch (parseError) {
      return NextResponse.json(
        {
          success: false,
          message: 'Session tidak valid'
        },
        { status: 401 }
      );
    }
    
    if (currentTime > expiryTime) {
      // Clear expired cookies
      const response = NextResponse.json(
        {
          success: false,
          message: 'Session telah berakhir'
        },
        { status: 401 }
      );
      
      response.cookies.delete('session-token');
      response.cookies.delete('session-expiry');
      
      return response;
    }
    
    // Session is valid
    const remainingTime = expiryTime - currentTime;
    const remainingMinutes = Math.floor(remainingTime / (1000 * 60));
    const remainingSeconds = Math.floor((remainingTime % (1000 * 60)) / 1000);
    
    return NextResponse.json({
      success: true,
      message: 'Session valid',
      user: {
        username: 'admin', // In production, get from database
        role: 'admin'
      },
      session: {
        remainingTime: remainingTime,
        remainingMinutes: remainingMinutes,
        remainingSeconds: remainingSeconds,
        expiryTime: expiryTime
      }
    });
    
  } catch (error) {
    console.error('Session verification error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Terjadi kesalahan server'
      },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  // Logout - clear session cookies
  try {
    const response = NextResponse.json({
      success: true,
      message: 'Logout berhasil'
    });
    
    response.cookies.delete('session-token');
    response.cookies.delete('session-expiry');
    response.cookies.delete('admin_token'); // Also clear legacy token
    
    return response;
    
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Terjadi kesalahan server'
      },
      { status: 500 }
    );
  }
}