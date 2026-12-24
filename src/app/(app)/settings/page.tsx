'use client';

import { useState, useEffect, Suspense } from 'react';
import { useAuth } from '@/lib/useAuth';
import { useRouter, useSearchParams } from 'next/navigation';
import { Download, Trash2, Check } from 'lucide-react';

type Tab = 'profile' | 'profiles' | 'data';

function SettingsContent() {
  const { profile, token, refreshProfiles, profiles } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<Tab>((searchParams.get('tab') as Tab) || 'profile');
  const [form, setForm] = useState({
    name: '',
    age: '',
    sex: '',
    heightCm: '',
    weightKg: '',
    bloodGroup: '',
    knownConditions: '',
    currentMedicines: '',
    allergies: '',
    emergencyName: '',
    emergencyPhone: '',
    emergencyRelation: '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [newProfile, setNewProfile] = useState({ name: '', age: '', sex: '' });
  const [addingProfile, setAddingProfile] = useState(false);

  useEffect(() => {
    if (!profile) return;
    const p = profile as unknown as Record<string, string>;
    const ec = (() => {
      try {
        return p.emergencyContact ? JSON.parse(p.emergencyContact) : null;
      } catch {
        return null;
      }
    })();
    const cond = (() => {
      try {
        return p.knownConditions ? JSON.parse(p.knownConditions).join(', ') : '';
      } catch {
        return '';
      }
    })();
    const meds = (() => {
      try {
        return p.currentMedicines ? JSON.parse(p.currentMedicines).join(', ') : '';
      } catch {
        return '';
      }
    })();
    const allerg = (() => {
      try {
        return p.allergies ? JSON.parse(p.allergies).join(', ') : '';
      } catch {
        return '';
      }
    })();
    setForm({
      name: profile.name || '',
      age: profile.age?.toString() || '',
      sex: profile.sex || '',
      heightCm: p.heightCm?.toString() || '',
      weightKg: p.weightKg?.toString() || '',
      bloodGroup: p.bloodGroup || '',
      knownConditions: cond,
      currentMedicines: meds,
      allergies: allerg,
      emergencyName: ec?.name || '',
      emergencyPhone: ec?.phone || '',
      emergencyRelation: ec?.relation || '',
    });
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !token) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/profiles/${profile.id}`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: form.name,
          age: form.age || null,
          sex: form.sex || null,
          heightCm: form.heightCm || null,
          weightKg: form.weightKg || null,
          bloodGroup: form.bloodGroup || null,
          knownConditions: form.knownConditions
            ? form.knownConditions
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            : [],
          currentMedicines: form.currentMedicines
            ? form.currentMedicines
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            : [],
          allergies: form.allergies
            ? form.allergies
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            : [],
          emergencyContact: form.emergencyName
            ? {
                name: form.emergencyName,
                phone: form.emergencyPhone,
                relation: form.emergencyRelation,
              }
            : null,
        }),
      });
      if (res.ok) {
        setSaved(true);
        await refreshProfiles();
        setTimeout(() => setSaved(false), 2000);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAddProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setAddingProfile(true);
    try {
      const res = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: newProfile.name,
          age: newProfile.age || null,
          sex: newProfile.sex || null,
        }),
      });
      if (res.ok) {
        await refreshProfiles();
        setNewProfile({ name: '', age: '', sex: '' });
      }
    } finally {
      setAddingProfile(false);
    }
  };

  const handleExport = async () => {
    if (!profile || !token) return;
    const res = await fetch(`/api/export?profileId=${profile.id}`, {
      headers: { authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    const blob = new Blob([JSON.stringify(json.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `twincare-export-${profile.name}.json`;
    a.click();
  };

  const handleDelete = async () => {
    if (!confirm('This will permanently delete all your data. This cannot be undone. Continue?')) {
      return;
    }
    if (!token) return;
    await fetch('/api/export', { method: 'DELETE', headers: { authorization: `Bearer ${token}` } });
    router.push('/');
  };

  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [k]: e.target.value }));

  return (
    <div style={{ maxWidth: 740, margin: '0 auto', padding: '20px 24px 36px' }}>
      <div className="tc-glass px-6 py-5 mb-5">
        <h1 className="tc-page-title">Settings</h1>
        <p className="tc-caption mt-1">Manage your profile, family members, and data privacy.</p>
      </div>

      {/* Glass Pill Tabs */}
      <div
        className="inline-flex gap-1 p-1.5 mb-5 flex-wrap"
        style={{
          background: 'rgba(255, 255, 255, 0.58)',
          border: '1px solid rgba(255, 255, 255, 0.85)',
          borderRadius: 9999,
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        {(['profile', 'profiles', 'data'] as Tab[]).map((t) => {
          const active = tab === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className="px-4 py-1.5 rounded-full text-sm font-medium border-0 cursor-pointer transition-colors"
              style={{
                background: active ? 'var(--accent)' : 'transparent',
                color: active ? '#FFFFFF' : 'var(--text-secondary)',
              }}
            >
              {t === 'profile' ? 'My profile' : t === 'profiles' ? 'Family profiles' : 'Data and privacy'}
            </button>
          );
        })}
      </div>

      {tab === 'profile' && (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="tc-surface-readable space-y-4">
            <h2 className="tc-section-title">Personal information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="tc-label">Name</label>
                <input className="tc-input" value={form.name} onChange={f('name')} placeholder="Your name" />
              </div>
              <div>
                <label className="tc-label">Age</label>
                <input
                  type="number"
                  className="tc-input"
                  value={form.age}
                  onChange={f('age')}
                  placeholder="30"
                  min="0"
                  max="150"
                />
              </div>
              <div>
                <label className="tc-label">Sex</label>
                <select className="tc-input" value={form.sex} onChange={f('sex')}>
                  <option value="">Select…</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="tc-label">Height (cm)</label>
                <input type="number" className="tc-input" value={form.heightCm} onChange={f('heightCm')} placeholder="170" />
              </div>
              <div>
                <label className="tc-label">Weight (kg)</label>
                <input
                  type="number"
                  className="tc-input"
                  value={form.weightKg}
                  onChange={f('weightKg')}
                  placeholder="70"
                  step="0.1"
                />
              </div>
              <div>
                <label className="tc-label">Blood group</label>
                <select className="tc-input" value={form.bloodGroup} onChange={f('bloodGroup')}>
                  <option value="">Unknown</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                    <option key={bg}>{bg}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="tc-surface-readable space-y-4">
            <h2 className="tc-section-title">Medical history</h2>
            <div>
              <label className="tc-label">Known conditions (comma-separated)</label>
              <textarea
                className="tc-input"
                value={form.knownConditions}
                onChange={f('knownConditions')}
                placeholder="Type 2 diabetes, Hypertension…"
              />
            </div>
            <div>
              <label className="tc-label">Current medicines (comma-separated)</label>
              <textarea
                className="tc-input"
                value={form.currentMedicines}
                onChange={f('currentMedicines')}
                placeholder="Metformin 500mg, Aspirin 75mg…"
              />
            </div>
            <div>
              <label className="tc-label">Allergies (comma-separated)</label>
              <input
                className="tc-input"
                value={form.allergies}
                onChange={f('allergies')}
                placeholder="Penicillin, Shellfish…"
              />
            </div>
          </div>

          <div className="tc-surface-readable space-y-4">
            <h2 className="tc-section-title">Emergency contact</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="tc-label">Name</label>
                <input className="tc-input" value={form.emergencyName} onChange={f('emergencyName')} placeholder="Contact name" />
              </div>
              <div>
                <label className="tc-label">Phone</label>
                <input className="tc-input" value={form.emergencyPhone} onChange={f('emergencyPhone')} placeholder="Phone number" />
              </div>
              <div>
                <label className="tc-label">Relation</label>
                <input className="tc-input" value={form.emergencyRelation} onChange={f('emergencyRelation')} placeholder="Spouse, Parent…" />
              </div>
            </div>
          </div>

          <button type="submit" className="tc-btn-navy w-full py-3" disabled={saving}>
            {saved ? (
              <>
                <Check size={16} /> Saved
              </>
            ) : saving ? (
              'Saving…'
            ) : (
              'Save profile'
            )}
          </button>
        </form>
      )}

      {tab === 'profiles' && (
        <div className="space-y-4">
          <div className="tc-surface-readable">
            <h2 className="tc-section-title mb-3">Family profiles ({profiles.length})</h2>
            <div className="space-y-2.5">
              {profiles.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-2xl px-4 py-3"
                  style={{
                    background: 'rgba(230, 234, 248, 0.50)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white"
                      style={{ background: 'var(--navy-pill)' }}
                    >
                      {p.name[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium m-0" style={{ color: 'var(--text-primary)' }}>
                        {p.name}
                      </p>
                      {p.isDefault && (
                        <p className="text-xs m-0" style={{ color: 'var(--text-secondary)' }}>
                          Default profile
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="tc-surface-readable">
            <h2 className="tc-section-title mb-3">Add family member</h2>
            <form onSubmit={handleAddProfile} className="space-y-4">
              <div>
                <label className="tc-label">Name</label>
                <input
                  className="tc-input"
                  value={newProfile.name}
                  onChange={(e) => setNewProfile((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Family member name"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="tc-label">Age</label>
                  <input
                    type="number"
                    className="tc-input"
                    value={newProfile.age}
                    onChange={(e) => setNewProfile((p) => ({ ...p, age: e.target.value }))}
                    placeholder="25"
                  />
                </div>
                <div>
                  <label className="tc-label">Sex</label>
                  <select
                    className="tc-input"
                    value={newProfile.sex}
                    onChange={(e) => setNewProfile((p) => ({ ...p, sex: e.target.value }))}
                  >
                    <option value="">Select…</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="tc-btn-navy" disabled={addingProfile}>
                {addingProfile ? 'Adding…' : 'Add profile'}
              </button>
            </form>
          </div>
        </div>
      )}

      {tab === 'data' && (
        <div className="space-y-4">
          <div className="tc-surface-readable">
            <h2 className="tc-section-title mb-1.5">Export your data</h2>
            <p className="text-sm mb-4 m-0" style={{ color: 'var(--text-secondary)' }}>
              Download all your health records as a JSON file, including profiles, lab reports, check-ins, and medicines.
            </p>
            <button type="button" onClick={handleExport} className="tc-btn-secondary">
              <Download size={15} />
              Export data (JSON)
            </button>
          </div>

          <div
            className="tc-surface-readable"
            style={{ border: '1px solid rgba(220, 38, 38, 0.25)' }}
          >
            <h2 className="tc-section-title mb-1.5" style={{ color: 'var(--status-attention)' }}>
              Delete all data
            </h2>
            <p className="text-sm mb-4 m-0" style={{ color: 'var(--text-secondary)' }}>
              Permanently delete your account and all associated health data. This action cannot be undone.
            </p>
            <button type="button" onClick={handleDelete} className="tc-btn-danger">
              <Trash2 size={15} />
              Delete all my data
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-2xl mx-auto p-6 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Loading settings…
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
