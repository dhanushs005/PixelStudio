export const ACCEPTED_IMAGE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
];

export const ACCEPTED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];

export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

/**
 * Validate an uploaded image file against supported formats and max size.
 * @param {File} file
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }

  const lowerName = (file.name || '').toLowerCase();
  const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = ACCEPTED_IMAGE_TYPES.includes(file.type);

  if (!hasValidMime && !hasValidExt) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload PNG, JPG, JPEG, or WEBP.',
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected file appears to be empty.',
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'File is too large. Maximum supported size is 25 MB.',
    };
  }

  return { valid: true };
}

/**
 * Format bytes into human-readable file size.
 * @param {number} bytes
 * @returns {string}
 */
export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, idx);
  return `${value >= 10 || idx === 0 ? Math.round(value) : value.toFixed(1)} ${units[idx]}`;
}

/**
 * Extract clean project name from filename.
 * @param {string} filename
 * @returns {string}
 */
export function getProjectNameFromFile(filename) {
  if (!filename) return 'Untitled Project';
  const stripped = filename.replace(/\.[^/.]+$/, '').trim();
  return stripped || 'Untitled Project';
}

/**
 * Get friendly uppercase format label from MIME type or filename.
 * @param {string} mimeType
 * @param {string} filename
 * @returns {string}
 */
export function getFormatLabel(mimeType, filename = '') {
  if (mimeType) {
    if (mimeType.includes('png')) return 'PNG';
    if (mimeType.includes('webp')) return 'WEBP';
    if (mimeType.includes('jpeg') || mimeType.includes('jpg')) return 'JPEG';
  }
  const ext = filename.split('.').pop()?.toUpperCase();
  if (ext === 'JPG') return 'JPEG';
  return ext || 'IMAGE';
}

/**
 * Load an HTMLImageElement from a URL (Object URL, data URL, or same-origin URL).
 * @param {string} src
 * @returns {Promise<HTMLImageElement>}
 */
export function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth === 0 || img.naturalHeight === 0) {
        reject(new Error('Image has invalid dimensions (0x0).'));
        return;
      }
      resolve(img);
    };
    img.onerror = () => {
      reject(new Error('Failed to decode image file. It may be corrupted.'));
    };
    img.src = src;
  });
}

/**
 * Compute output dimensions given base image dimensions and 90-deg rotation.
 * @param {number} width
 * @param {number} height
 * @param {number} rotation
 * @returns {{ width: number, height: number }}
 */
export function getTransformedDimensions(width, height, rotation = 0) {
  const normalized = ((rotation % 360) + 360) % 360;
  if (normalized === 90 || normalized === 270) {
    return { width: height, height: width };
  }
  return { width, height };
}

/**
 * Clamp a numeric value within [min, max].
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
