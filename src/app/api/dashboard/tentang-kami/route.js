import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const dataFilePath = path.join(process.cwd(), 'src', 'data', 'tentang-kami.js');

// GET - Ambil data tentang kami
export async function GET() {
  try {
    const fileContent = fs.readFileSync(dataFilePath, 'utf8');
    
    // Extract data dari file JavaScript
    const dataMatch = fileContent.match(/export const tentangKamiData = ({[\s\S]*?});/);
    if (!dataMatch) {
      throw new Error('Data tidak ditemukan');
    }
    
    // Evaluasi object JavaScript (hati-hati dengan security)
    const dataString = dataMatch[1];
    const data = eval(`(${dataString})`);
    
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error reading tentang-kami data:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data' },
      { status: 500 }
    );
  }
}

// PUT - Update data tentang kami
export async function PUT(request) {
  try {
    const updatedData = await request.json();
    
    // Format data menjadi string JavaScript
    const dataString = `// Data konten untuk halaman Tentang Kami
export const tentangKamiData = ${JSON.stringify(updatedData, null, 2).replace(/"([^"]+)":/g, '$1:')};
`;
    
    // Tulis ke file
    fs.writeFileSync(dataFilePath, dataString, 'utf8');
    
    return NextResponse.json({ 
      success: true, 
      message: 'Data berhasil diperbarui' 
    });
  } catch (error) {
    console.error('Error updating tentang-kami data:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memperbarui data' },
      { status: 500 }
    );
  }
}