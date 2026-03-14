"use client";

import { create } from "zustand";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const ensureApiUrl = () => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
  return API_URL;
};

const parseStoredUser = (rawUser) => {
  if (!rawUser) return null;

  try {
    const parsed = JSON.parse(rawUser);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
};

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,
  _hydrated: false,

  // Call once on mount to hydrate from localStorage
  hydrate: () => {
    if (typeof window === "undefined") return;
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    const user = parseStoredUser(savedUser);

    if (savedUser && !user) {
      localStorage.removeItem("user");
    }

    set({
      token: savedToken || null,
      user,
      _hydrated: true,
    });
  },

  register: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const baseUrl = ensureApiUrl();
      const response = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      set({ token: data.token, user: data.user, error: null });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Registration failed";
      set({ error: message });
      throw new Error(message);
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const baseUrl = ensureApiUrl();
      const response = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      set({ token: data.token, user: data.user, error: null });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Login failed";
      set({ error: message });
      throw new Error(message);
    } finally {
      set({ isLoading: false });
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set({ user: null, token: null, error: null });
  },

  clearError: () => set({ error: null }),
}));
