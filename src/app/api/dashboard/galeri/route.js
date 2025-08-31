import { NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

// GET - Fetch all gallery items
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const search = searchParams.get('search') || '';
    const kategori = searchParams.get('kategori') || '';
    
    const offset = (page - 1) * limit;
    
    let whereClause = 'WHERE 1=1';
    let params = [];
    
    if (search) {
      whereClause += ' AND (judul LIKE ? OR deskripsi LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    if (kategori) {
      whereClause += ' AND kategori = ?';
      params.push(kategori);
    }
    
    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM galeri ${whereClause}`;
    const countResult = await executeQuery(countQuery, params);
    const total = countResult[0].total;
    
    // Get gallery data
    const query = `
      SELECT id, judul, deskripsi, gambar, kategori, tanggal_dibuat, tanggal_diperbarui
      FROM galeri 
      ${whereClause}
      ORDER BY tanggal_dibuat DESC
      LIMIT ? OFFSET ?
    `;
    
    const gallery = await executeQuery(query, [...params, limit, offset]);
    
    return NextResponse.json({
      success: true,
      data: gallery,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data galeri' },
      { status: 500 }
    );
  }
}

// POST - Create new gallery item
export async function POST(request) {
  try {
    const adminId = request.headers.get('x-admin-id');
    
    if (!adminId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const formData = await request.formData();
    const judul = formData.get('judul');
    const deskripsi = formData.get('deskripsi');
    const kategori = formData.get('kategori');
    const gambarCount = parseInt(formData.get('gambar_count') || '0');
    
    // Check for single image (backward compatibility)
    const singleGambar = formData.get('gambar');
    
    if (!judul || (gambarCount === 0 && !singleGambar)) {
      return NextResponse.json(
        { success: false, error: 'Judul dan gambar harus diisi' },
        { status: 400 }
      );
    }
    
    let gambarPath = null;
    const gambarPaths = [];
    
    // Create uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), 'public', 'uploads', 'galeri');
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }
    
    // Handle multiple image uploads
    if (gambarCount > 0) {
      for (let i = 0; i < gambarCount; i++) {
        const gambar = formData.get(`gambar_${i}`);
        if (gambar && gambar.size > 0) {
          const bytes = await gambar.arrayBuffer();
          const buffer = Buffer.from(bytes);
          
          // Generate unique filename
          const timestamp = Date.now() + i;
          const extension = gambar.name.split('.').pop();
          const filename = `${timestamp}.${extension}`;
          const filepath = join(uploadsDir, filename);
          
          await writeFile(filepath, buffer);
          gambarPaths.push(`/uploads/galeri/${filename}`);
        }
      }
      gambarPath = JSON.stringify(gambarPaths);
    } else if (singleGambar && singleGambar.size > 0) {
      // Handle single image (backward compatibility)
      const bytes = await singleGambar.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      const timestamp = Date.now();
      const extension = singleGambar.name.split('.').pop();
      const filename = `${timestamp}.${extension}`;
      const filepath = join(uploadsDir, filename);
      
      await writeFile(filepath, buffer);
      gambarPaths.push(`/uploads/galeri/${filename}`);
      gambarPath = JSON.stringify(gambarPaths);
    }
    
    const query = `
      INSERT INTO galeri (judul, deskripsi, gambar, kategori, admin_id, tanggal_dibuat, tanggal_diperbarui)
      VALUES (?, ?, ?, ?, ?, NOW(), NOW())
    `;
    
    const result = await executeQuery(query, [judul, deskripsi, gambarPath, kategori, adminId]);
    
    return NextResponse.json({
      success: true,
      message: 'Foto berhasil ditambahkan',
      data: { id: result.insertId }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Gagal menambahkan foto' },
      { status: 500 }
    );
  }
}