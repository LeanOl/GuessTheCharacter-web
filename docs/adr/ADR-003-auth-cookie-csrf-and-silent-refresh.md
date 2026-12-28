# ADR-003: Cookie-Based Authentication, CSRF Header Propagation, and Silent Refresh

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

The API protects game endpoints using short-lived `HttpOnly` JWT access cookies, rotating `HttpOnly` refresh cookies, and Double-Submit CSRF validation. The React client must keep active players signed in smoothly without storing access tokens in `localStorage`.

## Decision

1. **Centralized HTTP wrapper (`src/api/httpClient.ts`):** Sends `credentials: 'include'` on every request, attaches `X-CSRF-Token` from memory or the `gtc_csrf` cookie on state-changing requests, and intercepts `401` responses on non-auth endpoints to execute a single deduplicated `POST /api/auth/refresh` before transparently retrying the failed request.
2. **Proactive background refresh (`AuthContext`):** While a user is signed in, schedules a background refresh every 12 minutes (ahead of the 15-minute access token lifetime) so active gameplay is never interrupted by token expiry.

## Consequences

- **Positive:** Immune to XSS stealing JWTs from `localStorage`; seamless user experience across both 12-hour and 30-day "Remain signed in" sessions.
- **Negative:** Requires CORS `AllowCredentials` and aligned `SameSite`/`Secure` cookie settings between frontend and backend origins in production.
