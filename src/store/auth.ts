import { create } from 'zustand';
import { User } from '../types';

type AuthState = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
};

// ⚠️ ERRO #3 (proposital para a demo):
// Este store é consumido em vários componentes sem seletor.
// Qualquer mudança em qualquer campo (user, token, isLoading)
// re-renderiza TODOS os componentes que chamam useAuthStore().
// Ver: src/screens/TaskListScreen.tsx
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
