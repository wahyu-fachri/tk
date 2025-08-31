import { NextResponse } from 'next/server';
import { executeQuery, initializeDatabase, getConnection } from '@/lib/db';
import { verifyToken } from '@/lib/db';

// GET - Ambil detail pesan berdasarkan ID
export async function GET(request, { params }) {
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
    
    const { id } = params;
    
    // Ambil detail pesan
    const [messages] = await connection.execute(
      'SELECT * FROM pesan_kontak WHERE id = ?',
      [id]
    );
    
    if (messages.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Pesan tidak ditemukan' },
        { status: 404 }
      );
    }
    
    // Update status menjadi 'dibaca' jika masih 'baru'
    if (messages[0].status === 'baru') {
      await connection.execute(
        'UPDATE pesan_kontak SET status = "dibaca", tanggal_dibaca = NOW() WHERE id = ?',
        [id]
      );
      messages[0].status = 'dibaca';
      messages[0].tanggal_dibaca = new Date();
    }
    
    return NextResponse.json({
      success: true,
      data: messages[0]
    });
    
  } catch (error) {
    console.error('Error fetching message:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil detail pesan' },
      { status: 500 }
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// PUT - Update status pesan atau catatan admin
export async function PUT(request, { params }) {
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
    
    const { id } = params;
    const body = await request.json();
    const { status, catatan_admin } = body;
    
    // Validasi status
    const validStatuses = ['baru', 'dibaca', 'dibalas'];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, message: 'Status tidak valid' },
        { status: 400 }
      );
    }
    
    // Cek apakah pesan ada
    const [existingMessages] = await connection.execute(
      'SELECT id FROM pesan_kontak WHERE id = ?',
      [id]
    );
    
    if (existingMessages.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Pesan tidak ditemukan' },
        { status: 404 }
      );
    }
    
    // Build update query
    let updateFields = [];
    let updateValues = [];
    
    if (status) {
      updateFields.push('status = ?');
      updateValues.push(status);
      
      if (status === 'dibaca' || status === 'dibalas') {
        updateFields.push('tanggal_dibaca = NOW()');
      }
    }
    
    if (catatan_admin !== undefined) {
      updateFields.push('catatan_admin = ?');
      updateValues.push(catatan_admin);
    }
    
    if (updateFields.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Tidak ada data yang diupdate' },
        { status: 400 }
      );
    }
    
    updateValues.push(id);
    
    // Update pesan
    await connection.execute(
      `UPDATE pesan_kontak SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );
    
    return NextResponse.json({
      success: true,
      message: 'Pesan berhasil diperbarui'
    });
    
  } catch (error) {
    console.error('Error updating message:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui pesan' },
      { status: 500 }
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// DELETE - Hapus pesan
export async function DELETE(request, { params }) {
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
    
    const { id } = params;
    
    // Cek apakah pesan ada
    const [existingMessages] = await connection.execute(
      'SELECT id FROM pesan_kontak WHERE id = ?',
      [id]
    );
    
    if (existingMessages.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Pesan tidak ditemukan' },
        { status: 404 }
      );
    }
    
    // Hapus pesan
    await connection.execute(
      'DELETE FROM pesan_kontak WHERE id = ?',
      [id]
    );
    
    return NextResponse.json({
      success: true,
      message: 'Pesan berhasil dihapus'
    });
    
  } catch (error) {
    console.error('Error deleting message:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal menghapus pesan' },
      { status: 500 }
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}