import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, 'dist');
const PORT = process.env.PORT || 5173;
const MAX_BODY_SIZE = 65536; // 64 KB limit

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

const server = http.createServer(async (req, res) => {
  // 1. Gemini Server-Side Proxy Endpoint
  if (req.url === '/api/gemini' && req.method === 'POST') {
    let body = '';
    let bodyExceeded = false;

    req.on('data', chunk => {
      body += chunk;
      if (body.length > MAX_BODY_SIZE) {
        bodyExceeded = true;
        res.writeHead(413, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Payload too large (maximum 64 KB)' }));
        req.destroy();
      }
    });

    req.on('end', async () => {
      if (bodyExceeded) return;

      try {
        const { query, context } = JSON.parse(body || '{}');
        const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
        let model = (process.env.GEMINI_MODEL || 'gemini-1.5-flash').trim();

        // Sanitize model identifier
        if (!/^[a-zA-Z0-9._-]+$/.test(model)) {
          model = 'gemini-1.5-flash';
        }

        if (!apiKey) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ fallback: true, reason: 'No Gemini API key configured' }));
          return;
        }

        const systemInstruction = `You are VAAK's financial intent parser for Indian MSMEs (Textile wholesale in Chennai).
Extract structured financial intent from English, Tamil, and Tanglish queries.
Available intents: RECORD_CREDIT_SALE, RECORD_CASH_SALE, RECORD_EXPENSE, RECORD_COLLECTION, RECORD_SUPPLIER_PAYMENT, GET_CASH_POSITION, GET_PROFITABILITY, GET_OUTSTANDING_BALANCES, GET_WORKING_CAPITAL, CREATE_SIMULATION, SIMULATION_FOLLOWUP, NEGOTIATE_SUPPLIER, CONFIRM_PENDING_ACTION, CORRECT_PENDING_ACTION, CANCEL_ACTION, GENERAL_QUERY.
DO NOT calculate math totals; return amounts, counterparties, discounts, and intent.
Return strictly a JSON object matching ExtractedFinancialAction.`;

        const prompt = `Context: ${JSON.stringify(context)}\nUser query: "${query}"`;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 7000);

        try {
          const geminiRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              signal: controller.signal,
              body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: `${systemInstruction}\n\n${prompt}` }] }],
                generationConfig: { responseMimeType: 'application/json' },
              }),
            }
          );

          clearTimeout(timeoutId);

          if (!geminiRes.ok) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ fallback: true, status: geminiRes.status }));
            return;
          }

          const data = await geminiRes.json();
          const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(textContent || JSON.stringify({ fallback: true }));
        } catch (fetchErr) {
          clearTimeout(timeoutId);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ fallback: true }));
        }
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ fallback: true }));
      }
    });
    return;
  }

  // 2. Static File Serving from dist/ with strict path containment check
  const rawPath = req.url === '/' ? 'index.html' : req.url.split('?')[0].replace(/^\/+/, '');
  let filePath = path.resolve(DIST_DIR, rawPath);

  // Security check: ensure path is strictly within DIST_DIR
  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  // Fallback to index.html for SPA client-side routes
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500);
      res.end('Error loading application asset');
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`VAAK production server active at http://0.0.0.0:${PORT}`);
});
