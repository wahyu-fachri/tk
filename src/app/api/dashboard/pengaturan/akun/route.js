import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import db from '@/lib/db';

// Middleware untuk verifikasi token
function verifyToken(request) {
  const cookieStore = cookies();
  const token = cookieStore.get('token')?.value;
  
  if (!token) {
    return null;
  }
  
  try {
    return jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
  } catch (error) {
    return null;
  }
}

// GET - Ambil data akun
export async function GET(request) {
  try {
    const user = verifyToken(request);
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const [rows] = await db.execute(
      'SELECT id, nama, email, username FROM users WHERE id = ?',
      [user.id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, message: 'User tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Error fetching akun data:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update data akun
export async function PUT(request) {
  try {
    const user = verifyToken(request);
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { nama, email, username } = await request.json();

    // Validasi input
    if (!nama || !email || !username) {
      return NextResponse.json(
        { success: false, message: 'Semua field harus diisi' },
        { status: 400 }
      );
    }

    // Cek apakah email atau username sudah digunakan oleh user lain
    const [existingUsers] = await db.execute(
      'SELECT id FROM users WHERE (email = ? OR username = ?) AND id != ?',
      [email, username, user.id]
    );

    if (existingUsers.length > 0) {
      return NextResponse.json(
        { success: false, message: 'Email atau username sudah digunakan' },
        { status: 400 }
      );
    }

    // Update data user
    await db.execute(
      'UPDATE users SET nama = ?, email = ?, username = ?, updated_at = NOW() WHERE id = ?',
      [nama, email, username, user.id]
    );

    return NextResponse.json({
      success: true,
      message: 'Data akun berhasil diperbarui'
    });
  } catch (error) {
    console.error('Error updating akun data:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}