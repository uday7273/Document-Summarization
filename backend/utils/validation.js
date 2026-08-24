const path = require('path');

const ALLOWED_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg'];
const ALLOWED_MIME_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB in bytes

/**
 * Validates the uploaded file.
 * Returns an object with { isValid: boolean, error: string | null }
 */
function validateFile(file) {
  if (!file) {
    return { isValid: false, error: 'No file uploaded.' };
  }

  // Check if file is empty
  if (file.size === 0) {
    return { isValid: false, error: 'Uploaded file is empty.' };
  }

  // Validate File Size
  if (file.size > MAX_FILE_SIZE) {
    return { 
      isValid: false, 
      error: 'File is too large. Please upload a file smaller than 10 MB.' 
    };
  }

  // Validate Extension
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return { 
      isValid: false, 
      error: 'Unsupported file type. Please upload a PDF, PNG, JPG, or JPEG file.' 
    };
  }

  // Validate MIME Type
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return { 
      isValid: false, 
      error: 'Unsupported file type. Please upload a PDF, PNG, JPG, or JPEG file.' 
    };
  }

  return { isValid: true, error: null };
}

module.exports = {
  validateFile,
  MAX_FILE_SIZE
};
