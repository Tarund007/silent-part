<div align="center">

<img src="src/app/icon.jpg" alt="SILENT PART" width="120" />

# SILENT PART

**A 5-second impulse confessional. Blurt out the unfiltered truth before the fuse hits `0.00s`.**

[![Next.js](https://img.shields.io/badge/Next.js-16-0D0D0F?style=for-the-badge&logo=nextdotjs&logoColor=F6F4EE)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-0D0D0F?style=for-the-badge&logo=typescript&logoColor=F59E0B)](https://www.typescriptlang.org/)
[![Upstash Redis](https://img.shields.io/badge/Upstash-Redis-0D0D0F?style=for-the-badge&logo=redis&logoColor=EF4444)](https://upstash.com/)
[![Zero Login](https://img.shields.io/badge/Privacy-Zero_Login_•_Zero_IPs-10B981?style=for-the-badge)](#-privacy--security)

[Live Demo](https://silentpart.vercel.app) · [Report Bug](https://github.com) · [Built by @general__td](https://x.com/general__td)

</div>

---

## ⚡ The 5.00s Loop

1. **Armed Fuse (`5.00s`)** — Read the prompt (or hit `[ ↻ SHUFFLE PROMPT ]`).
2. **Panic Typing** — The millisecond you type your first character, the `5.00s` fuse ignites with synthesized Web Audio ticks (accelerating to double-time under `2.00s`).
3. **Two Outcomes**:
   - **Locked In Before `0.00s`**: Earn a Reflex Stamp (`ZERO HESITATION`, `RAW HONESTY`, or `BEAT THE BUZZER`).
   - **Caught Overthinking (`0.00s`)**: `[ SEND ANYWAY ]` or `[ 🐔 CHICKEN OUT ]` (shreds your draft without saving).
4. **Payoff + Stranger Trade** — Download your thermal **Impulse Diagnostic Card** as a 2x PNG for X replies, and immediately receive one random stranger's unfiltered answer to the *exact same prompt*.

---

## 🛠️ Quick Start

<details>
<summary><strong>Click to expand local setup instructions</strong></summary>

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (optional locally — falls back to in-memory pool)
cp .env.example .env.local
# Add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN

# 3. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

</details>

---

## 🔒 Privacy & Security

- **Zero Login / Zero Cookies / Zero IP Logs** — No accounts, no tracking, no user-identifying metadata.
- **Ephemeral Pool** — Only `{ promptId, text, elapsedSeconds, stamp, timestamp }` is stored in a capped Upstash Redis list (`LTRIM 0 99` per prompt).
- **Chicken Out = Shredded** — Discarded drafts never leave your browser.
- **Input Sanitization** — Strips control characters, URLs, and blocked terms; enforces a 140-character limit.

---

<div align="center">

Built by [@general__td](https://x.com/general__td) · [Fuel the server ☕](https://buymeacoffee.com/generaltd)

</div>
