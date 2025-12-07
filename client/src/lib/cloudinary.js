// Cloudinary upload utility for client-side uploads
// Using unsigned upload preset for direct browser uploads

const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'your-cloud-name';
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'unsigned_preset';

// Debug: Log environment variables
console.log('🔧 Cloudinary Config:', {
  cloudName: CLOUDINARY_CLOUD_NAME,
  uploadPreset: CLOUDINARY_UPLOAD_PRESET,
  envCloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
  envUploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
});

/**
 * Upload a single image file to Cloudinary
 * @param {File} file - The image file to upload
 * @param {string} folder - Optional folder name in Cloudinary
 * @returns {Promise<{url: string, publicId: string}>}
 */
export const uploadImageToCloudinary = async (file, folder = 'reviews') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  formData.append('folder', folder);
  
  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: formData
      }
    );

    if (!response.ok) {
      throw new Error('Failed to upload image');
    }

    const data = await response.json();
    
    return {
      url: data.secure_url,
      publicId: data.public_id
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw error;
  }
};

/**
 * Upload multiple images to Cloudinary
 * @param {File[]} files - Array of image files
 * @param {string} folder - Optional folder name
 * @param {Function} onProgress - Optional progress callback (current, total)
 * @returns {Promise<Array<{url: string, publicId: string}>>}
 */
export const uploadMultipleImages = async (files, folder = 'reviews', onProgress = null) => {
  const uploadPromises = files.map(async (file, index) => {
    const result = await uploadImageToCloudinary(file, folder);
    if (onProgress) {
      onProgress(index + 1, files.length);
    }
    return result;
  });

  return Promise.all(uploadPromises);
};
