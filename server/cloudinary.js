import { v2 as cloudinary } from 'cloudinary';
import { config, hasCloudinary } from './config.js';

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: config.cloudName,
    api_key: config.cloudKey,
    api_secret: config.cloudSecret,
    secure: true
  });
}

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml'
]);

export function assertUpload(file) {
  if (!file) {
    const error = new Error('Choose an image to upload.');
    error.status = 400;
    throw error;
  }
  if (!ALLOWED_TYPES.has(file.mimetype)) {
    const error = new Error('Please upload a JPG, PNG, WebP, GIF or SVG image.');
    error.status = 400;
    throw error;
  }
}

export async function uploadImage(file) {
  if (!hasCloudinary) {
    const error = new Error('Cloudinary is not configured on the server.');
    error.status = 503;
    throw error;
  }

  return new Promise((resolve, reject) => {
    const transformation =
      file.mimetype === 'image/svg+xml'
        ? undefined
        : { crop: 'limit', width: 1800, height: 1800, quality: 'auto:good', fetch_format: 'auto' };

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: config.cloudFolder,
        resource_type: 'image',
        use_filename: true,
        unique_filename: true,
        overwrite: false,
        transformation
      },
      (error, result) => {
        if (error || !result) {
          const uploadError = new Error(error?.message || 'Cloudinary upload failed.');
          uploadError.status = 502;
          reject(uploadError);
          return;
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          bytes: result.bytes
        });
      }
    );

    stream.end(file.buffer);
  });
}
