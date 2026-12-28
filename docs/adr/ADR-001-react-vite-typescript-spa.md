# ADR-001: React, TypeScript, Vite, and Tailwind CSS SPA

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

The frontend needs a fast, responsive, keyboard-friendly web UI for the landing screen, passwordless OTP/guest login, and real-time deduction chat screen, packaged as a lightweight Docker container suitable for Azure Container Apps scale-to-zero.

## Decision

Build `GuessTheCharacter-web` as a client-side Single Page Application using **React 19**, **TypeScript** (strict mode), **Vite 6**, **React Router 7**, and **Tailwind CSS 4**, served in production by an Alpine **Nginx** container (`nginx:1.27-alpine`) with SPA fallback routing (`try_files $uri $uri/ /index.html`) and immutable asset caching.

## Consequences

- **Positive:** Tiny static container image (~25 MB), instant cold starts on Azure Container Apps, zero SSR server runtime overhead, and strong compile-time type safety against backend API contracts.
- **Negative:** Requires rebuilding the frontend image whenever `VITE_API_BASE_URL` changes across environments.
