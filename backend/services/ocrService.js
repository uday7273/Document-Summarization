const Tesseract = require('tesseract.js');

/**
 * Performs OCR on an image buffer and returns the extracted text.
 */
async function extractTextFromImage(fileBuffer) {
  try {
    console.log('Starting OCR processing...');
    const result = await Tesseract.recognize(
      fileBuffer,
      'eng',
      {
        // Suppress extremely verbose logs unless debugging is needed
        logger: m => {
          if (m.status === 'recognizing' && Math.round(m.progress * 100) % 25 === 0) {
            console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
          }
        }
      }
    );

    const extractedText = result.data.text;
    
    // Clean up unnecessary whitespaces
    const cleanedText = extractedText
      .replace(/\r\n/g, '\n')
      .replace(/ \n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    // Check if meaningful text was detected
    if (!cleanedText || cleanedText.replace(/\s+/g, '').length < 3) {
      return 'No readable text was detected in this image.';
    }

    return cleanedText;
  } catch (error) {
    console.error('Error in OCR extraction service:', error);
    throw new Error('OCR process failed. Could not extract text from the image.');
  }
}

module.exports = {
  extractTextFromImage
};
