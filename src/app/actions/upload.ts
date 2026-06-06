'use server';

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';
import sharp from 'sharp';

/**
 * Server Action to securely upload images to Supabase Storage.
 * - Enforces authentication
 * - Verifies magic numbers (via sharp)
 * - Strips EXIF metadata (via sharp)
 * - Converts to optimized WebP
 */
export async function uploadSecureImage(formData: FormData): Promise<{ url?: string; path?: string; error?: string }> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { error: 'Unauthorized' };
    }

    const file = formData.get('file') as File;
    const bucket = formData.get('bucket') as string;
    const folder = formData.get('folder') as string || user.id;

    if (!file || !bucket) {
      return { error: 'Missing file or bucket' };
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let processedBuffer: Buffer;
    let finalContentType = 'application/octet-stream';
    let fileExtension = 'bin';

    // 1. Detect if it's a PDF by Magic Number (%PDF-)
    // Hex: 25 50 44 46 2D
    const isPdf = buffer.length > 5 && 
                  buffer[0] === 0x25 && 
                  buffer[1] === 0x50 && 
                  buffer[2] === 0x44 && 
                  buffer[3] === 0x46 && 
                  buffer[4] === 0x2d;

    if (isPdf) {
      // It's a valid PDF, bypass sharp
      processedBuffer = buffer;
      finalContentType = 'application/pdf';
      fileExtension = 'pdf';
    } else {
      // 2. Process image using Sharp
      // This implicitly validates the magic number. If the buffer is not a valid image format,
      // sharp will throw an error, protecting us from MIME spoofing.
      // EXIF metadata is stripped by default.
      processedBuffer = await sharp(buffer)
        .webp({ quality: 80 }) // Convert everything to WebP for modern web performance
        .toBuffer();
      
      finalContentType = 'image/webp';
      fileExtension = 'webp';
    }

    // Generate a secure, randomized filename
    const uniqueId = Math.random().toString(36).substring(2, 15) + '_' + Date.now();
    const fileName = `${uniqueId}.${fileExtension}`;
    const filePath = `${folder}/${fileName}`;

    // 3. Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filePath, processedBuffer, {
        contentType: finalContentType,
        upsert: false,
      });

    if (uploadError) {
      logger.error(uploadError, { extra: { message: 'Supabase storage upload failed', bucket, filePath } });
      return { error: uploadError.message };
    }

    // 3. Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return { url: publicUrl, path: filePath };
  } catch (error: any) {
    logger.error(error, { extra: { message: 'Image processing or upload failed (Possible invalid magic number or spoofed file)' } });
    return { error: 'Geçersiz veya bozuk görsel dosyası.' };
  }
}
