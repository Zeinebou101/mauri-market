// The session returned by the API, kept in the browser
import { useSyncExternalStore } from "react";

export type AuthResponse = {
  token: string;
  user: { id: number; name: string; email: string; role: "CUSTOMER" | "STORE_OWNER" | "ADMIN" };
};

const KEY = "session";
const CHANGE = "session-change";

export function saveSession(session: AuthResponse) {
  localStorage.setItem(KEY, JSON.stringify(session));
  window.dispatchEvent(new Event(CHANGE));
}

export function clearSession() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onChange); // login or logout in another tab
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onChange);
  };
}

// The saved session, or null. The API still checks the token on each protected request
export function useSession(): AuthResponse | null {
  const saved = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY),
    () => null,
  );
  return saved ? (JSON.parse(saved) as AuthResponse) : null;
}

// False on the server and during the first render, when the saved session cannot be read yet
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
