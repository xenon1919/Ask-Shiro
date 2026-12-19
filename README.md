# Ask Shiro

**OpenUI Buildathon — Track 02 "Slow Burn" — Ask Shiro**

A life-inbox assistant that answers with the interface, not just text. Ask it "what needs me today?" and get back tappable cards — reply, pay, sign, decide. Say "quiet at night, but let Mum through" and get the settings already applied, not a form to fill in.

## What it is

Built on [OpenUI](https://openui.com): the model streams a compact UI markup that renders as real, tappable components (cards, buttons, toggles) instead of a wall of chat text. A mock "life inbox" (email, a bill, a lease to sign, a calendar invite) and a notification-settings store back the assistant, so every answer is backed by an actual action the model can call — send a reply, charge a bill, sign a document, accept an invite, or update quiet hours.

## Project layout

- `life-inbox/` — the Next.js + LangGraph app. `src/agent.ts` holds the agent's persona and tools; `src/lib/tools/inbox.ts` holds the mock inbox data and actions; `src/app/page.tsx` is the marketing homepage, `src/app/app/page.tsx` is the live chat app.

## Setup

```bash
cd life-inbox
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the homepage, or go straight to `/app` for the chat. The CLI-generated `.env` holds `THESYS_API_KEY` (not committed — see `.gitignore`).

If you hit a `promotion_blocked` / free-model-quota error, either wait for the daily reset (00:00 UTC) or add your own Google/OpenAI/Anthropic key via [BYOK](https://console.thesys.dev/byok) — no OpenUI credits required for a BYOK key.

## Built with

Next.js 16, React 19, LangChain/LangGraph, and the [OpenUI](https://openui.com) Gateway + `@openuidev/intelligent-ui-library`.
