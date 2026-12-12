# MINDTRACE

A competition prototype exploring a different human–AI interaction: helping students capture, revisit and reflect on how their understanding changes over time.

## Current prototype status

This is a functional front-end prototype. It includes:
- Overview workspace
- Thought capture with browser-local persistence
- Thinking Room with deterministic reflective prompt examples
- Thought Rewind comparison
- Thought Connections visualisation
- Reflection Challenge

**Important:** The Thinking Room currently uses built-in demo responses, not a live AI model. The Thought Connections view currently visualises saved snapshots but does not infer semantic relationships. Data is stored in the browser's localStorage and is not synced across devices or accounts. These limitations are disclosed in the interface.

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Create a GitHub repository and upload this project.
2. Import the repository into Vercel.
3. Framework preset: Vite.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Deploy and test the public URL.

## Next development phase

Before presenting this as an AI-powered working system, implement:
- Secure authentication and server-side persistence.
- A server-side AI endpoint with a provider API key stored as an environment secret.
- User-controlled export and deletion of data.
- Tested semantic thought-link suggestions with explicit user approval.
- Accessibility and cross-device testing.

Do not place private API keys in frontend code.
