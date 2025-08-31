import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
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

// GET - Ambil pengaturan website
export async function GET(request) {
  try {
    const user = verifyToken(request);
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Cek apakah tabel website_settings sudah ada
    try {
      const [rows] = await db.execute(
        'SELECT * FROM website_settings ORDER BY id DESC LIMIT 1'
      );

      if (rows.length > 0) {
        return NextResponse.json({
          success: true,
          data: rows[0]
        });
      }
    } catch (error) {
      // Jika tabel belum ada, buat tabel dan data default
      await db.execute(`
        CREATE TABLE IF NOT EXISTS website_settings (
          id INT AUTO_INCREMENT PRIMARY KEY,
          namaSekolah VARCHAR(255) NOT NULL DEFAULT 'TK Darussalam Asahan',
          alamat TEXT,
          telepon VARCHAR(50),
          email VARCHAR(255),
          deskripsi TEXT,
          visi TEXT,
          misi TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);

      // Insert data default
      await db.execute(`
        INSERT INTO website_settings (namaSekolah, alamat, telepon, email, deskripsi, visi, misi)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        'TK Darussalam Asahan',
        'Jl. Pendidikan No. 123, Asahan, Sumatera Utara',
        '(0623) 123456',
        'info@tkdarussalam.com',
        'TK Darussalam Asahan adalah lembaga pendidikan anak usia dini yang berkomitmen memberikan pendidikan berkualitas dengan nilai-nilai islami.',
        'Menjadi lembaga pendidikan anak usia dini terdepan yang menghasilkan generasi cerdas, berkarakter, dan berakhlak mulia.',
        'Memberikan pendidikan berkualitas dengan pendekatan islami dan modern untuk mengembangkan potensi anak secara optimal.'
      ]);

      const [newRows] = await db.execute(
        'SELECT * FROM website_settings ORDER BY id DESC LIMIT 1'
      );

      return NextResponse.json({
        success: true,
        data: newRows[0]
      });
    }

    // Return data default jika tidak ada data
    return NextResponse.json({
      success: true,
      data: {
        namaSekolah: 'TK Darussalam Asahan',
        alamat: 'Jl. Pendidikan No. 123, Asahan, Sumatera Utara',
        telepon: '(0623) 123456',
        email: 'info@tkdarussalam.com',
        deskripsi: 'TK Darussalam Asahan adalah lembaga pendidikan anak usia dini yang berkomitmen memberikan pendidikan berkualitas dengan nilai-nilai islami.',
        visi: 'Menjadi lembaga pendidikan anak usia dini terdepan yang menghasilkan generasi cerdas, berkarakter, dan berakhlak mulia.',
        misi: 'Memberikan pendidikan berkualitas dengan pendekatan islami dan modern untuk mengembangkan potensi anak secara optimal.'
      }
    });
  } catch (error) {
    console.error('Error fetching website settings:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update pengaturan website
export async function PUT(request) {
  try {
    const user = verifyToken(request);
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { namaSekolah, alamat, telepon, email, deskripsi, visi, misi } = await request.json();

    // Validasi input
    if (!namaSekolah || !alamat || !telepon || !email || !deskripsi || !visi || !misi) {
      return NextResponse.json(
        { success: false, message: 'Semua field harus diisi' },
        { status: 400 }
      );
    }

    // Pastikan tabel ada
    await db.execute(`
      CREATE TABLE IF NOT EXISTS website_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        namaSekolah VARCHAR(255) NOT NULL,
        alamat TEXT,
        telepon VARCHAR(50),
        email VARCHAR(255),
        deskripsi TEXT,
        visi TEXT,
        misi TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Cek apakah sudah ada data
    const [existingRows] = await db.execute(
      'SELECT id FROM website_settings LIMIT 1'
    );

    if (existingRows.length > 0) {
      // Update data yang sudah ada
      await db.execute(
        'UPDATE website_settings SET namaSekolah = ?, alamat = ?, telepon = ?, email = ?, deskripsi = ?, visi = ?, misi = ?, updated_at = NOW() WHERE id = ?',
        [namaSekolah, alamat, telepon, email, deskripsi, visi, misi, existingRows[0].id]
      );
    } else {
      // Insert data baru
      await db.execute(
        'INSERT INTO website_settings (namaSekolah, alamat, telepon, email, deskripsi, visi, misi) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [namaSekolah, alamat, telepon, email, deskripsi, visi, misi]
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Pengaturan website berhasil diperbarui'
    });
  } catch (error) {
    console.error('Error updating website settings:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}