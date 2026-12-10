import { create } from "zustand";
import { User } from "firebase/auth";
import { loginUser, registerUser, logoutUser, getErrorMessage } from "../services/authService";

type AuthState = {
  user: User | null;     // the logged-in user (null = logged out)
  initializing: boolean; // true while checking if user is already logged in
  loading: boolean;      // true while login/register is running
  error: string | null;  // error message to show on screen

  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (shopName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  initializing: true,
  loading: false,
  error: null,

  setUser: (user) => set({ user, initializing: false }),

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      await loginUser(email, password);
      set({ loading: false });
    } catch (e: any) {
      set({ loading: false, error: getErrorMessage(e.code) });
    }
  },

  register: async (shopName, email, password) => {
    set({ loading: true, error: null });
    try {
      await registerUser(shopName, email, password);
      set({ loading: false });
    } catch (e: any) {
      set({ loading: false, error: getErrorMessage(e.code) });
    }
  },

  logout: async () => {
    await logoutUser();
    set({ user: null });
  },

  clearError: () => set({ error: null }),
}));