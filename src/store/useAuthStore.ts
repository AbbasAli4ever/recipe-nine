import { create } from "zustand";
import { fetchMe, restoreUser, type User } from "../services/authService";

interface AuthState {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  updateUser: (partial: Partial<User>) => void;
  init: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user }),
  updateUser: (partial) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...partial } : state.user,
    })),
  init: async () => {
    try {
      const user = await restoreUser();
      set({ user, loading: false });
      // Fetch fresh profile (presigned profilePic URL) from the server
      if (user) {
        fetchMe()
          .then((fresh) => {
            set((state) => ({
              user: state.user
                ? {
                    ...state.user,
                    name: fresh.name,
                    profilePic: fresh.profilePic,
                    emailVerified: fresh.emailVerified,
                  }
                : state.user,
            }));
          })
          .catch(() => {});
      }
    } catch {
      set({ user: null, loading: false });
    }
  },
}));
