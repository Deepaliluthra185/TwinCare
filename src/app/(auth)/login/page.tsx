'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/useAuth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AmbientBackground } from '@/components/AmbientBackground';
import { Activity, ArrowLeft, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      const nextPath =
        typeof window !== 'undefined' ? sessionStorage.getItem('tc_post_login_path') : null;
      if (typeof window !== 'undefined' && nextPath) {
        sessionStorage.removeItem('tc_post_login_path');
      }
      router.push(nextPath || '/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-12">
      <AmbientBackground />

      <div className="w-full max-w-md relative z-10 tc-fadein">
        <div className="text-center mb-7">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-5" style={{ textDecoration: 'none' }}>
            <span
              className="w-11 h-11 rounded-full flex items-center justify-center"
              style={{
                background: 'var(--accent)',
                color: '#FFFFFF',
                boxShadow: '0 8px 20px rgba(47, 91, 234, 0.25)',
              }}
            >
              <Activity size={20} strokeWidth={2} />
            </span>
            <span
              style={{
                fontSize: '1.2rem',
                fontWeight: 600,
                letterSpacing: '-0.02em',
                color: 'var(--text-primary)',
              }}
            >
              TwinCare
            </span>
          </Link>
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            Welcome back
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Sign in to view your health twin
          </p>
        </div>

        <div className="tc-glass p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="tc-label" htmlFor="login-email">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                className="tc-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="tc-label" htmlFor="login-password">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                className="tc-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div
                className="flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm"
                style={{
                  background: 'var(--status-attention-bg)',
                  color: 'var(--status-attention)',
                  border: '1px solid rgba(220, 38, 38, 0.22)',
                }}
              >
                <AlertCircle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="tc-btn-navy w-full py-3 mt-1"
              disabled={loading}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <div
          className="mt-4 tc-glass-subtle px-5 py-3.5 text-xs"
          style={{ color: 'var(--text-secondary)' }}
        >
          <p className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
            Demo account
          </p>
          <p className="m-0">Email: demo@twincare.health</p>
          <p className="m-0">Password: demo1234</p>
        </div>

        <p className="text-center text-sm mt-5" style={{ color: 'var(--text-secondary)' }}>
          No account yet?{' '}
          <Link href="/register" className="font-medium" style={{ color: 'var(--accent)', textDecoration: 'none' }}>
            Create one
          </Link>
        </p>
        <p className="text-center mt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium"
            style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}
          >
            <ArrowLeft size={13} /> Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
