import { apiRequest, setCsrfToken } from './httpClient';
import type { AuthenticatedUser, AuthSessionPayload } from '../types/api';

export async function requestOtpCode(email: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>('/api/auth/request-otp', {
    method: 'POST',
    body: { email },
    includeCsrf: false,
    skipAuthRefresh: true,
  });
}

export async function verifyOtpCode(
  email: string,
  code: string,
  remainSignedIn: boolean,
): Promise<AuthSessionPayload> {
  const payload = await apiRequest<AuthSessionPayload>('/api/auth/verify-otp', {
    method: 'POST',
    body: { email, code, remainSignedIn },
    includeCsrf: false,
    skipAuthRefresh: true,
  });
  setCsrfToken(payload.csrfToken);
  return payload;
}

export async function signInAsGuest(): Promise<AuthSessionPayload> {
  const payload = await apiRequest<AuthSessionPayload>('/api/auth/guest', {
    method: 'POST',
    includeCsrf: false,
    skipAuthRefresh: true,
  });
  setCsrfToken(payload.csrfToken);
  return payload;
}

export async function fetchCurrentUser(): Promise<{ user: AuthenticatedUser; csrfToken: string }> {
  const payload = await apiRequest<{ user: AuthenticatedUser; csrfToken: string }>('/api/auth/me', {
    method: 'GET',
    skipAuthRefresh: true,
  });
  setCsrfToken(payload.csrfToken);
  return payload;
}

export async function refreshAuthSession(): Promise<AuthSessionPayload> {
  const payload = await apiRequest<AuthSessionPayload>('/api/auth/refresh', {
    method: 'POST',
    skipAuthRefresh: true,
  });
  setCsrfToken(payload.csrfToken);
  return payload;
}

export async function updateUsername(username: string): Promise<AuthenticatedUser> {
  const payload = await apiRequest<{ user: AuthenticatedUser }>('/api/auth/username', {
    method: 'PUT',
    body: { username },
  });
  return payload.user;
}

export async function logoutSession(): Promise<void> {
  await apiRequest<void>('/api/auth/logout', {
    method: 'POST',
    skipAuthRefresh: true,
  });
  setCsrfToken(null);
}
