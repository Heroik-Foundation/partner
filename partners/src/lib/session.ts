export interface Session {
  sessionToken: string;
  name: string;
  email: string;
  photoUrl?: string;
}

const SESSIONS_KEY = "user_sessions";
const ACTIVE_EMAIL_KEY = "active_session_email";
const SESSIONS_COOKIE = "user_sessions";
const ACTIVE_INDEX_COOKIE = "active_session_idx";
const SESSION_EXPIRY_DAYS = 30;
const SESSIONS_UPDATED_EVENT = "hiroek-sessions-updated";

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const cookies = document.cookie.split(";").reduce(
    (acc, c) => {
      const idx = c.indexOf("=");
      if (idx === -1) return acc;
      const k = c.slice(0, idx).trim();
      const v = c.slice(idx + 1).trim();
      if (k) acc[k] = v || "";
      return acc;
    },
    {} as Record<string, string>,
  );
  return cookies[name] ?? null;
}

function setCookie(name: string, value: string, days: number): void {
  if (typeof document === "undefined") return;
  const date = new Date();
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
  const expires = `expires=${date.toUTCString()}`;
  const isHttps =
    typeof window !== "undefined" && window.location.protocol === "https:";
  document.cookie = `${name}=${value}; ${expires}; path=/; SameSite=Lax${isHttps ? "; Secure" : ""}`;
}

function deleteCookie(name: string): void {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;`;
}

function notifySessionsChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SESSIONS_UPDATED_EVENT));
  }
}

export function subscribeToSessions(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (e: StorageEvent) => {
    if (e.key === SESSIONS_KEY || e.key === ACTIVE_EMAIL_KEY || e.key === null) {
      listener();
    }
  };
  window.addEventListener(SESSIONS_UPDATED_EVENT, listener);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(SESSIONS_UPDATED_EVENT, listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function migrateCookieSessionsIfNeeded(): void {
  if (typeof window === "undefined") return;
  try {
    const existingLocal = window.localStorage.getItem(SESSIONS_KEY);
    if (existingLocal) return;

    const rawCookie = getCookie(SESSIONS_COOKIE);
    if (!rawCookie) return;

    const parsed = JSON.parse(decodeURIComponent(rawCookie)) as Session[];
    if (!Array.isArray(parsed) || parsed.length === 0) return;

    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(parsed));

    const idxRaw = getCookie(ACTIVE_INDEX_COOKIE);
    const idx = idxRaw ? parseInt(idxRaw, 10) : 0;
    const active =
      idx >= 0 && idx < parsed.length ? parsed[idx] : parsed[0];
    if (active?.email) {
      window.localStorage.setItem(ACTIVE_EMAIL_KEY, active.email);
    }
  } catch {
    // Ignore malformed legacy cookie
  }
}

function saveSessions(sessions: Session[]): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  }
  // Best-effort cookie sync for small session lists; clean up legacy index cookie
  try {
    const encoded = encodeURIComponent(JSON.stringify(sessions));
    if (encoded.length <= 3800) {
      setCookie(SESSIONS_COOKIE, encoded, SESSION_EXPIRY_DAYS);
    } else {
      deleteCookie(SESSIONS_COOKIE);
    }
  } catch {
    // Ignore cookie sync errors
  }
}

export function getAllSessions(): Session[] {
  if (typeof window === "undefined") return [];
  migrateCookieSessionsIfNeeded();

  try {
    const raw = window.localStorage.getItem(SESSIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Session[]) : [];
    }
  } catch {
    // Fallback to cookie if localStorage fails
  }

  const rawCookie = getCookie(SESSIONS_COOKIE);
  if (!rawCookie) return [];
  try {
    const parsed = JSON.parse(decodeURIComponent(rawCookie));
    return Array.isArray(parsed) ? (parsed as Session[]) : [];
  } catch {
    return [];
  }
}

export function getActiveSession(): Session | null {
  const sessions = getAllSessions();
  if (sessions.length === 0) return null;

  if (typeof window !== "undefined") {
    const activeEmail = window.localStorage.getItem(ACTIVE_EMAIL_KEY);
    if (activeEmail) {
      const matched = sessions.find(
        (s) => s.email.toLowerCase() === activeEmail.toLowerCase(),
      );
      if (matched) return matched;
    }
  }

  const idxRaw = getCookie(ACTIVE_INDEX_COOKIE);
  const idx = idxRaw ? parseInt(idxRaw, 10) : 0;
  return idx >= 0 && idx < sessions.length ? sessions[idx] : sessions[0];
}

export function addSession(session: Session, switchTo: boolean = false): void {
  let sessions = getAllSessions();
  const currentActive = getActiveSession();
  const normalizedEmail = session.email.trim().toLowerCase();

  sessions = sessions.filter(
    (s) => s.email.trim().toLowerCase() !== normalizedEmail,
  );
  sessions.push({
    ...session,
    email: session.email.trim(),
  });

  saveSessions(sessions);

  const shouldSwitch = switchTo || !currentActive;
  const targetSession = shouldSwitch
    ? sessions[sessions.length - 1]
    : currentActive;

  if (targetSession) {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(ACTIVE_EMAIL_KEY, targetSession.email);
    }
    const targetIdx = sessions.findIndex(
      (s) => s.email.toLowerCase() === targetSession.email.toLowerCase(),
    );
    if (targetIdx !== -1) {
      setCookie(ACTIVE_INDEX_COOKIE, targetIdx.toString(), SESSION_EXPIRY_DAYS);
    }
    updateActiveTokenCookie(targetSession.sessionToken);
  }

  notifySessionsChanged();
}

export function setActiveSession(email: string): boolean {
  const sessions = getAllSessions();
  const normalized = email.trim().toLowerCase();
  const index = sessions.findIndex(
    (s) => s.email.trim().toLowerCase() === normalized,
  );
  if (index === -1) return false;

  const target = sessions[index];
  if (typeof window !== "undefined") {
    window.localStorage.setItem(ACTIVE_EMAIL_KEY, target.email);
  }
  setCookie(ACTIVE_INDEX_COOKIE, index.toString(), SESSION_EXPIRY_DAYS);
  updateActiveTokenCookie(target.sessionToken);
  notifySessionsChanged();
  return true;
}

export function removeSession(email: string): void {
  const sessions = getAllSessions();
  const normalized = email.trim().toLowerCase();
  const currentActive = getActiveSession();
  const wasActive =
    currentActive?.email.trim().toLowerCase() === normalized;

  const remaining = sessions.filter(
    (s) => s.email.trim().toLowerCase() !== normalized,
  );
  saveSessions(remaining);

  if (remaining.length === 0) {
    clearAllSessions();
    return;
  }

  const nextActive = wasActive
    ? remaining[0]
    : currentActive &&
        remaining.some(
          (s) =>
            s.email.toLowerCase() === currentActive.email.toLowerCase(),
        )
      ? currentActive
      : remaining[0];

  if (typeof window !== "undefined") {
    window.localStorage.setItem(ACTIVE_EMAIL_KEY, nextActive.email);
  }
  const nextIdx = remaining.findIndex(
    (s) => s.email.toLowerCase() === nextActive.email.toLowerCase(),
  );
  setCookie(
    ACTIVE_INDEX_COOKIE,
    Math.max(0, nextIdx).toString(),
    SESSION_EXPIRY_DAYS,
  );
  updateActiveTokenCookie(nextActive.sessionToken);
  notifySessionsChanged();
}

export function clearAllSessions(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(SESSIONS_KEY);
    window.localStorage.removeItem(ACTIVE_EMAIL_KEY);
  }
  deleteCookie(SESSIONS_COOKIE);
  deleteCookie(ACTIVE_INDEX_COOKIE);
  deleteCookie("sessionToken");
  notifySessionsChanged();
}

function updateActiveTokenCookie(token: string): void {
  if (token) {
    setCookie("sessionToken", token, SESSION_EXPIRY_DAYS);
  } else {
    deleteCookie("sessionToken");
  }
}
