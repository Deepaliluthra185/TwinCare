'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/useAuth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AmbientBackground } from '@/components/AmbientBackground';
import { Activity, ArrowLeft, AlertCircle, ShieldCheck } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '', confirm: '', name: '' });
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    if (!consent) return setError('Please accept the data consent to continue');
    setLoading(true);
    try {
      await register(form.email, form.password, form.name);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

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
            Create your health twin
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Private, calm, and always under your control
          </p>
        </div>

        <div className="tc-glass p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="tc-label" htmlFor="reg-name">
                Your name (optional)
              </label>
              <input
                id="reg-name"
                type="text"
                className="tc-input"
                placeholder="Priya Sharma"
                value={form.name}
                onChange={set('name')}
              />
            </div>
            <div>
              <label className="tc-label" htmlFor="reg-email">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                className="tc-input"
                placeholder="you@example.com"
                value={form.email}
                onChange={set('email')}
                required
              />
            </div>
            <div>
              <label className="tc-label" htmlFor="reg-password">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                className="tc-input"
                placeholder="At least 8 characters"
                value={form.password}
                onChange={set('password')}
                required
                minLength={8}
              />
            </div>
            <div>
              <label className="tc-label" htmlFor="reg-confirm">
                Confirm password
              </label>
              <input
                id="reg-confirm"
                type="password"
                className="tc-input"
                placeholder="Re-enter your password"
                value={form.confirm}
                onChange={set('confirm')}
                required
              />
            </div>

            <div
              className="rounded-2xl p-4 text-xs"
              style={{
                background: 'rgba(255, 255, 255, 0.72)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <p className="font-semibold flex items-center gap-1.5 mb-1" style={{ color: 'var(--text-primary)' }}>
                <ShieldCheck size={15} style={{ color: 'var(--accent)' }} />
                Data consent
              </p>
              <p className="m-0 leading-relaxed">
                TwinCare stores your health records privately so your twin stays up to date. Your data is never sold, and you can export or permanently delete it anytime in Settings.
              </p>
              <label className="flex items-start gap-2.5 mt-3 cursor-pointer" style={{ color: 'var(--text-primary)' }}>
                <input
                  type="checkbox"
                  className="mt-0.5 accent-[#2F5BEA]"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <span>I understand and consent to this data storage</span>
              </label>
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
              className="tc-btn-navy w-full py-3"
              disabled={loading}
            >
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm mt-5" style={{ color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link href="/login" className="font-medium" style={{ color: 'var(--accent)', textDecoration: 'none' }}>
            Sign in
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
