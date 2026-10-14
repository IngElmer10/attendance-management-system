export function authenticatedFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  if (typeof window !== "undefined") {
    try {
      const session = JSON.parse(localStorage.getItem("session") ?? "null");
      if (session?.accessToken) {
        headers.set("Authorization", `Bearer ${session.accessToken}`);
      }
    } catch {
      localStorage.removeItem("session");
    }
  }

  return fetch(input, { ...init, headers });
}