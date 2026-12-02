import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../services/api';
import type { Player } from '../types';
interface AuthValue { user: Player | null; loading: boolean; signIn: (email: string, password: string) => Promise<void>; register: (username: string, email: string, password: string) => Promise<void>; signOut: () => Promise<void>; refresh: () => Promise<void> }
const AuthContext = createContext<AuthValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Player | null>(null); const [loading, setLoading] = useState(true);
  const refresh = async () => { try { const response = await api.get('/auth/me'); setUser(response.data.data.user); } catch { setUser(null); } finally { setLoading(false); } };
  useEffect(() => { void refresh(); }, []);
  const value = useMemo<AuthValue>(() => ({ user, loading, refresh, signIn: async (email, password) => { const r = await api.post('/auth/login', { email, password }); setUser(r.data.data.user); }, register: async (username, email, password) => { const r = await api.post('/auth/register', { username, email, password }); setUser(r.data.data.user); }, signOut: async () => { try { await api.post('/auth/logout'); } finally { setUser(null); } } }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() { const context = useContext(AuthContext); if (!context) throw new Error('useAuth must be used within AuthProvider'); return context; }
