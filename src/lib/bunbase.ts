import { BunBaseClient } from "@bunbase/js";
import { localStorageAdapter } from "@bunbase/react-sdk";

export const client = new BunBaseClient({
  url: import.meta.env.VITE_BUNBASE_URL,
});

const ACCESS_TOKEN_KEY = "bb_at";
const REFRESH_TOKEN_KEY = "bb_rt";
const USER_KEY = "bb_user";

// Persist auth session across full page reloads in browser environments.
if (typeof window !== "undefined") {
  const at = window.localStorage.getItem(ACCESS_TOKEN_KEY);
  const rt = window.localStorage.getItem(REFRESH_TOKEN_KEY);
  const userRaw = window.localStorage.getItem(USER_KEY);
  let user: unknown = undefined;
  if (userRaw) {
    try {
      user = JSON.parse(userRaw);
    } catch {
      user = undefined;
    }
  }

  if (at && rt) {
    client.auth.restoreSession(at, rt, (user as Parameters<typeof client.auth.restoreSession>[2]) ?? undefined);
  }

  client.auth.onAuthChange((session) => {
    if (session) {
      window.localStorage.setItem(ACCESS_TOKEN_KEY, session.accessToken);
      window.localStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
      const currentUser = client.auth.getCachedUser();
      if (currentUser) {
        window.localStorage.setItem(USER_KEY, JSON.stringify(currentUser));
      }
      return;
    }

    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  });
}

export { localStorageAdapter };
