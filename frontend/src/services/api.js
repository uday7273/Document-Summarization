const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Uploads a document and extracts text (runs OCR for images, parsing for PDFs)
 */
export async function extractDocument(file) {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await fetch(`${API_BASE_URL}/api/documents/extract`, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to extract text from the document.');
    }

    return data;
  } catch (error) {
    console.error('API Error (extractDocument):', error);
    throw error;
  }
}

/**
 * Request Gemini AI summary of specific text and length
 */
export async function generateAISummary(text, summaryLength) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/documents/summarize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        summary_length: summaryLength,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Summary generation failed. Please try again.');
    }

    return data;
  } catch (error) {
    console.error('API Error (generateAISummary):', error);
    throw error;
  }
}

/**
 * Checks server status
 */
export async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    if (!response.ok) {
      throw new Error('API is down');
    }
    return await response.json();
  } catch (error) {
    console.error('API Error (checkHealth):', error);
    throw new Error('Could not connect to the backend server. Please verify it is running.');
  }
}
