import type { IncomingMessage, ServerResponse } from 'http';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  let body = '';
  let bodyExceeded = false;
  const MAX_BODY_SIZE = 65536;

  req.on('data', chunk => {
    body += chunk;
    if (body.length > MAX_BODY_SIZE) {
      bodyExceeded = true;
      res.statusCode = 413;
      res.setHeader('Content-Type', 'application/json');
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

      if (!/^[a-zA-Z0-9._-]+$/.test(model)) {
        model = 'gemini-1.5-flash';
      }

      if (!apiKey) {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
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
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ fallback: true, status: geminiRes.status }));
          return;
        }

        const data = await geminiRes.json();
        const textContent = (data as any).candidates?.[0]?.content?.parts?.[0]?.text;
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(textContent || JSON.stringify({ fallback: true }));
      } catch {
        clearTimeout(timeoutId);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ fallback: true }));
      }
    } catch {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ fallback: true }));
    }
  });
}
