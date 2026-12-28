import type { ChatMessage } from '../types/api';

const STORAGE_PREFIX = 'gtc_transcript_v1_';
const ACTIVE_SESSION_KEY = 'gtc_last_session_id';
const MAX_STORED_SESSIONS = 15;

export function loadSessionTranscript(sessionId: string): ChatMessage[] {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${sessionId}`);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as ChatMessage[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSessionTranscript(sessionId: string, messages: ChatMessage[]): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${sessionId}`, JSON.stringify(messages));
    pruneOldTranscripts(sessionId);
  } catch {
    return;
  }
}

export function saveLastActiveSessionId(sessionId: string | null): void {
  try {
    if (sessionId) {
      localStorage.setItem(ACTIVE_SESSION_KEY, sessionId);
    } else {
      localStorage.removeItem(ACTIVE_SESSION_KEY);
    }
  } catch {
    return;
  }
}

export function loadLastActiveSessionId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_SESSION_KEY);
  } catch {
    return null;
  }
}

function pruneOldTranscripts(keepSessionId: string): void {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_PREFIX)) {
      keys.push(key);
    }
  }

  if (keys.length <= MAX_STORED_SESSIONS) {
    return;
  }

  const removable = keys.filter((k) => k !== `${STORAGE_PREFIX}${keepSessionId}`);
  const excess = keys.length - MAX_STORED_SESSIONS;
  for (let i = 0; i < excess && i < removable.length; i++) {
    localStorage.removeItem(removable[i]);
  }
}
