import { NextResponse } from 'next/server';
import { getConnection, initializeDatabase } from '@/lib/db';

// GET - Ambil semua data hubungi-kami
export async function GET(request) {
  try {
    await initializeDatabase();
    const connection = await getConnection();
    
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // 'contact', 'social', 'faq'
    
    let query;
    let params = [];
    
    if (type) {
      query = 'SELECT * FROM hubungi_kami WHERE type = ? ORDER BY urutan ASC';
      params = [type];
    } else {
      query = 'SELECT * FROM hubungi_kami ORDER BY type ASC, urutan ASC';
    }
    
    const [rows] = await connection.execute(query, params);
    connection.release();
    
    return NextResponse.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Error fetching hubungi-kami data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch data' },
      { status: 500 }
    );
  }
}

// POST - Tambah data hubungi-kami baru
export async function POST(request) {
  try {
    await initializeDatabase();
    const connection = await getConnection();
    
    const body = await request.json();
    const { type, title, content, icon, link, color, urutan } = body;
    
    if (!type || !title) {
      return NextResponse.json(
        { success: false, error: 'Type dan title wajib diisi' },
        { status: 400 }
      );
    }
    
    const query = `
      INSERT INTO hubungi_kami (type, title, content, icon, link, color, urutan, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;
    
    const [result] = await connection.execute(query, [
      type,
      title,
      content || null,
      icon || null,
      link || null,
      color || null,
      urutan || 0
    ]);
    
    connection.release();
    
    return NextResponse.json({
      success: true,
      data: {
        id: result.insertId,
        type,
        title,
        content,
        icon,
        link,
        color,
        urutan
      },
      message: 'Data berhasil ditambahkan'
    });
  } catch (error) {
    console.error('Error creating hubungi-kami data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create data' },
      { status: 500 }
    );
  }
}

// PUT - Update data hubungi-kami
export async function PUT(request) {
  try {
    await initializeDatabase();
    const connection = await getConnection();
    
    const body = await request.json();
    const { id, type, title, content, icon, link, color, urutan } = body;
    
    if (!id || !type || !title) {
      return NextResponse.json(
        { success: false, error: 'ID, type, dan title wajib diisi' },
        { status: 400 }
      );
    }
    
    const query = `
      UPDATE hubungi_kami 
      SET type = ?, title = ?, content = ?, icon = ?, link = ?, color = ?, urutan = ?, updated_at = NOW()
      WHERE id = ?
    `;
    
    const [result] = await connection.execute(query, [
      type,
      title,
      content || null,
      icon || null,
      link || null,
      color || null,
      urutan || 0,
      id
    ]);
    
    connection.release();
    
    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, error: 'Data tidak ditemukan' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Data berhasil diperbarui'
    });
  } catch (error) {
    console.error('Error updating hubungi-kami data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update data' },
      { status: 500 }
    );
  }
}

// DELETE - Hapus data hubungi-kami
export async function DELETE(request) {
  try {
    await initializeDatabase();
    const connection = await getConnection();
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID wajib diisi' },
        { status: 400 }
      );
    }
    
    const query = 'DELETE FROM hubungi_kami WHERE id = ?';
    const [result] = await connection.execute(query, [id]);
    
    connection.release();
    
    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, error: 'Data tidak ditemukan' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Data berhasil dihapus'
    });
  } catch (error) {
    console.error('Error deleting hubungi-kami data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete data' },
      { status: 500 }
    );
  }
}