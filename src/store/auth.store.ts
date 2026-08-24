import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  token: string | null;
  userId: string | null;
  tenantId: string | null;
  roleId: string | null;
  setAuth: (token: string, userId: string, tenantId: string, roleId: string) => void;
  clearAuth: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null, userId: null, tenantId: null, roleId: null,
      setAuth: (token, userId, tenantId, roleId) => set({ token, userId, tenantId, roleId }),
      clearAuth: () => set({ token: null, userId: null, tenantId: null, roleId: null }),
      isAuthenticated: () => !!get().token,
    }),
    { name: "gaming-shop-auth" },
  ),
);
