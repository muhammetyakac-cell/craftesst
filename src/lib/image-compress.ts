import imageCompression from 'browser-image-compression';

/**
 * Browser-side image compression using browser-image-compression.
 * Resizes the image to a maximum width/height and compresses it using JPEG/WebP quality settings.
 */
export async function compressImage(file: File, maxWidth = 1200, maxSizeMB = 0.5): Promise<Blob | File> {
  // If not an image, return original file
  if (!file.type.startsWith('image/')) {
    return file;
  }

  // We skip compression for very small files (under 150KB)
  if (file.size < 150 * 1024) {
    return file;
  }

  const options = {
    maxSizeMB: maxSizeMB,
    maxWidthOrHeight: maxWidth,
    useWebWorker: true,
  };

  try {
    const compressedFile = await imageCompression(file, options);
    return compressedFile;
  } catch (error) {
    console.error('Error compressing image:', error);
    return file; // Fallback to original file
  }
}
