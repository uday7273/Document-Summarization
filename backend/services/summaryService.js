const { GoogleGenerativeAI } = require('@google/generative-ai');

// Chunking threshold (approx. 6,000 words/30,000 characters)
const CHUNK_LIMIT = 30000;

// Maximum size of intermediate chunk summaries
const INTERMEDIATE_CHUNK_SIZE = 15000;

/**
 * Splits text into paragraphs and aggregates them into chunks smaller than maxCharLimit.
 */
function chunkText(text, maxCharLimit = CHUNK_LIMIT) {
  if (text.length <= maxCharLimit) {
    return [text];
  }

  const lines = text.split('\n');
  const chunks = [];
  let currentChunk = '';

  for (const line of lines) {
    if ((currentChunk.length + line.length + 1) > maxCharLimit) {
      if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
      }
      currentChunk = line;
    } else {
      currentChunk = currentChunk ? `${currentChunk}\n${line}` : line;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

/**
 * Generates an AI summary and key points from document text.
 * Implements chunking and map-reduce if the document is too long.
 */
async function generateSummary(text, lengthOption = 'medium') {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not configured. Please add it to your .env file.');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  // Using gemini-3.6-flash for speed, cost efficiency, and strong reasoning
  const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });

  // Define target lengths based on options
  let wordCountGuideline = '200 to 300 words';
  if (lengthOption === 'short') {
    wordCountGuideline = '100 to 150 words';
  } else if (lengthOption === 'long') {
    wordCountGuideline = '350 to 500 words';
  }

  try {
    const chunks = chunkText(text, CHUNK_LIMIT);
    let textToSummarize = text;

    // Map stage if document exceeds limits
    if (chunks.length > 1) {
      console.log(`Document is large (${text.length} chars). Splitting into ${chunks.length} chunks for processing.`);
      const intermediateSummaries = [];

      for (let i = 0; i < chunks.length; i++) {
        console.log(`Processing intermediate summary for chunk ${i + 1}/${chunks.length}...`);
        const chunkPrompt = `
          Extract a concise, factual summary of the following document portion. 
          Keep important details, names, figures, and technical terms.
          Do not hallucinate or add facts not present in this content.

          Document portion:
          ${chunks[i]}
        `;

        const result = await model.generateContent(chunkPrompt);
        const responseText = result.response.text();
        intermediateSummaries.push(responseText);
      }

      textToSummarize = intermediateSummaries.join('\n\n=== NEW EXCERPT ===\n\n');
      console.log('Intermediate summaries generated. Combining for final summary stage.');
    }

    // Final stage: Summarize the single chunk or the combined intermediate summaries
    const finalPrompt = `
      You are an expert document summarization assistant. Analyze the provided text and produce a high-quality, professional summary and key bullet points.
      
      CRITICAL INSTRUCTIONS:
      1. Produce a faithful and objective summary.
      2. Strictly avoid adding external information, opinions, or facts not present in the source text.
      3. Maintain key names, dates, numbers, figures, and technical terms.
      4. Avoid repetition.
      5. The final summary MUST be approximately ${wordCountGuideline} in length.
      6. Provide exactly 3 to 8 key points representing the main ideas, each as a separate item.
      7. Format the response strictly as a JSON object matching this schema:
         {
           "summary": "The main summary text here...",
           "key_points": [
             "First key point bullet...",
             "Second key point bullet...",
             "Third key point bullet..."
           ]
         }

      Source Text:
      ${textToSummarize}
    `;

    console.log(`Generating final ${lengthOption} summary...`);
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: finalPrompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
      }
    });

    const finalResponseText = result.response.text();
    const parsedData = JSON.parse(finalResponseText);

    // Validate the response structure
    if (!parsedData.summary || !Array.isArray(parsedData.key_points)) {
      throw new Error('Invalid JSON structure returned by the AI service.');
    }

    return parsedData;
  } catch (error) {
    console.error('Error in AI summary service:', error);
    // Return a standardized message so the backend route can handle it
    throw new Error(error.message || 'Summary generation failed. Please try again.');
  }
}

module.exports = {
  generateSummary
};
