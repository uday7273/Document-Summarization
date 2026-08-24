const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testGeminiLatest() {
  const apiKey = process.env.GEMINI_API_KEY;
  const genAI = new GoogleGenerativeAI(apiKey);
  
  try {
    console.log('Testing gemini-3.6-flash...');
    const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });
    const result = await model.generateContent('Say hello!');
    console.log('gemini-3.6-flash Result:', result.response.text());
  } catch (err) {
    console.error('gemini-3.6-flash failed:', err.message);
  }
}

testGeminiLatest();
