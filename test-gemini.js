const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: '.env.local' });

async function run() {
  console.log("Testing Gemini API Key with gemini-2.5-flash...");
  try {
    const key = process.env.GEMINI_API_KEY;
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const result = await model.generateContent("Say hello world");
    console.log("Response:", result.response.text());
    console.log("✅ Key is WORKING!");
  } catch (error) {
    console.error("❌ Key FAILED!");
    console.error("Status:", error.status);
    console.error("Message:", error.message);
  }
}

run();
