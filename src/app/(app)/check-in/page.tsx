'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/useAuth';
import { useRouter } from 'next/navigation';
import { CheckCircle2, AlertCircle } from 'lucide-react';

const SYMPTOMS = [
  'Headache',
  'Fatigue',
  'Nausea',
  'Dizziness',
  'Chest pain',
  'Shortness of breath',
  'Joint pain',
  'Stomach ache',
  'Fever',
  'Cough',
  'Sore throat',
  'Back pain',
];

export default function CheckInPage() {
  const { profile, token } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    sleepHours: '',
    mood: 0,
    energy: 0,
    waterLiters: '',
    symptoms: [] as string[],
    restingHR: '',
    steps: '',
    systolicBP: '',
    diastolicBP: '',
    bloodSugar: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const toggleSymptom = (s: string) =>
    setForm((f) => ({
      ...f,
      symptoms: f.symptoms.includes(s) ? f.symptoms.filter((x) => x !== s) : [...f.symptoms, s],
    }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !token) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/check-ins', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({
          profileId: profile.id,
          sleepHours: form.sleepHours ? parseFloat(form.sleepHours) : null,
          mood: form.mood || null,
          energy: form.energy || null,
          waterLiters: form.waterLiters ? parseFloat(form.waterLiters) : null,
          symptoms: form.symptoms,
          restingHR: form.restingHR ? parseInt(form.restingHR) : null,
          steps: form.steps ? parseInt(form.steps) : null,
          systolicBP: form.systolicBP ? parseInt(form.systolicBP) : null,
          diastolicBP: form.diastolicBP ? parseInt(form.diastolicBP) : null,
          bloodSugar: form.bloodSugar ? parseFloat(form.bloodSugar) : null,
          notes: form.notes || null,
        }),
      });
      if (!res.ok) throw new Error('Failed to save');
      setSuccess(true);
      setTimeout(() => router.push('/dashboard'), 1500);
    } catch {
      setError('Failed to save check-in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="tc-glass px-10 py-12 text-center tc-fadein">
          <CheckCircle2
            size={44}
            className="mx-auto mb-3"
            style={{ color: 'var(--status-normal-dot)' }}
          />
          <h2 className="text-xl font-semibold">Check-in saved</h2>
          <p className="text-sm mt-1 mb-0" style={{ color: 'var(--text-secondary)' }}>
            Your health twin is updating now.
          </p>
        </div>
      </div>
    );
  }

  const Rating = ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: number;
    onChange: (v: number) => void;
  }) => (
    <div>
      <label className="tc-label">{label}</label>
      <div className="flex gap-2 flex-wrap">
        {[1, 2, 3, 4, 5].map((v) => {
          const active = value === v;
          return (
            <button
              key={v}
              type="button"
              onClick={() => onChange(v)}
              className="w-10 h-10 rounded-full text-sm font-semibold cursor-pointer transition-all"
              style={{
                background: active ? 'var(--accent)' : 'rgba(230, 234, 248, 0.72)',
                color: active ? '#FFFFFF' : 'var(--text-primary)',
                border: active ? '1px solid var(--accent)' : '1px solid var(--border-subtle)',
                boxShadow: active ? '0 4px 12px rgba(47, 91, 234, 0.28)' : 'none',
              }}
            >
              {v}
            </button>
          );
        })}
      </div>
      <p className="text-xs mt-1.5 mb-0" style={{ color: 'var(--text-secondary)' }}>
        {value === 0
          ? 'Not rated'
          : value === 1
          ? 'Very low'
          : value === 2
          ? 'Low'
          : value === 3
          ? 'Moderate'
          : value === 4
          ? 'Good'
          : 'Excellent'}
      </p>
    </div>
  );

  return (
    <div style={{ maxWidth: 740, margin: '0 auto', padding: '20px 24px 36px' }}>
      <div className="tc-glass px-6 py-5 mb-5">
        <h1 className="tc-page-title">Daily check-in</h1>
        <p className="tc-caption mt-1">30 seconds to update your twin. Every field is optional.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="tc-surface-readable">
          <h2 className="tc-section-title mb-4">Sleep and hydration</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="tc-label" htmlFor="ci-sleep">
                Sleep (hours)
              </label>
              <input
                id="ci-sleep"
                type="number"
                className="tc-input"
                placeholder="7.5"
                min="0"
                max="24"
                step="0.5"
                value={form.sleepHours}
                onChange={(e) => setForm((f) => ({ ...f, sleepHours: e.target.value }))}
              />
            </div>
            <div>
              <label className="tc-label" htmlFor="ci-water">
                Water (liters)
              </label>
              <input
                id="ci-water"
                type="number"
                className="tc-input"
                placeholder="2.5"
                min="0"
                max="10"
                step="0.25"
                value={form.waterLiters}
                onChange={(e) => setForm((f) => ({ ...f, waterLiters: e.target.value }))}
              />
            </div>
          </div>
        </div>

        <div className="tc-surface-readable">
          <h2 className="tc-section-title mb-4">How are you feeling?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Rating
              label="Mood"
              value={form.mood}
              onChange={(v) => setForm((f) => ({ ...f, mood: v }))}
            />
            <Rating
              label="Energy"
              value={form.energy}
              onChange={(v) => setForm((f) => ({ ...f, energy: v }))}
            />
          </div>
        </div>

        <div className="tc-surface-readable">
          <h2 className="tc-section-title mb-3">Symptoms today</h2>
          <div className="flex flex-wrap gap-2">
            {SYMPTOMS.map((s) => {
              const active = form.symptoms.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSymptom(s)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors"
                  style={{
                    background: active ? 'var(--status-attention-bg)' : 'rgba(230, 234, 248, 0.65)',
                    color: active ? 'var(--status-attention)' : 'var(--text-primary)',
                    border: active
                      ? '1px solid rgba(220, 38, 38, 0.30)'
                      : '1px solid var(--border-subtle)',
                  }}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        <div className="tc-surface-readable">
          <h2 className="tc-section-title mb-4">Vitals (optional)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="tc-label" htmlFor="ci-hr">
                Resting heart rate (bpm)
              </label>
              <input
                id="ci-hr"
                type="number"
                className="tc-input"
                placeholder="72"
                min="30"
                max="200"
                value={form.restingHR}
                onChange={(e) => setForm((f) => ({ ...f, restingHR: e.target.value }))}
              />
            </div>
            <div>
              <label className="tc-label" htmlFor="ci-steps">
                Steps
              </label>
              <input
                id="ci-steps"
                type="number"
                className="tc-input"
                placeholder="8000"
                min="0"
                value={form.steps}
                onChange={(e) => setForm((f) => ({ ...f, steps: e.target.value }))}
              />
            </div>
            <div>
              <label className="tc-label" htmlFor="ci-sys">
                BP systolic (mmHg)
              </label>
              <input
                id="ci-sys"
                type="number"
                className="tc-input"
                placeholder="120"
                min="60"
                max="250"
                value={form.systolicBP}
                onChange={(e) => setForm((f) => ({ ...f, systolicBP: e.target.value }))}
              />
            </div>
            <div>
              <label className="tc-label" htmlFor="ci-dia">
                BP diastolic (mmHg)
              </label>
              <input
                id="ci-dia"
                type="number"
                className="tc-input"
                placeholder="80"
                min="40"
                max="150"
                value={form.diastolicBP}
                onChange={(e) => setForm((f) => ({ ...f, diastolicBP: e.target.value }))}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="tc-label" htmlFor="ci-bs">
                Blood sugar (mg/dL)
              </label>
              <input
                id="ci-bs"
                type="number"
                className="tc-input"
                placeholder="90"
                min="30"
                max="600"
                step="0.1"
                value={form.bloodSugar}
                onChange={(e) => setForm((f) => ({ ...f, bloodSugar: e.target.value }))}
              />
            </div>
          </div>
        </div>

        <div className="tc-surface-readable">
          <label className="tc-label" htmlFor="ci-notes">
            Notes (optional)
          </label>
          <textarea
            id="ci-notes"
            className="tc-input"
            placeholder="Anything else you want to remember…"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          />
        </div>

        {error && (
          <div
            className="flex items-center gap-2 rounded-2xl px-4 py-3 text-sm"
            style={{
              background: 'var(--status-attention-bg)',
              color: 'var(--status-attention)',
              border: '1px solid rgba(220, 38, 38, 0.25)',
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <button type="submit" className="tc-btn-navy w-full py-3.5" disabled={loading}>
          {loading ? 'Saving…' : 'Save check-in and update twin'}
        </button>
      </form>
    </div>
  );
}
