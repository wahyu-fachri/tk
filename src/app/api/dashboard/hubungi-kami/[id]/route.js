import { NextResponse } from 'next/server';
import { getConnection, initializeDatabase } from '@/lib/db';

// GET - Ambil data hubungi-kami berdasarkan ID
export async function GET(request, { params }) {
  try {
    await initializeDatabase();
    const connection = await getConnection();
    
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID wajib diisi' },
        { status: 400 }
      );
    }
    
    const query = 'SELECT * FROM hubungi_kami WHERE id = ?';
    const [rows] = await connection.execute(query, [id]);
    
    connection.release();
    
    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Data tidak ditemukan' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Error fetching hubungi-kami data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch data' },
      { status: 500 }
    );
  }
}

// PUT - Update data hubungi-kami berdasarkan ID
export async function PUT(request, { params }) {
  try {
    await initializeDatabase();
    const connection = await getConnection();
    
    const { id } = await params;
    const body = await request.json();
    const { type, title, content, icon, link, color, urutan } = body;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID wajib diisi' },
        { status: 400 }
      );
    }
    
    if (!type || !title) {
      return NextResponse.json(
        { success: false, error: 'Type dan title wajib diisi' },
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

// DELETE - Hapus data hubungi-kami berdasarkan ID
export async function DELETE(request, { params }) {
  try {
    await initializeDatabase();
    const connection = await getConnection();
    
    const { id } = await params;
    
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