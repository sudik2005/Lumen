const Groq = require('groq-sdk');
const fs = require('fs');
require('dotenv').config({ path: '.env.local' });

async function checkGroqModels() {
    try {
        const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
        const models = await groq.models.list();
        const ids = models.data.map(m => m.id);
        fs.writeFileSync('groq-models-all.json', JSON.stringify(ids, null, 2), 'utf-8');
        console.log("Done");
    } catch (err) {
        console.error("Failed:", err.message);
    }
}
checkGroqModels();
