# GuessTheCharacter-web

React 19 + TypeScript + Vite + Tailwind CSS web client for **Guess the Character**.

## Features

- Landing screen with **Play** CTA and unfinished game resumption for signed-in accounts.
- Passwordless Email + 6-digit OTP login with 30-day **Remain signed in** option and **Play as Guest** mode.
- Strict alternating deduction chat loop (`Ask a Question` -> `Guess with Tab Autocomplete or Skip` -> repeat) plus **Give Up** and **New Game**.
- Browser `localStorage` chat transcript persistence keyed by server session ID.
- Automatic `X-CSRF-Token` propagation and silent access-token refresh.
- Architecture Decision Records in `docs/adr/`.

## Local Development

```powershell
npm install
npm run dev
```

Runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5050`.
