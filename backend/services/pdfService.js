const pdfParse = require('pdf-parse');

/**
 * Extracts text from a PDF buffer.
 * Detects if the PDF has little/no text, indicating it may be scanned.
 */
async function extractTextFromPDF(fileBuffer) {
  try {
    // Custom pagerender to format pages clearly and inject a page separator
    const options = {
      pagerender: function(pageData) {
        return pageData.getTextContent()
          .then(function(textContent) {
            let lastY, text = '';
            for (let item of textContent.items) {
              if (lastY === item.transform[5] || !lastY) {
                text += item.str;
              } else {
                text += '\n' + item.str;
              }
              lastY = item.transform[5];
            }
            // Return page text with a clear separator
            return text + '\n\n--- PAGE BREAK ---\n\n';
          });
      }
    };

    const data = await pdfParse(fileBuffer, options);
    
    // Clean up unnecessary leading/trailing whitespace and clean empty lines
    let text = data.text;
    
    // Remove trailing page break marker from last page
    if (text.endsWith('\n\n--- PAGE BREAK ---\n\n')) {
      text = text.substring(0, text.length - 23);
    }
    
    // Clean redundant carriage returns and clean text
    text = text.replace(/\r\n/g, '\n').replace(/ \n/g, '\n');
    
    // Check if pdf contains little or no extractable text
    const cleanedTextLength = text.replace(/--- PAGE BREAK ---/g, '').replace(/\s+/g, '').length;
    const isScanned = cleanedTextLength < 50;

    return {
      text: text.trim(),
      pageCount: data.numpages || 1,
      textLength: text.length,
      isScanned: isScanned,
      info: {
        title: data.info?.Title || 'Untitled',
        author: data.info?.Author || 'Unknown',
        creator: data.info?.Creator || 'Unknown',
        producer: data.info?.Producer || 'Unknown'
      }
    };
  } catch (error) {
    console.error('Error in PDF extraction service:', error);
    throw new Error('Corrupted or unreadable PDF. Could not parse document.');
  }
}

module.exports = {
  extractTextFromPDF
};
