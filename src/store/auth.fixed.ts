import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import { User } from '../types';

type AuthState = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: {
    id: 'user-001',
    name: 'Jonatas Dev',
    email: 'jonatas@rn-bh.dev',
    role: 'admin',
  },
  token: 'mock-jwt-token-abc123',
  isLoading: false,
  setAuth: (user, token) => set({ user, token }),
  clearAuth: () => set({ user: null, token: null }),
  setLoading: (loading) => set({ isLoading: loading }),
}));

// ✅ Helpers pré-configurados com seletores
// Use estes em vez de chamar useAuthStore() diretamente

// Campo primitivo — sem useShallow necessário
export const useToken = () => useAuthStore((s) => s.token);
export const useUser = () => useAuthStore((s) => s.user);
export const useIsLoading = () => useAuthStore((s) => s.isLoading);

// Dois campos — usa useShallow para comparação campo a campo
export const useAuthState = () =>
  useAuthStore(useShallow((s) => ({ user: s.user, token: s.token })));

// Acesso fora de componentes (interceptors, services)
// Impossível com Context API
export const getToken = () => useAuthStore.getState().token;
export const getUser = () => useAuthStore.getState().user;
