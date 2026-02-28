import { create } from "zustand";
import { restoreUser, type User } from "../services/authService";

interface AuthState {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  init: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user }),
  init: async () => {
    try {
      const user = await restoreUser();
      set({ user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },
}));
