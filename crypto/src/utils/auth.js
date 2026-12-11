// src/utils/auth.js
const TOKEN_KEY = "cp_token";
const USER_KEY = "cp_user";
const LOGGED_KEY = "cp_loggedIn";

const API_BASE = "/api/auth";

// ─── Token helpers ──────────────────────────────────────────────────────
export const saveToken = (token) => {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch (e) {
    console.error("Failed to save token:", e);
  }
};

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (e) {
    return null;
  }
};

export const removeToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch (e) {
    console.error("Failed to remove token:", e);
  }
};

// ─── User helpers (cached locally for quick reads) ──────────────────────
export const saveUser = (userObj) => {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(userObj));
  } catch (error) {
    console.error("Failed to save user:", error);
  }
};

export const getUser = () => {
  try {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error("Failed to get user:", error);
    return null;
  }
};

export const removeUser = () => {
  try {
    localStorage.removeItem(USER_KEY);
  } catch (error) {
    console.error("Failed to remove user:", error);
  }
};

// ─── Login / Logout / Status ────────────────────────────────────────────
export const login = (userObj, token) => {
  try {
    if (token) saveToken(token);
    if (userObj) saveUser(userObj);
    localStorage.setItem(LOGGED_KEY, "true");
    window.dispatchEvent(new Event("storage"));
  } catch (error) {
    console.error("Login failed:", error);
  }
};

export const logout = () => {
  try {
    localStorage.setItem(LOGGED_KEY, "false");
    removeUser();
    removeToken();
    window.dispatchEvent(new Event("storage"));
  } catch (error) {
    console.error("Logout failed:", error);
  }
};

export const isLoggedIn = () => {
  try {
    return localStorage.getItem(LOGGED_KEY) === "true";
  } catch (error) {
    console.error("Failed to check login status:", error);
    return false;
  }
};

// ─── Auth API calls ──────────────────────────────────────────────────────

/**
 * Register a new user via the backend.
 * Returns { token, user } on success.
 */
export const registerUser = async (name, email, password) => {
  const res = await fetch(`${API_BASE}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Registration failed");
  return data;
};

/**
 * Login via the backend.
 * Returns { token, user } on success.
 */
export const loginUser = async (email, password) => {
  const res = await fetch(`${API_BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Login failed");
  return data;
};

/**
 * Fetch the current user's profile from the backend.
 */
export const fetchProfile = async () => {
  const token = getToken();
  if (!token) throw new Error("No token");
  const res = await fetch(`${API_BASE}/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch profile");
  return data.user;
};

/**
 * Update the current user's profile.
 */
export const updateProfile = async (name, email) => {
  const token = getToken();
  if (!token) throw new Error("No token");
  const res = await fetch(`${API_BASE}/profile`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name, email }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to update profile");
  return data.user;
};

// ─── Watchlist API ──────────────────────────────────────────────────────

const WATCHLIST_BASE = "/api/watchlist";

// ── Internal helper: handle 401/403 auto-logout ──────────────────────────
function handleAuthError(res) {
  if (res.status === 401 || res.status === 403) {
    // Token is invalid/expired — clear everything and reload to login
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.setItem(LOGGED_KEY, "false");
      window.dispatchEvent(new Event("storage"));
    } catch (_) {}
    throw new Error("Session expired. Please log in again.");
  }
}

/** Fetch all watchlist entries for the logged-in user */
export const fetchWatchlist = async () => {
  const token = getToken();
  if (!token) throw new Error("Not logged in. Please log in to view your watchlist.");
  const res = await fetch(WATCHLIST_BASE, {
    headers: { Authorization: `Bearer ${token}` },
  });
  handleAuthError(res);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to fetch watchlist");
  return data.watchlist;
};

/** Add a coin to the watchlist */
export const addToWatchlist = async (coin_id, coin_name, coin_symbol, coin_image, notes = "") => {
  const token = getToken();
  if (!token) throw new Error("Please log in to add coins to your watchlist.");
  const res = await fetch(WATCHLIST_BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ coin_id, coin_name, coin_symbol, coin_image, notes }),
  });
  handleAuthError(res);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to add to watchlist");
  return data;
};

/** Update notes for a watchlist entry */
export const updateWatchlistNotes = async (entryId, notes) => {
  const token = getToken();
  if (!token) throw new Error("Not logged in.");
  const res = await fetch(`${WATCHLIST_BASE}/${entryId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ notes }),
  });
  handleAuthError(res);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to update notes");
  return data;
};

/** Remove a coin from the watchlist */
export const removeFromWatchlist = async (entryId) => {
  const token = getToken();
  if (!token) throw new Error("Not logged in.");
  const res = await fetch(`${WATCHLIST_BASE}/${entryId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  handleAuthError(res);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to remove from watchlist");
  return data;
};
