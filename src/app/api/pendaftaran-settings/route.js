import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

// GET - Ambil pengaturan halaman pendaftaran
export async function GET() {
  let connection;
  try {
    connection = await getConnection();
    
    // Ambil pengaturan dari tabel settings
    const [settings] = await connection.execute(
      'SELECT * FROM settings WHERE category = "pendaftaran"'
    );
    
    // Default settings jika belum ada
    const defaultSettings = {
      hero_title: 'Pendaftaran Siswa Baru',
      hero_subtitle: 'TK Darussalam - Tahun Ajaran 2024/2025',
      hero_description: 'Bergabunglah dengan keluarga besar TK Darussalam untuk memberikan pendidikan terbaik bagi putra-putri Anda.',
      programs: [
        {
          id: 'regular-half-day',
          name: 'Regular Half Day',
          price: 'Rp 500.000',
          duration: '07:30 - 11:30',
          features: [
            'Pembelajaran akademik dasar',
            'Kegiatan bermain edukatif',
            'Snack sehat',
            'Laporan perkembangan bulanan'
          ]
        },
        {
          id: 'full-day',
          name: 'Full Day',
          price: 'Rp 800.000',
          duration: '07:30 - 15:30',
          features: [
            'Pembelajaran akademik lengkap',
            'Kegiatan ekstrakurikuler',
            'Makan siang + 2x snack',
            'Istirahat siang',
            'Laporan perkembangan mingguan',
            'Konsultasi psikolog anak'
          ]
        }
      ],
      requirements: [
        'Fotokopi Akta Kelahiran',
        'Fotokopi Kartu Keluarga',
        'Pas foto anak 3x4 (3 lembar)',
        'Fotokopi KTP orang tua',
        'Surat keterangan sehat dari dokter',
        'Formulir pendaftaran yang telah diisi lengkap'
      ],
      timeline: [
        {
          phase: 'Pendaftaran',
          date: 'Januari - Maret 2024',
          description: 'Periode pendaftaran siswa baru dibuka'
        },
        {
          phase: 'Seleksi',
          date: 'April 2024',
          description: 'Proses seleksi dan wawancara calon siswa'
        },
        {
          phase: 'Pengumuman',
          date: 'Mei 2024',
          description: 'Pengumuman hasil seleksi siswa baru'
        },
        {
          phase: 'Daftar Ulang',
          date: 'Juni 2024',
          description: 'Proses daftar ulang siswa yang diterima'
        }
      ],
      contact_info: {
        phone: '(021) 123-4567',
        whatsapp: '08123456789',
        email: 'info@tkdarussalam.sch.id',
        address: 'Jl. Pendidikan No. 123, Jakarta Selatan'
      }
    };
    
    // Konversi settings dari database ke format yang dibutuhkan
    const settingsMap = {};
    settings.forEach(setting => {
      try {
        settingsMap[setting.key] = JSON.parse(setting.value);
      } catch {
        settingsMap[setting.key] = setting.value;
      }
    });
    
    // Merge dengan default settings
    const finalSettings = { ...defaultSettings, ...settingsMap };
    
    return NextResponse.json({
      success: true,
      data: finalSettings
    });
    
  } catch (error) {
    console.error('Error fetching pendaftaran settings:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil pengaturan pendaftaran' },
      { status: 500 }
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// PUT - Update pengaturan halaman pendaftaran
export async function PUT(request) {
  let connection;
  try {
    const body = await request.json();
    connection = await getConnection();
    
    // Update setiap setting
    for (const [key, value] of Object.entries(body)) {
      const stringValue = typeof value === 'object' ? JSON.stringify(value) : value;
      
      await connection.execute(
        `INSERT INTO settings (category, \`key\`, value) 
         VALUES ('pendaftaran', ?, ?) 
         ON DUPLICATE KEY UPDATE value = VALUES(value), updated_at = NOW()`,
        [key, stringValue]
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Pengaturan pendaftaran berhasil diperbarui'
    });
    
  } catch (error) {
    console.error('Error updating pendaftaran settings:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui pengaturan pendaftaran' },
      { status: 500 }
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}