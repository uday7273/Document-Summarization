const express = require('express');
const cors = require('cors');
const multer = require('multer');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const { validateFile } = require('./utils/validation');
const { extractTextFromPDF } = require('./services/pdfService');
const { extractTextFromImage } = require('./services/ocrService');
const { generateSummary } = require('./services/summaryService');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS with support for development origins
app.use(cors({
  origin: '*', // In production, this should be restricted to the frontend domain
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Express configuration
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Configure multer memory storage (avoids local disk writes for security and cleanliness)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10 MB limit
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Document extraction endpoint
app.post('/api/documents/extract', upload.single('file'), async (req, res) => {
  const file = req.file;
  
  // 1. Validation
  const validationResult = validateFile(file);
  if (!validationResult.isValid) {
    return res.status(400).json({
      success: false,
      error: validationResult.error
    });
  }

  try {
    const fileExtension = file.originalname.split('.').pop().toLowerCase();
    const isPDF = fileExtension === 'pdf';
    
    let text = '';
    let pageCount = 1;
    let isScanned = false;
    let info = {};

    console.log(`Processing file upload: ${file.originalname} (${file.size} bytes, type: ${file.mimetype})`);

    // 2. Extraction
    if (isPDF) {
      const pdfResult = await extractTextFromPDF(file.buffer);
      text = pdfResult.text;
      pageCount = pdfResult.pageCount;
      isScanned = pdfResult.isScanned;
      info = pdfResult.info;
    } else {
      // It's an image (PNG, JPG, JPEG)
      text = await extractTextFromImage(file.buffer);
      isScanned = false; // it's already an image processed via OCR
    }

    // 3. Return results
    return res.status(200).json({
      success: true,
      file_name: file.originalname,
      file_type: file.mimetype,
      file_size: file.size,
      page_count: pageCount,
      text: text,
      scanned: isScanned,
      info: info
    });

  } catch (error) {
    console.error('Extraction handler failed:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to extract text from the document.'
    });
  }
});

// AI Summarization endpoint
app.post('/api/documents/summarize', async (req, res) => {
  const { text, summary_length } = req.body;

  // 1. Validate request body
  if (!text || text.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Text content is required for summarization.'
    });
  }

  const length = summary_length || 'medium';
  if (!['short', 'medium', 'long'].includes(length)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid summary length option. Supported options: short, medium, long.'
    });
  }

  try {
    console.log(`Processing summary generation request (length: ${length}, text length: ${text.length} chars)`);
    
    // 2. Generate summary
    const summaryResult = await generateSummary(text, length);

    // 3. Return result
    return res.status(200).json({
      success: true,
      summary: summaryResult.summary,
      key_points: summaryResult.key_points
    });

  } catch (error) {
    console.error('Summarization handler failed:', error);
    
    // Check if it's an API Key configuration error
    if (error.message.includes('GEMINI_API_KEY')) {
      return res.status(500).json({
        success: false,
        error: 'Summary generation failed: API key configuration error. Please contact the administrator.'
      });
    }

    // Provide the required generic error to user
    return res.status(500).json({
      success: false,
      error: 'Summary generation failed. Please try again.'
    });
  }
});

// Multer error handling middleware
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File is too large. Please upload a file smaller than 10 MB.'
      });
    }
    return res.status(400).json({
      success: false,
      error: `Upload error: ${err.message}`
    });
  }
  
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    error: 'An unexpected server error occurred.'
  });
});

// Start listening
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`Document Summary Assistant Backend running on port ${PORT}`);
  console.log(`Health endpoint: http://localhost:${PORT}/api/health`);
  console.log(`==================================================`);
});
