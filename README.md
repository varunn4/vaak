# VAAK — Voice to Value 
### Multilingual Financial Intelligence & Digital Twin for Indian MSMEs
**Scaler × Wispr Flow Hackathon**

<p align="center">
  <img src="./public/vaak-logo.png" alt="VAAK — Voice to Value" width="650" style="border-radius: 14px;" />
</p>

---

## Overview

VAAK is a voice-first financial intelligence platform for Indian micro and small business entrepreneurs (textile merchants, kirana store owners, wholesalers, and manufacturers). It connects:

$$\text{Speak} \longrightarrow \text{Record} \longrightarrow \text{Understand} \longrightarrow \text{Anticipate} \longrightarrow \text{Simulate} \longrightarrow \text{Negotiate} \longrightarrow \text{Approve} \longrightarrow \text{Act}$$

The flagship differentiator is the **Financial Digital Twin**, allowing business owners to simulate high-impact inventory and supplier decisions against live cash buffers without mutating ledger records.

---

## Architecture & Workstream Division

```
VAAK Architecture
├── Intelligence & Platform Workstream (This Track)
│   ├── Wispr Flow Dictation Compatibility (Exclusive STT)
│   ├── Multilingual Interpretation (English, Tamil, Tanglish)
│   ├── Deterministic Local Fallback Engine (Zero AI arithmetic hallucinations)
│   ├── Optional Gemini Server-Side Proxy (/api/gemini)
│   ├── Conversational Context, Corrections & Cancellations
│   ├── Live Financial Voice Queries & Validated Action Engine
│   └── Docker, Compose & Deployment Configuration
│
└── Finance & Product Workstream (Partner Track)
    ├── Business Command Centre (Dashboard)
    ├── Financial Accounting & Double-Entry Ledgers
    ├── Financial Digital Twin Simulator & Recharts Visualizations
    ├── Financial Risk Detection & Reports
    └── Supplier Negotiation Financial Constraints
```

---

## Key Demonstration Commands

| Command | Dialect | Intent / Behavior |
| :--- | :--- | :--- |
| `"Kumar-ku fifteen thousand credit sale panninen."` | Tanglish | Extracts credit sale of ₹15,000 for Kumar; displays Confirmation Card with Dr Accounts Receivable / Cr Sales Revenue. |
| `"Not fifteen thousand, fifty thousand."` | English / Tanglish | Mid-conversation correction: dynamically updates confirmation card to ₹50,000 while preserving counterparty. |
| `"Next week suppliers-ku pay panna cash irukuma?"` | Tanglish | Evaluates liquid cash vs 7-day upcoming obligations from live shared financial records. |
| `"Supplier twenty thousand stock-ku five percent discount kudukraru. Ippo pay pannalama?"` | Tanglish | Launches Financial Digital Twin to compare immediate payment (-₹4k deficit) vs declining vs negotiating. |
| `"What if I pay twelve thousand now?"` | English | Dynamic simulation follow-up: recalculates ending cash (₹3,000) and deferred obligation (₹7,000) without mutating actual records. |
| `"Prepare a counteroffer in Tamil."` | English / Tamil | Generates contextual, respectful counteroffer proposal in Tamil proposing staggered payments while retaining discount. |

---

## Wispr Flow Dictation Compatibility (Exclusive STT)

Wispr Flow is our exclusive speech-to-text dictation input mechanism. The platform:
- Integrates seamlessly with Wispr Flow desktop dictation directly into focused, accessible input fields.
- Supports editable transcriptions, manual corrections, and keyboard interaction (`Enter` to submit, `Shift + Enter` for multiline).
- Maintains conversation history across session turns and browser refreshes with persistent storage and immutable audit trails.
- Supports native multilingual code-switching across Tamil, Tanglish, and English without requiring dialect toggles.

*Note: For evaluation environments without desktop hardware microphones or Wispr desktop client installed, built-in test chips allow 1-click execution of the exact required demonstration prompts.*

---

## Gemini Integration & Deterministic Local Fallback

- **Security**: The Gemini API key is never exposed to frontend code. Calls route through a server-side proxy at `/api/gemini`.
- **Zero Hallucination Math**: Gemini performs linguistic interpretation and explanation generation only. All financial mathematics (balances, margins, deficits, debits/credits) are strictly computed by deterministic TypeScript functions.
- **Offline / Zero-Key Stability**: The platform runs 100% of core demonstration flows offline using the deterministic local engine if no `GEMINI_API_KEY` is configured.

---

## Deployment & Docker Instructions

### Prerequisites
- Node.js 20+ / 22+
- npm 10+
- (Optional) Docker & Docker Compose

### Local Development
```powershell
# 1. Install dependencies
npm install

# 2. Configure environment (Optional)
copy .env.example .env

# 3. Start development server
npm run dev
```
Visit `http://localhost:5173`.

### Production Build & Preview
```powershell
npm run build
npm run preview
```

### Docker Container Deployment
```bash
# Build and run with Docker Compose
docker compose up --build -d

# Check running status
docker compose ps
```
The container starts at `http://localhost:5173`.
