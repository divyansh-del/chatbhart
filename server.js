
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

const PROVIDERS = {
    Gemini: {
        url: (key) => `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:streamGenerateContent?key=${key}&alt=sse`,
        key: process.env.GEMINI_API_KEY,
        format: 'google'
    },
    DeepSeek: {
        url: () => 'https://api.deepseek.com/v1/chat/completions',
        key: process.env.DEEPSEEK_API_KEY,
        format: 'openai'
    }
};

app.post('/api/chat', async (req, res) => {
    const { messages, mode, systemInstruction } = req.body;
    
    // Server-side Router
    const provider = (mode === 'Pro' || messages[messages.length-1].content.length > 500) ? 'Gemini' : 'Gemini';

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');

    const config = PROVIDERS[provider];
    if (!config || !config.key) {
        return res.write(`data: ${JSON.stringify({ error: "Provider misconfigured" })}\n\n`);
    }

    try {
        if (config.format === 'google') {
            const response = await axios.post(config.url(config.key), {
                contents: messages.map(m => ({
                    role: m.role === 'model' ? 'model' : 'user',
                    parts: [{ text: m.content }]
                })),
                systemInstruction: { parts: [{ text: systemInstruction }] }
            }, { responseType: 'stream', timeout: 20000 });

            response.data.on('data', chunk => {
                const lines = chunk.toString().split('\n');
                for (const line of lines) {
                    if (line.trim().startsWith('data: ')) {
                        try {
                            const json = JSON.parse(line.trim().substring(6));
                            const text = json.candidates[0]?.content?.parts[0]?.text || "";
                            if (text) res.write(`data: ${JSON.stringify({ text, provider })}\n\n`);
                        } catch (e) {}
                    }
                }
            });
            response.data.on('end', () => {
                res.write('data: [DONE]\n\n');
                res.end();
            });
        }
    } catch (error) {
        res.write(`data: ${JSON.stringify({ error: "Neural Gateway Timeout" })}\n\n`);
        res.end();
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Neural Platform Gateway active on port ${PORT}`));
