import { NextResponse } from 'next/server';
import { executeQuery, initializeDatabase } from '@/lib/db';

// GET - Ambil data halaman hubungi kami
export async function GET(request) {
  try {
    await initializeDatabase();
    
    // Ambil semua data hubungi kami
    const contactData = await executeQuery(
      'SELECT * FROM hubungi_kami ORDER BY type, urutan ASC'
    );
    
    // Kelompokkan data berdasarkan type
    const groupedData = {
      contact: contactData.filter(item => item.type === 'contact'),
      social: contactData.filter(item => item.type === 'social'),
      faq: contactData.filter(item => item.type === 'faq')
    };
    
    return NextResponse.json({
      success: true,
      data: groupedData
    });
    
  } catch (error) {
    console.error('Error fetching contact data:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil data hubungi kami' },
      { status: 500 }
    );
  }
}

// PUT - Update data halaman hubungi kami
export async function PUT(request) {
  try {
    await initializeDatabase();
    const body = await request.json();
    const { type, data } = body;
    
    if (!type || !data) {
      return NextResponse.json(
        { success: false, message: 'Type dan data harus diisi' },
        { status: 400 }
      );
    }
    
    // Hapus data lama untuk type ini
    await executeQuery('DELETE FROM hubungi_kami WHERE type = ?', [type]);
    
    // Insert data baru
    for (let i = 0; i < data.length; i++) {
      const item = data[i];
      await executeQuery(
        'INSERT INTO hubungi_kami (type, title, content, icon, link, color, urutan) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [type, item.title, item.content, item.icon || null, item.link || null, item.color || null, i]
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Data berhasil diperbarui'
    });
    
  } catch (error) {
    console.error('Error updating contact data:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui data' },
      { status: 500 }
    );
  }
}