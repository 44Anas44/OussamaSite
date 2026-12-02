import { hasRemoteApi, uploadRemoteImage } from '../data/contentApi';

const MAX_IMAGE_BYTES = 450_000;
const MAX_DIMENSION = 1400;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('The image could not be read.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('The image could not be loaded.'));
    image.src = src;
  });
}

function approxBytes(dataUrl: string): number {
  return Math.round((dataUrl.length * 3) / 4);
}

/**
 * Turn a picked file into a data URL suitable for localStorage.
 *
 * Small files (and SVG/GIF) are kept intact. Larger photos are resized and
 * converted to WebP so a handful of images fit within the browser's storage
 * quota without losing too much visible quality.
 */
export async function prepareImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (PNG, JPG, WebP, GIF or SVG).');
  }

  if (hasRemoteApi()) {
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error('This image is larger than 10 MB. Choose a smaller file or paste a URL.');
    }
    return uploadRemoteImage(file);
  }

  if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
    if (file.size > 800_000) {
      throw new Error('This file is too large. Use an image under 800 KB or paste a URL instead.');
    }
    return readAsDataUrl(file);
  }

  const dataUrl = await readAsDataUrl(file);
  if (file.size <= MAX_IMAGE_BYTES) return dataUrl;

  const image = await loadImage(dataUrl);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('The image could not be prepared.');
  context.drawImage(image, 0, 0, width, height);

  let quality = 0.85;
  let result = canvas.toDataURL('image/webp', quality);
  while (approxBytes(result) > MAX_IMAGE_BYTES && quality > 0.4) {
    quality -= 0.1;
    result = canvas.toDataURL('image/webp', quality);
  }

  if (approxBytes(result) > MAX_IMAGE_BYTES * 1.5) {
    throw new Error('This image is too large after compression. Try a smaller file or paste a URL.');
  }

  return result;
}
