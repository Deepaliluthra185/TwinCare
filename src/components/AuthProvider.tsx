'use client';

import { useState, useEffect, useCallback, ReactNode } from 'react';
import { AuthContext } from '@/lib/useAuth';
import { useRouter } from 'next/navigation';

interface AuthUser {
  id: string;
  email: string;
}

interface Profile {
  id: string;
  name: string;
  age?: number | null;
  sex?: string | null;
  bloodGroup?: string | null;
  isDefault: boolean;
}

function isValidObjectId(id?: string | null): boolean {
  return typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);
}

function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    if (!payload.exp) return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const clearAuth = useCallback(() => {
    setUser(null);
    setToken(null);
    setProfile(null);
    setProfiles([]);
    localStorage.removeItem('tc_auth');
  }, []);

  // Load and validate session from localStorage on mount
  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      const stored = localStorage.getItem('tc_auth');
      if (!stored) {
        setLoading(false);
        return;
      }

      try {
        const { user: u, token: t, profile: p, profiles: ps } = JSON.parse(stored);
        if (!t || !u || !isValidObjectId(u.id) || (p?.id && !isValidObjectId(p.id)) || isTokenExpired(t)) {
          clearAuth();
          setLoading(false);
          return;
        }

        const res = await fetch('/api/profiles', {
          headers: { authorization: `Bearer ${t}` },
        });
        if (cancelled) return;

        if (!res.ok) {
          clearAuth();
          setLoading(false);
          return;
        }

        const json = await res.json().catch(() => null);
        const serverProfiles: Profile[] = Array.isArray(json?.data) ? json.data : (ps || []);
        if (res.ok && serverProfiles.length === 0) {
          clearAuth();
          setLoading(false);
          return;
        }

        const activeProfile =
          serverProfiles.find((sp) => sp.id === p?.id) ||
          serverProfiles.find((sp) => sp.isDefault) ||
          serverProfiles[0] ||
          p;

        setUser(u);
        setToken(t);
        setProfile(activeProfile);
        setProfiles(serverProfiles);
        localStorage.setItem(
          'tc_auth',
          JSON.stringify({ user: u, token: t, profile: activeProfile, profiles: serverProfiles })
        );
      } catch {
        clearAuth();
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    init();
    return () => {
      cancelled = true;
    };
  }, [clearAuth]);

  const persist = (u: AuthUser, t: string, p: Profile, ps: Profile[]) => {
    setUser(u);
    setToken(t);
    setProfile(p);
    setProfiles(ps);
    localStorage.setItem('tc_auth', JSON.stringify({ user: u, token: t, profile: p, profiles: ps }));
  };

  const refreshProfiles = useCallback(async () => {
    if (!token) return;
    const res = await fetch('/api/profiles', {
      headers: { authorization: `Bearer ${token}` },
    });
    if (res.status === 401 || res.status === 403) {
      clearAuth();
      router.push('/login');
      return;
    }
    const json = await res.json();
    if (json.data) {
      setProfiles(json.data);
      const stored = localStorage.getItem('tc_auth');
      if (stored) {
        const parsed = JSON.parse(stored);
        localStorage.setItem('tc_auth', JSON.stringify({ ...parsed, profiles: json.data }));
      }
    }
  }, [token, clearAuth, router]);

  const login = async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Login failed');
    const { user: u, token: t, profile: p } = json.data;
    // Fetch all profiles
    const pRes = await fetch('/api/profiles', { headers: { authorization: `Bearer ${t}` } });
    const pJson = await pRes.json();
    const allProfiles = pJson.data || [p];
    persist(u, t, p || allProfiles[0], allProfiles);
  };

  const register = async (email: string, password: string, name?: string) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Registration failed');
    const { user: u, token: t, profile: p } = json.data;
    persist(u, t, p, [p]);
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    clearAuth();
    router.push('/');
  };

  const switchProfile = (p: Profile) => {
    setProfile(p);
    const stored = localStorage.getItem('tc_auth');
    if (stored) {
      const parsed = JSON.parse(stored);
      localStorage.setItem('tc_auth', JSON.stringify({ ...parsed, profile: p }));
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, profiles, token, loading, login, register, logout, switchProfile, refreshProfiles }}>
      {children}
    </AuthContext.Provider>
  );
}
