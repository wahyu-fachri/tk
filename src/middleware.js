import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/db';

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  
  // Handle new dashboard routes with session-based authentication
  if (pathname.startsWith('/dashboard')) {
    const sessionCookie = request.cookies.get('dashboard-session');
    
    if (!sessionCookie) {
      return NextResponse.redirect(new URL('/dashboard/login', request.url));
    }
    
    try {
      // Validate cookie value before parsing
      if (!sessionCookie.value || sessionCookie.value === 'undefined' || sessionCookie.value === 'null' || sessionCookie.value.trim() === '') {
        return NextResponse.json(
          { success: false, error: 'Session tidak valid' },
          { status: 401 }
        );
      }
      
      const sessionData = JSON.parse(sessionCookie.value);
      const now = Date.now();
      
      // Validate session data structure
      if (!sessionData || typeof sessionData !== 'object' || !sessionData.timestamp || !sessionData.adminId) {
        return NextResponse.json(
          { success: false, error: 'Session data tidak valid' },
          { status: 401 }
        );
      }
      
      // Cek apakah session sudah expired (2 jam = 7200000 ms)
      if (now - sessionData.timestamp > 7200000) {
        const response = NextResponse.redirect(new URL('/dashboard/login', request.url));
        response.cookies.delete('dashboard-session');
        return response;
      }
      
      // Update timestamp untuk extend session
      const updatedSession = {
        ...sessionData,
        timestamp: now
      };
      
      const response = NextResponse.next();
      response.cookies.set('dashboard-session', JSON.stringify(updatedSession), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7200 // 2 jam
      });
      
      return response;
    } catch (error) {
      const response = NextResponse.redirect(new URL('/dashboard/login', request.url));
      response.cookies.delete('dashboard-session');
      return response;
    }
  }
  
  // Handle login page - redirect to dashboard if already authenticated
  if (pathname === '/login') {
    const sessionToken = request.cookies.get('session-token')?.value;
    const sessionExpiry = request.cookies.get('session-expiry')?.value;
    
    if (sessionToken && sessionExpiry) {
      const now = new Date().getTime();
      const expiryTime = parseInt(sessionExpiry);
      
      // If session is still valid, redirect to dashboard
      if (now <= expiryTime) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }
  }
  
  // Legacy admin routes support (for backward compatibility)
  if (pathname.startsWith('/admin')) {
    // Allow access to main admin page (login page) without token
    if (pathname === '/admin') {
      return NextResponse.next();
    }

    // Get token from cookies for other admin routes
    const token = request.cookies.get('admin_token')?.value;

    if (!token) {
      // Redirect to admin page (which has integrated login) if no token
      return NextResponse.redirect(new URL('/admin', request.url));
    }

    try {
      // Verify token
      const decoded = await verifyToken(token);
      
      if (!decoded) {
        // Invalid token, redirect to admin page
        const response = NextResponse.redirect(new URL('/admin', request.url));
        response.cookies.set('admin_token', '', {
          httpOnly: true,
          secure: false,
          sameSite: 'lax',
          maxAge: 0,
          path: '/'
        });
        return response;
      }

      // Add user info to request headers for use in API routes
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('x-admin-id', decoded.id.toString());
      requestHeaders.set('x-admin-username', decoded.username);
      requestHeaders.set('x-admin-role', decoded.role || 'admin');

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    } catch (error) {
      // Invalid token, redirect to admin page
      const response = NextResponse.redirect(new URL('/admin', request.url));
      response.cookies.set('admin_token', '', {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 0,
        path: '/'
      });
      return response;
    }
  }

  // Check if the request is for admin API routes
  if (request.nextUrl.pathname.startsWith('/api/admin')) {
    // Skip authentication for login API
    if (request.nextUrl.pathname === '/api/auth/login') {
      return NextResponse.next();
    }

    // Get token from cookies
    const token = request.cookies.get('admin_token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Token tidak ditemukan' },
        { status: 401 }
      );
    }

    try {
      // Verify token
      const decoded = verifyToken(token);
      
      if (!decoded) {
        return NextResponse.json(
          { success: false, error: 'Token tidak valid' },
          { status: 401 }
        );
      }

      // Add user info to request headers

      const requestHeaders = new Headers(request.headers);
      
      // Safe access to decoded properties
      if (decoded && decoded.id) {
        requestHeaders.set('x-admin-id', decoded.id.toString());
      }
      if (decoded && decoded.username) {
        requestHeaders.set('x-admin-username', decoded.username);
      }
      if (decoded && decoded.role) {
        requestHeaders.set('x-admin-role', decoded.role);
      } else {
        requestHeaders.set('x-admin-role', 'admin');
      }

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    } catch (error) {
      return NextResponse.json(
        { success: false, error: 'Token tidak valid' },
        { status: 401 }
      );
    }
  }

  // Handle API dashboard routes
  if (pathname.startsWith('/api/dashboard')) {
    const sessionCookie = request.cookies.get('dashboard-session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { success: false, error: 'Session tidak ditemukan' },
        { status: 401 }
      );
    }
    
    try {
      const sessionData = JSON.parse(sessionCookie.value);
      const now = Date.now();
      
      // Cek apakah session sudah expired (2 jam = 7200000 ms)
      if (now - sessionData.timestamp > 7200000) {
        return NextResponse.json(
          { success: false, error: 'Session expired' },
          { status: 401 }
        );
      }
      
      // Add user info to request headers
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('x-admin-id', sessionData.adminId.toString());
      requestHeaders.set('x-admin-username', sessionData.username);
      requestHeaders.set('x-admin-role', sessionData.role || 'admin');
      
      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    } catch (error) {
      return NextResponse.json(
        { success: false, error: 'Session tidak valid' },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/login',
    '/admin/:path*',
    '/api/admin/:path*',
    '/api/dashboard/:path*'
  ]
};