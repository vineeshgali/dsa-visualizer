const { GoogleGenerativeAI } = require("@google/generative-ai");

async function run() {
  // We don't have the API key in process.env unless we load it from .env.local
  require('dotenv').config({ path: '.env.local' });
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  
  try {
    const models = await genAI.getModels();
    console.log("Models:", models.map(m => m.name));
  } catch (e) {
    console.log("Error:", e.message);
  }
}
run();
