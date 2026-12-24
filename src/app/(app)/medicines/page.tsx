'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/useAuth';
import medicinesDB from '@/config/medicines.json';
import { Pill, Plus, X, AlertTriangle } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';

interface Medicine {
  id: string;
  name: string;
  dosage: string | null;
  frequency: string | null;
  startDate: string | null;
  endDate: string | null;
  notes: string | null;
  isActive: boolean;
}

export default function MedicinesPage() {
  const { profile, token } = useAuth();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', dosage: '', frequency: '', startDate: '', notes: '' });
  const [saving, setSaving] = useState(false);
  const [suggestions, setSuggestions] = useState<typeof medicinesDB>([]);
  const [selectedMed, setSelectedMed] = useState<(typeof medicinesDB)[number] | null>(null);

  const fetchMeds = useCallback(async () => {
    if (!profile || !token) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/medicines?profileId=${profile.id}`, {
        headers: { authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      setMedicines(json.data || []);
    } finally {
      setLoading(false);
    }
  }, [profile, token]);

  useEffect(() => {
    fetchMeds();
  }, [fetchMeds]);

  const handleNameChange = (val: string) => {
    setForm((f) => ({ ...f, name: val }));
    if (val.length >= 2) {
      const matches = medicinesDB
        .filter(
          (m) =>
            m.name.toLowerCase().includes(val.toLowerCase()) ||
            m.genericName.toLowerCase().includes(val.toLowerCase())
        )
        .slice(0, 5);
      setSuggestions(matches);
    } else {
      setSuggestions([]);
    }
    setSelectedMed(null);
  };

  const selectSuggestion = (m: (typeof medicinesDB)[number]) => {
    setForm((f) => ({ ...f, name: m.name }));
    setSuggestions([]);
    setSelectedMed(m);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !token) return;
    setSaving(true);
    try {
      const res = await fetch('/api/medicines', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({
          profileId: profile.id,
          name: form.name,
          dosage: form.dosage || null,
          frequency: form.frequency ? { label: form.frequency } : null,
          startDate: form.startDate || null,
          notes: form.notes || null,
        }),
      });
      if (res.ok) {
        setShowForm(false);
        setForm({ name: '', dosage: '', frequency: '', startDate: '', notes: '' });
        setSelectedMed(null);
        await fetchMeds();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (med: Medicine) => {
    if (!token) return;
    await fetch(`/api/medicines/${med.id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ isActive: !med.isActive }),
    });
    setMedicines((prev) =>
      prev.map((m) => (m.id === med.id ? { ...m, isActive: !m.isActive } : m))
    );
  };

  const deleteMed = async (id: string) => {
    if (!token || !confirm('Remove this medicine?')) return;
    await fetch(`/api/medicines/${id}`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${token}` },
    });
    setMedicines((prev) => prev.filter((m) => m.id !== id));
  };

  const formatFreq = (freq: string | null) => {
    if (!freq) return '';
    try {
      const parsed = JSON.parse(freq);
      return parsed.label || freq;
    } catch {
      return freq;
    }
  };

  const active = medicines.filter((m) => m.isActive);
  const inactive = medicines.filter((m) => !m.isActive);

  return (
    <div style={{ maxWidth: 820, margin: '0 auto', padding: '20px 24px 36px' }}>
      <div className="tc-glass px-6 py-5 mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="tc-page-title">Medicines</h1>
          <p className="tc-caption mt-1">Track medications and see which body systems they affect.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className={showForm ? 'tc-btn-secondary' : 'tc-btn-primary'}
        >
          {showForm ? (
            <>
              <X size={16} /> Cancel
            </>
          ) : (
            <>
              <Plus size={16} /> Add medicine
            </>
          )}
        </button>
      </div>

      {showForm && (
        <div className="tc-surface-readable mb-5">
          <h2 className="tc-section-title mb-4">Add medicine</h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="relative">
              <label className="tc-label" htmlFor="med-name">
                Medicine name
              </label>
              <input
                id="med-name"
                className="tc-input"
                placeholder="Paracetamol, Metformin…"
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
                required
              />
              {suggestions.length > 0 && (
                <div
                  className="absolute z-10 left-0 right-0 mt-1 overflow-hidden"
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 14,
                    boxShadow: 'var(--shadow-glass)',
                  }}
                >
                  {suggestions.map((s) => (
                    <button
                      key={s.name}
                      type="button"
                      onClick={() => selectSuggestion(s)}
                      className="w-full text-left px-4 py-2.5 text-sm flex justify-between cursor-pointer border-0 bg-transparent hover:bg-[#EEF2FB]"
                    >
                      <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                        {s.name}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {s.category}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {selectedMed && (
              <div
                className="rounded-2xl p-3.5 text-xs"
                style={{
                  background: 'var(--accent-subtle)',
                  border: '1px solid var(--accent-border)',
                  color: 'var(--text-primary)',
                }}
              >
                <p className="font-semibold m-0">
                  {selectedMed.name} — {selectedMed.category}
                </p>
                <p className="m-0 mt-1" style={{ color: 'var(--text-secondary)' }}>
                  Affects: {selectedMed.systems.join(', ')}. {selectedMed.warnings[0]}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="tc-label" htmlFor="med-dosage">
                  Dosage
                </label>
                <input
                  id="med-dosage"
                  className="tc-input"
                  placeholder="500mg"
                  value={form.dosage}
                  onChange={(e) => setForm((f) => ({ ...f, dosage: e.target.value }))}
                />
              </div>
              <div>
                <label className="tc-label" htmlFor="med-freq">
                  Frequency
                </label>
                <select
                  id="med-freq"
                  className="tc-input"
                  value={form.frequency}
                  onChange={(e) => setForm((f) => ({ ...f, frequency: e.target.value }))}
                >
                  <option value="">Select…</option>
                  <option>Once daily</option>
                  <option>Twice daily</option>
                  <option>Three times daily</option>
                  <option>With meals</option>
                  <option>At bedtime</option>
                  <option>As needed</option>
                </select>
              </div>
              <div>
                <label className="tc-label" htmlFor="med-start">
                  Start date
                </label>
                <input
                  id="med-start"
                  type="date"
                  className="tc-input"
                  value={form.startDate}
                  onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                />
              </div>
              <div>
                <label className="tc-label" htmlFor="med-notes">
                  Notes
                </label>
                <input
                  id="med-notes"
                  className="tc-input"
                  placeholder="Optional notes"
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                />
              </div>
            </div>

            <button type="submit" className="tc-btn-navy" disabled={saving}>
              {saving ? 'Adding…' : 'Save medicine'}
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="tc-surface-readable py-4 px-5 space-y-2">
              <Skeleton height={18} width="35%" />
              <Skeleton height={13} width="22%" />
              <div className="flex gap-2 pt-1">
                <Skeleton height={22} width={84} radius={9999} />
                <Skeleton height={22} width={72} radius={9999} />
              </div>
            </div>
          ))}
        </div>
      ) : medicines.length === 0 ? (
        <div className="tc-surface-readable text-center py-14">
          <Pill size={32} className="mx-auto mb-3" style={{ color: 'var(--accent)' }} />
          <p className="text-sm font-medium m-0" style={{ color: 'var(--text-primary)' }}>
            No medicines added yet
          </p>
        </div>
      ) : (
        <>
          {active.length > 0 && (
            <div className="mb-6">
              <h2
                className="text-sm font-semibold mb-3"
                style={{ color: 'var(--text-primary)' }}
              >
                Active ({active.length})
              </h2>
              <div className="space-y-3">
                {active.map((med) => {
                  const info = medicinesDB.find(
                    (m) => m.name.toLowerCase() === med.name.toLowerCase()
                  );
                  return (
                    <div key={med.id} className="tc-surface-readable py-4 px-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-base" style={{ color: 'var(--text-primary)' }}>
                              {med.name}
                            </span>
                            {med.dosage && (
                              <span
                                className="text-xs px-2.5 py-0.5 rounded-full"
                                style={{
                                  background: 'rgba(230, 234, 248, 0.72)',
                                  color: 'var(--text-secondary)',
                                }}
                              >
                                {med.dosage}
                              </span>
                            )}
                          </div>
                          {med.frequency && (
                            <p className="text-xs mt-1 mb-0" style={{ color: 'var(--text-secondary)' }}>
                              {formatFreq(med.frequency)}
                            </p>
                          )}
                          {info && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {info.systems.map((s) => (
                                <span
                                  key={s}
                                  className="text-xs font-medium px-2.5 py-0.5 rounded-full capitalize"
                                  style={{
                                    background: 'var(--accent-subtle)',
                                    color: 'var(--accent)',
                                  }}
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          )}
                          {info?.warnings[0] && (
                            <p
                              className="text-xs mt-2 mb-0 flex items-start gap-1.5"
                              style={{ color: 'var(--status-mild)' }}
                            >
                              <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                              <span>{info.warnings[0]}</span>
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleActive(med)}
                            className="tc-btn-secondary text-xs px-3 py-1.5"
                          >
                            Stop
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${med.name}`}
                            onClick={() => deleteMed(med.id)}
                            className="p-2 rounded-full border-0 bg-transparent cursor-pointer"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {inactive.length > 0 && (
            <div>
              <h2
                className="text-sm font-semibold mb-3"
                style={{ color: 'var(--text-secondary)' }}
              >
                Past ({inactive.length})
              </h2>
              <div className="space-y-2.5">
                {inactive.map((med) => (
                  <div key={med.id} className="tc-glass-subtle px-5 py-3.5 opacity-80">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span
                          className="text-sm font-medium line-through"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {med.name}
                        </span>
                        {med.dosage && (
                          <span className="text-xs ml-2" style={{ color: 'var(--text-disabled)' }}>
                            {med.dosage}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleActive(med)}
                          className="tc-btn-secondary text-xs px-3 py-1.5"
                        >
                          Restart
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${med.name}`}
                          onClick={() => deleteMed(med.id)}
                          className="p-1.5 rounded-full border-0 bg-transparent cursor-pointer"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <X size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
