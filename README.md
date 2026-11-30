# VAAK — Voice to Value (வாக் • பேசினால் மதிப்பு)
### Multilingual Financial Intelligence & Digital Twin for Indian MSMEs
**Scaler × Wispr Flow Hackathon**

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

## Speech Input & Dictation Compatibility

VAAK provides comprehensive multi-modal speech-to-text input:
- **Interactive Web Speech API**: In-browser microphone recording with real-time speech transcription (`webkitSpeechRecognition`), visual pulsating recording indicators, and dynamic Tanglish/Tamil/English language detection.
- **Wispr Flow Dictation Compatibility**: Seamless integration with the Wispr Flow desktop client for fast, fluid background dictation directly into the input field.
- **Interactive Test Chips**: 1-click execution chips for core evaluation scenarios (sales, queries, twin simulations, negotiations).
- **Manual Input & Full Auditing**: Keyboard interaction (`Enter` to submit, `Shift + Enter` for multiline), card editing, and immutable audit logging.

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
