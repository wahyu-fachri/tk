import { NextResponse } from 'next/server';
import { executeQuery, verifyPassword, generateToken, initializeDatabase } from '@/lib/db';
import { cookies } from 'next/headers';

export async function POST(request) {
  try {
    // Initialize database if needed
    await initializeDatabase();
    
    const { username, password } = await request.json();
    
    // Validate input
    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: 'Username dan password harus diisi' },
        { status: 400 }
      );
    }
    
    // Get admin from database
    const admin = await executeQuery(
      'SELECT * FROM admin WHERE username = ? AND is_active = TRUE',
      [username]
    );
    
    if (admin.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Username atau password salah' },
        { status: 401 }
      );
    }
    
    const adminData = admin[0];
    
    // Verify password
    const isValidPassword = await verifyPassword(password, adminData.password);
    
    if (!isValidPassword) {
      return NextResponse.json(
        { success: false, error: 'Username atau password salah' },
        { status: 401 }
      );
    }
    
    // Update last login
    await executeQuery(
      'UPDATE admin SET last_login = NOW() WHERE id = ?',
      [adminData.id]
    );
    
    // Generate JWT token (for backward compatibility)
    const tokenPayload = {
      id: adminData.id,
      username: adminData.username,
      email: adminData.email,
      nama: adminData.nama,
      role: adminData.role
    };
    
    const token = generateToken(tokenPayload);
    
    // Generate session data for new dashboard system
    const sessionData = {
      adminId: adminData.id,
      username: adminData.username,
      email: adminData.email,
      nama: adminData.nama,
      role: adminData.role,
      timestamp: Date.now()
    };
    
    // Store session in database for tracking (optional)
    const userAgent = request.headers.get('user-agent') || '';
    const ipAddress = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown';
    
    const sessionToken = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    await executeQuery(
      'INSERT INTO admin_sessions (admin_id, token_hash, ip_address, user_agent, expires_at) VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 2 HOUR))',
      [adminData.id, sessionToken, ipAddress, userAgent]
    );
    
    // Create response
    const response = NextResponse.json({
      success: true,
      message: 'Login berhasil',
      admin: {
        id: adminData.id,
        username: adminData.username,
        email: adminData.email,
        nama: adminData.nama,
        role: adminData.role
      }
    });
    
    // Set legacy admin cookie (for backward compatibility)
    response.cookies.set('admin_token', token, {
      httpOnly: false,  // Sementara false untuk debugging
      secure: false,    // false untuk development
      sameSite: 'lax',
      maxAge: 24 * 60 * 60, // 24 jam
      path: '/'
    });
    
    // Set new session cookies for dashboard system (2 jam)
    response.cookies.set('dashboard-session', JSON.stringify(sessionData), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7200, // 2 jam
      path: '/'
    });
    
    // Legacy cookies for backward compatibility
    response.cookies.set('session-token', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7200, // 2 jam
      path: '/'
    });
    
    const expiryTime = Date.now() + (2 * 60 * 60 * 1000); // 2 jam
    response.cookies.set('session-expiry', expiryTime.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7200, // 2 jam
      path: '/'
    });
    

    
    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_token')?.value;
    
    if (token) {
      // Remove session from database
      await executeQuery(
        'DELETE FROM admin_sessions WHERE token_hash = ?',
        [token]
      );
    }
    
    // Clear the cookie
    const response = NextResponse.json({
      success: true,
      message: 'Logout berhasil'
    });
    
    response.cookies.set('admin_token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0
    });
    
    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}