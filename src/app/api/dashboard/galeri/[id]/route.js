import { NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';
import { writeFile, mkdir, unlink } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

// GET - Fetch single gallery item by ID
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    
    const query = 'SELECT * FROM galeri WHERE id = ?';
    const gallery = await executeQuery(query, [id]);
    
    if (gallery.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Foto tidak ditemukan' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: gallery[0]
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data foto' },
      { status: 500 }
    );
  }
}

// PUT - Update gallery item
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const adminId = request.headers.get('x-admin-id');
    
    if (!adminId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // Check if gallery item exists
    const existingItem = await executeQuery('SELECT * FROM galeri WHERE id = ?', [id]);
    if (existingItem.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Foto tidak ditemukan' },
        { status: 404 }
      );
    }
    
    const formData = await request.formData();
    const judul = formData.get('judul');
    const deskripsi = formData.get('deskripsi');
    const kategori = formData.get('kategori');
    const gambarCount = parseInt(formData.get('gambar_count') || '0');
    const keepExistingImages = formData.get('keep_existing_images') === 'true';
    
    if (!judul) {
      return NextResponse.json(
        { success: false, error: 'Judul harus diisi' },
        { status: 400 }
      );
    }
    
    let gambarPath = existingItem[0].gambar; // Keep existing images by default
    
    // Handle multiple image uploads
    if (gambarCount > 0) {
      const gambarPaths = [];
      
      // Create uploads directory if it doesn't exist
      const uploadsDir = join(process.cwd(), 'public', 'uploads', 'galeri');
      if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
      }
      
      // If keeping existing images, parse and add them first
      if (keepExistingImages && existingItem[0].gambar) {
        try {
          const existingImages = Array.isArray(JSON.parse(existingItem[0].gambar)) 
            ? JSON.parse(existingItem[0].gambar) 
            : [existingItem[0].gambar];
          gambarPaths.push(...existingImages);
        } catch (error) {
          // If parsing fails, treat as single image
          gambarPaths.push(existingItem[0].gambar);
        }
      } else if (!keepExistingImages && existingItem[0].gambar) {
        // Delete old images if not keeping them
        try {
          const oldImages = Array.isArray(JSON.parse(existingItem[0].gambar)) 
            ? JSON.parse(existingItem[0].gambar) 
            : [existingItem[0].gambar];
          
          for (const oldImage of oldImages) {
            const oldImagePath = join(process.cwd(), 'public', oldImage);
            if (existsSync(oldImagePath)) {
              await unlink(oldImagePath);
            }
          }
        } catch (error) {
          // Error deleting old images - continue with update
        }
      }
      
      // Process each uploaded image
      for (let i = 0; i < gambarCount; i++) {
        const gambar = formData.get(`gambar_${i}`);
         if (gambar && gambar.size > 0) {
           const bytes = await gambar.arrayBuffer();
           const buffer = Buffer.from(bytes);
           
           // Generate unique filename
           const timestamp = Date.now() + i; // Add index to ensure uniqueness
           const extension = gambar.name.split('.').pop();
           const filename = `${timestamp}.${extension}`;
           const filepath = join(uploadsDir, filename);
           
           await writeFile(filepath, buffer);
           gambarPaths.push(`/uploads/galeri/${filename}`);
         }
       }
       
       // Always store as JSON array for consistency
        gambarPath = JSON.stringify(gambarPaths);
    }
    // If gambarCount is 0 in edit mode, keep existing images (gambarPath already set to existing)
    
    const query = `
      UPDATE galeri 
      SET judul = ?, deskripsi = ?, gambar = ?, kategori = ?, tanggal_diperbarui = NOW()
      WHERE id = ?
    `;
    
    await executeQuery(query, [judul, deskripsi, gambarPath, kategori, id]);
    
    return NextResponse.json({
      success: true,
      message: 'Foto berhasil diperbarui'
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Gagal memperbarui foto' },
      { status: 500 }
    );
  }
}

// DELETE - Delete gallery item
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const adminId = request.headers.get('x-admin-id');
    
    if (!adminId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // Check if gallery item exists and get image path
    const existingItem = await executeQuery('SELECT * FROM galeri WHERE id = ?', [id]);
    if (existingItem.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Foto tidak ditemukan' },
        { status: 404 }
      );
    }
    
    // Delete image file if exists
    if (existingItem[0].gambar) {
      const imagePath = join(process.cwd(), 'public', existingItem[0].gambar);
      try {
        if (existsSync(imagePath)) {
          await unlink(imagePath);
        }
      } catch (error) {
        // Error deleting image - continue with deletion
      }
    }
    
    // Delete gallery item from database
    await executeQuery('DELETE FROM galeri WHERE id = ?', [id]);
    
    return NextResponse.json({
      success: true,
      message: 'Foto berhasil dihapus'
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Gagal menghapus foto' },
      { status: 500 }
    );
  }
}