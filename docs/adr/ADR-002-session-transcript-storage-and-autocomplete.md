# ADR-002: Browser Transcript Persistence and Tab-Autocomplete Validation

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

The backend intentionally stores only minimal game session state (never full chat logs) to minimize database storage and Cosmos DB RU consumption. Meanwhile, players need seamless page-refresh resumption and responsive Tab autocompletion with immediate client-side validation when guessing characters.

## Decision

1. **Transcript storage:** Persist chat messages in browser `localStorage` keyed by `sessionId` (`gtc_transcript_v1_<sessionId>`) with automatic LRU-style pruning at 15 sessions. On page reload, the frontend fetches authoritative session state (`phase`, `status`, `questionCount`, `guessCount`) from the API and rehydrates the local chat transcript.
2. **Keyboard-first Tab autocomplete:** Load the lightweight character summary roster (`id`, `name`, `aliases`) once on entering the game screen. `useCharacterAutocomplete` ranks prefix matches ahead of substring matches across both canonical names and aliases, renders inline ghost text, accepts `Tab` to complete and `ArrowUp`/`ArrowDown` to cycle suggestions, and validates exact roster membership client-side before sending the guess (complementing server-side enforcement).

## Consequences

- **Positive:** Zero database overhead for chat history, sub-millisecond Tab autocomplete with no per-keystroke API calls, and instant feedback on nonexistent character guesses.
- **Negative:** Resuming an unfinished session on a *different* browser or device restores the active phase and counters without the previous device's chat bubbles.
