# Document Summary Assistant

An AI-powered document extraction and summarization application. Upload a PDF document or a scanned image, extract its text, and instantly generate structured summaries (Short, Medium, or Long) and key takeaways using Google Gemini AI.

---

## Architecture Flow

```
Upload (PDF/Image)
  └──> Check File Size & Type Validation
        └──> Text Extraction
              ├──> PDF: Text parsing (via pdf-parse)
              └──> Image: WebAssembly OCR (via tesseract.js)
                    └──> Text Processing & Safe-Length Check
                          └──> AI Summarization (via Google Gemini)
                                └──> Generate Final Summary & Key Takeaways
```

---

## Features

- **Multi-Format Upload**: Supports PDF documents and common images (`.png`, `.jpg`, `.jpeg`).
- **Drag-and-Drop + File Picker**: Clean user-friendly upload box with loading progress.
- **Smart Text Extraction**:
  - Direct text parsing for digital PDFs.
  - Automatic identification of scanned/unreadable PDFs with a warning message.
  - High-performance, client-free OCR for scanned images using `tesseract.js` running in WebAssembly.
- **Configurable Summary Length**: Select between **Short** (100–150 words), **Medium** (200–300 words), or **Long** (350–500 words).
- **Key takeaways**: Bulleted lists of main takeaways generated separately by the AI.
- **Collapsible Raw Text Viewer**: Expand to inspect or copy the full raw extracted text.
- **Client-Side History**: Keeps track of your recent summaries locally using browser `localStorage` (no database setup required).
- **Production Safety**:
  - Secure memory-buffered uploads (no files permanently stored on the backend disk).
  - API keys are completely protected on the backend server.
  - Auto-chunking map-reduce logic for handling long documents that exceed standard model context limits.
  - Global error boundaries and friendly error states.

---

## Technology Stack

### Frontend
- **React (Vite)** (Single Page Application structure)
- **Tailwind CSS** (Modern dashboard styling)
- **Lucide React** (Interface icons)

### Backend
- **Node.js + Express**
- **Multer** (Memory-buffered file uploads)
- **pdf-parse** (PDF parsing engine)
- **tesseract.js** (WebAssembly OCR execution)
- **@google/generative-ai** (Official Google Gemini SDK)

---

## Directory Structure

```
document-summary-assistant/
│
├── backend/
│   ├── app/                      # Backend source
│   │   ├── services/
│   │   │   ├── pdfService.js     # Parses PDF files
│   │   │   ├── ocrService.js     # Extracts image texts via WebAssembly
│   │   │   └── summaryService.js # Handles Gemini API summary & chunking
│   │   ├── utils/
│   │   │   └── validation.js     # File format & size validations
│   │   └── server.js             # Main server logic & routes
│   ├── tests/
│   │   └── run_tests.js          # Unit tests (validation & chunking)
│   ├── .env.example              # Environment variables template
│   ├── .env                      # Local env (ignored by git)
│   └── package.json              # Backend dependencies
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── UploadArea.jsx    # Drag and Drop picker
│   │   │   ├── FileInfo.jsx      # File specs display
│   │   │   ├── SummaryOptions.jsx# Length selectors
│   │   │   ├── SummaryResult.jsx # Summary card & save utilities
│   │   │   ├── KeyPoints.jsx     # Bullet lists of takeaways
│   │   │   ├── ExtractedText.jsx # Collapsible raw text view
│   │   │   ├── LoadingState.jsx  # Loader animations
│   │   │   └── HistoryList.jsx   # Recent summaries list
│   │   ├── services/
│   │   │   └── api.js            # Fetch wrapper client
│   │   ├── App.jsx               # Main state controller
│   │   └── main.jsx              # DOM mounting wrapper
│   ├── tailwind.config.js        # Design configuration
│   ├── vite.config.js            # Vite settings (Port 3000)
│   ├── index.html                # Entry HTML page
│   └── package.json              # Frontend dependencies
│
├── .gitignore                    # Global rules to ignore temp files & keys
└── README.md                     # Documentation
```

---

## Environment Variables

The backend requires a Google Gemini API Key. You can get a free-tier API key from [Google AI Studio](https://aistudio.google.com/).

Create a `.env` file in the `backend/` directory:

```bash
PORT=5000
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

To configure the frontend to talk to a custom backend URL (for instance, in production), configure a `.env` file in the `frontend/` directory:

```bash
VITE_API_URL=http://localhost:5000
```
*(If left empty, Vite defaults to `http://localhost:5000`)*.

---

## Installation & Setup

Ensure you have [Node.js](https://nodejs.org/) installed (`v18+` recommended, tested on `v24.18.0`).

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment variables
Copy the template and replace it with your Gemini API key:
```bash
cp .env.example .env
# Edit .env and enter your key: GEMINI_API_KEY=AIzaSy...
```

### 3. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

---

## Running the Application Locally

You will need to run the backend and frontend simultaneously.

### Running the Backend
From the `backend/` directory:
```bash
npm start
```
*Starts the server at `http://localhost:5000`.*

### Running the Frontend
From the `frontend/` directory:
```bash
npm run dev
```
*Starts the development server at `http://localhost:3000` and opens it in your default browser.*

---

## API Endpoints

### 1. Health Check
- **Endpoint**: `GET /api/health`
- **Response**:
  ```json
  { "status": "ok" }
  ```

### 2. Document Text Extraction
- **Endpoint**: `POST /api/documents/extract`
- **Request**: Multipart Form Data
  - `file`: File binary (PDF/PNG/JPG/JPEG), max size 10MB.
- **Response**:
  ```json
  {
    "success": true,
    "file_name": "example.pdf",
    "file_type": "application/pdf",
    "file_size": 254124,
    "page_count": 3,
    "text": "Extracted text content here...",
    "scanned": false,
    "info": {
      "title": "Document Title",
      "author": "Author Name"
    }
  }
  ```

### 3. AI Summarization
- **Endpoint**: `POST /api/documents/summarize`
- **Request**: JSON
  ```json
  {
    "text": "Document content to summarize...",
    "summary_length": "medium"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "summary": "This is the generated summary...",
    "key_points": [
      "Key point 1...",
      "Key point 2...",
      "Key point 3..."
    ]
  }
  ```

---

## Running Automated Tests

To verify that document validations and map-reduce text chunking logic are working:

```bash
cd backend
node tests/run_tests.js
```

---

## Deployment

### Frontend (Vercel / Netlify)
1. Commit the code (excluding `.env` files).
2. Connect your Git repository to Vercel or Netlify.
3. Configure the environment variable: `VITE_API_URL` to point to your deployed backend URL.
4. Set Build Command: `npm run build` and Output Directory: `dist`.

### Backend
1. Deploy the Node.js app to Render, Railway, Heroku, or any server host.
2. Set the environment variable `GEMINI_API_KEY` in the hosting provider dashboard.
3. Set the start script to `node server.js` (port is configured automatically via `process.env.PORT`).

---

## Limitations

- **OCR Speed**: OCR processing is done locally in your server context via WebAssembly (`tesseract.js`). Larger image files might take 5-15 seconds depending on hardware performance.
- **Scanned PDF Text**: The PDF parser retrieves native textual characters. If the PDF consists of scanned raster images (e.g. photos of letters), the text-parser will report `scanned: true` and request uploading individual image page screenshots to OCR them.
- **Hallucinations**: The Gemini AI is constrained by system prompts to strictly stick to the facts present in the text, but general limitations of LLMs still apply.

---

## Future Improvements

1. **Multi-Language OCR**: Integrate additional language training packs to `tesseract.js` (currently optimized for English `'eng'`).
2. **Export Formats**: Add support to export summaries as PDF or Word `.docx` documents.
3. **Multi-Page PDF OCR**: Add a server-side PDF-to-Image renderer (such as `pdf-img-convert`) to support page-by-page OCR fallback automatically.
4. **Summary Comparisons**: Allow users to compare summaries generated with different lengths side-by-side.
