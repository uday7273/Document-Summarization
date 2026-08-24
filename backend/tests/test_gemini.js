const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testGemini() {
  const apiKey = process.env.GEMINI_API_KEY;
  console.log('Testing Gemini API key:', apiKey ? `${apiKey.substring(0, 10)}...` : 'None');
  
  if (!apiKey) {
    console.error('No API key found in .env');
    return;
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  
  // Let's try gemini-1.5-flash
  try {
    console.log('Testing gemini-1.5-flash...');
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent('Say hello!');
    console.log('gemini-1.5-flash Result:', result.response.text());
  } catch (err) {
    console.error('gemini-1.5-flash failed:', err.message);
  }

  // Let's try gemini-1.5-flash-8b
  try {
    console.log('Testing gemini-1.5-flash-8b...');
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-8b' });
    const result = await model.generateContent('Say hello!');
    console.log('gemini-1.5-flash-8b Result:', result.response.text());
  } catch (err) {
    console.error('gemini-1.5-flash-8b failed:', err.message);
  }

  // Let's try gemini-2.5-flash
  try {
    console.log('Testing gemini-2.5-flash...');
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent('Say hello!');
    console.log('gemini-2.5-flash Result:', result.response.text());
  } catch (err) {
    console.error('gemini-2.5-flash failed:', err.message);
  }

  // Let's try gemini-pro (older model)
  try {
    console.log('Testing gemini-pro...');
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const result = await model.generateContent('Say hello!');
    console.log('gemini-pro Result:', result.response.text());
  } catch (err) {
    console.error('gemini-pro failed:', err.message);
  }
}

testGemini();
