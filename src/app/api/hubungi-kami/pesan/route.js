import { NextResponse } from 'next/server';
import { executeQuery, initializeDatabase, getConnection } from '@/lib/db';
import { verifyToken } from '@/lib/db';

// POST - Simpan pesan dari form kontak
export async function POST(request) {
  let connection;
  try {
    await initializeDatabase();
    connection = await getConnection();
    
    // Buat tabel pesan jika belum ada
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS pesan_kontak (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nama VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        telepon VARCHAR(20),
        subjek VARCHAR(255) NOT NULL,
        pesan TEXT NOT NULL,
        status ENUM('baru', 'dibaca', 'dibalas') DEFAULT 'baru',
        ip_address VARCHAR(45),
        user_agent TEXT,
        tanggal_kirim TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        tanggal_dibaca TIMESTAMP NULL,
        catatan_admin TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    const body = await request.json();
    const { nama, email, telepon, subjek, pesan } = body;
    
    // Validasi input
    if (!nama || !email || !subjek || !pesan) {
      return NextResponse.json(
        { success: false, message: 'Nama, email, subjek, dan pesan harus diisi' },
        { status: 400 }
      );
    }
    
    // Validasi email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Format email tidak valid' },
        { status: 400 }
      );
    }
    
    // Ambil IP address dan user agent
    const ipAddress = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown';
    const userAgent = request.headers.get('user-agent') || '';
    
    // Simpan pesan ke database
    const [result] = await connection.execute(
      'INSERT INTO pesan_kontak (nama, email, telepon, subjek, pesan, ip_address, user_agent) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [nama, email, telepon || null, subjek, pesan, ipAddress, userAgent]
    );
    
    return NextResponse.json({
      success: true,
      message: 'Pesan berhasil dikirim! Kami akan segera menghubungi Anda.',
      id: result.insertId
    });
    
  } catch (error) {
    console.error('Error saving message:', error);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan. Silakan coba lagi nanti.' },
      { status: 500 }
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// GET - Ambil daftar pesan (untuk admin)
export async function GET(request) {
  let connection;
  try {
    // Verifikasi token admin
    const user = verifyToken(request);
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    await initializeDatabase();
    connection = await getConnection();
    
    // Ambil parameter query
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const status = searchParams.get('status') || '';
    const search = searchParams.get('search') || '';
    
    const offset = (page - 1) * limit;
    
    // Build query conditions
    let whereConditions = [];
    let queryParams = [];
    
    if (status) {
      whereConditions.push('status = ?');
      queryParams.push(status);
    }
    
    if (search) {
      whereConditions.push('(nama LIKE ? OR email LIKE ? OR subjek LIKE ? OR pesan LIKE ?)');
      const searchTerm = `%${search}%`;
      queryParams.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }
    
    const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';
    
    // Ambil total count
    const [countResult] = await connection.execute(
      `SELECT COUNT(*) as total FROM pesan_kontak ${whereClause}`,
      queryParams
    );
    const total = countResult[0].total;
    
    // Ambil data pesan
    const [messages] = await connection.execute(
      `SELECT * FROM pesan_kontak ${whereClause} ORDER BY tanggal_kirim DESC LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset]
    );
    
    // Hitung statistik
    const [stats] = await connection.execute(`
      SELECT 
        COUNT(*) as total_pesan,
        SUM(CASE WHEN status = 'baru' THEN 1 ELSE 0 END) as pesan_baru,
        SUM(CASE WHEN status = 'dibaca' THEN 1 ELSE 0 END) as pesan_dibaca,
        SUM(CASE WHEN status = 'dibalas' THEN 1 ELSE 0 END) as pesan_dibalas
      FROM pesan_kontak
    `);
    
    return NextResponse.json({
      success: true,
      data: {
        messages,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        },
        stats: stats[0]
      }
    });
    
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil data pesan' },
      { status: 500 }
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}