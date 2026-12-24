'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/lib/useAuth';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { motion } from 'framer-motion';
import { Upload, FileText, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';
import Link from 'next/link';

interface LabValue {
  id?: string;
  testName: string;
  value: number | null;
  valueText: string | null;
  unit: string | null;
  reportDate: string | null;
  flag: string | null;
}

interface LabReport {
  id: string;
  fileName: string | null;
  reportDate: string | null;
  status: string;
  labValues: LabValue[];
  createdAt: string;
}

const flagStyle: Record<string, { color: string; bg: string }> = {
  normal: { color: 'var(--status-normal)', bg: 'var(--status-normal-bg)' },
  high: { color: 'var(--status-attention)', bg: 'var(--status-attention-bg)' },
  low: { color: 'var(--status-mild)', bg: 'var(--status-mild-bg)' },
  borderline: { color: 'var(--status-mild)', bg: 'var(--status-mild-bg)' },
};

export default function ReportsPage() {
  const { profile, token } = useAuth();
  const [reports, setReports] = useState<LabReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [pendingReport, setPendingReport] = useState<string | null>(null);
  const [extractedValues, setExtractedValues] = useState<LabValue[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState('');
  const [selectedTest, setSelectedTest] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchReports = useCallback(async () => {
    if (!profile || !token) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/lab-reports?profileId=${profile.id}`, {
        headers: { authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      setReports(json.data || []);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, [profile, token]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile || !token) return;
    setError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('profileId', profile.id);
      fd.append('file', file);
      const res = await fetch('/api/lab-reports', {
        method: 'POST',
        headers: { authorization: `Bearer ${token}` },
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      const reportId = json.data.id;
      setPendingReport(reportId);

      setExtracting(true);
      const extRes = await fetch(`/api/lab-reports/${reportId}/extract`, {
        method: 'POST',
        headers: { authorization: `Bearer ${token}` },
      });
      const extJson = await extRes.json();
      if (extRes.ok && extJson.data?.values) {
        setExtractedValues(extJson.data.values);
      } else {
        setError(extJson.error || 'Extraction failed');
        setExtractedValues([]);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      setExtracting(false);
    }
  };

  const handleSave = async () => {
    if (!pendingReport || !token) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/lab-reports/${pendingReport}/save`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ values: extractedValues }),
      });
      if (!res.ok) throw new Error('Save failed');
      // Identify an affected system to ripple on the Body Twin diagram
      const firstFlagged = extractedValues.find((v) => v.flag && v.flag !== 'normal');
      const name = (firstFlagged?.testName || '').toLowerCase();
      let rippleSys = 'circulatory';
      if (name.includes('vitamin d') || name.includes('glucose') || name.includes('hba1c') || name.includes('tsh')) rippleSys = 'endocrine';
      else if (name.includes('creatinine') || name.includes('gfr')) rippleSys = 'urinary';
      else if (name.includes('alt') || name.includes('ast') || name.includes('cholesterol')) rippleSys = 'digestive';
      else if (name.includes('wbc') || name.includes('platelet')) rippleSys = 'immune';
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('tc_ripple_system', rippleSys);
      }
      setPendingReport(null);
      setExtractedValues([]);
      setSavedNotice(true);
      await fetchReports();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const updateValue = (i: number, field: keyof LabValue, val: string | number | null) => {
    setExtractedValues((prev) => prev.map((v, idx) => (idx === i ? { ...v, [field]: val } : v)));
  };

  const trendData = (() => {
    if (!selectedTest) return [];
    return reports
      .flatMap((r) =>
        r.labValues
          .filter((lv) => lv.testName.toLowerCase().includes(selectedTest.toLowerCase()) && lv.value != null)
          .map((lv) => ({
            date: r.reportDate
              ? new Date(r.reportDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
              : 'Unknown',
            value: lv.value,
          }))
      )
      .reverse();
  })();

  const availableTests = [
    ...new Set(reports.flatMap((r) => r.labValues.map((lv) => lv.testName)).filter(Boolean)),
  ].sort();

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '20px 24px 32px' }}>
      <div className="tc-glass px-6 py-5 mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="tc-page-title">Lab reports</h1>
          <p className="tc-caption mt-1">Upload a PDF or photo; TwinCare extracts values and tracks trends.</p>
        </div>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="tc-btn-primary"
          disabled={uploading}
        >
          <Upload size={16} strokeWidth={1.8} />
          {uploading ? 'Uploading…' : 'Upload report'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.webp"
          className="hidden"
          onChange={handleUpload}
        />
      </div>

      {error && (
        <div
          className="mb-4 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm"
          style={{
            background: 'var(--status-attention-bg)',
            border: '1px solid rgba(220, 38, 38, 0.25)',
            color: 'var(--status-attention)',
          }}
        >
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {savedNotice && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm"
          style={{
            background: 'var(--status-normal-bg)',
            border: '1px solid rgba(22, 163, 74, 0.25)',
            color: 'var(--status-normal)',
          }}
        >
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle2 size={16} /> Report saved and your health twin has been updated.
          </span>
          <Link href="/dashboard" className="font-semibold underline" style={{ color: 'var(--status-normal)' }}>
            View updated body twin
          </Link>
        </motion.div>
      )}

      {extracting && (
        <div className="tc-surface-readable mb-5 text-center py-10">
          <Loader2 size={28} className="mx-auto mb-3 tc-spin" style={{ color: 'var(--accent)' }} />
          <p className="text-sm font-medium m-0" style={{ color: 'var(--text-primary)' }}>
            Extracting lab values from your report…
          </p>
          <div
            className="max-w-xs mx-auto mt-4 h-1.5 rounded-full overflow-hidden"
            style={{ background: 'rgba(20, 24, 43, 0.08)' }}
          >
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: [0.08, 0.55, 0.88] }}
              transition={{ duration: 8, ease: 'easeOut' }}
              style={{
                height: '100%',
                background: 'var(--accent)',
                transformOrigin: 'left center',
                borderRadius: 9999,
              }}
            />
          </div>
          <p className="text-xs mt-2 m-0" style={{ color: 'var(--text-secondary)' }}>
            This usually takes 10 to 15 seconds.
          </p>
        </div>
      )}

      {pendingReport && extractedValues.length > 0 && !extracting && (
        <div className="tc-surface-readable mb-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="tc-section-title">Review extracted values</h2>
            <span className="tc-caption">Correct any mistakes before saving</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr
                  className="text-left text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-subtle)' }}
                >
                  <th className="pb-2.5 pr-4">Test</th>
                  <th className="pb-2.5 pr-4">Value</th>
                  <th className="pb-2.5 pr-4">Unit</th>
                  <th className="pb-2.5 pr-4">Status</th>
                  <th className="pb-2.5">Date</th>
                </tr>
              </thead>
              <tbody>
                {extractedValues.map((v, i) => {
                  const st = flagStyle[v.flag || 'normal'] || flagStyle.normal;
                  return (
                    <motion.tr
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: i * 0.045 }}
                      style={{ borderBottom: '1px solid var(--border-subtle)' }}
                    >
                      <td className="py-2.5 pr-4">
                        <input
                          className="tc-input py-1.5"
                          value={v.testName}
                          onChange={(e) => updateValue(i, 'testName', e.target.value)}
                        />
                      </td>
                      <td className="py-2.5 pr-4">
                        <input
                          className="tc-input py-1.5 w-24"
                          value={v.valueText || ''}
                          onChange={(e) => updateValue(i, 'valueText', e.target.value)}
                        />
                      </td>
                      <td className="py-2.5 pr-4">
                        <input
                          className="tc-input py-1.5 w-24"
                          value={v.unit || ''}
                          onChange={(e) => updateValue(i, 'unit', e.target.value)}
                        />
                      </td>
                      <td className="py-2.5 pr-4">
                        <span
                          className="text-xs font-medium px-2.5 py-1 rounded-full capitalize"
                          style={{ background: st.bg, color: st.color }}
                        >
                          {v.flag || 'normal'}
                        </span>
                      </td>
                      <td className="py-2.5">
                        <input
                          type="date"
                          className="tc-input py-1.5 w-40"
                          value={v.reportDate ? new Date(v.reportDate).toISOString().split('T')[0] : ''}
                          onChange={(e) =>
                            updateValue(
                              i,
                              'reportDate',
                              e.target.value ? new Date(e.target.value).toISOString() : null
                            )
                          }
                        />
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-3 mt-5">
            <button type="button" onClick={handleSave} className="tc-btn-navy" disabled={saving}>
              {saving ? 'Saving…' : 'Save and update twin'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPendingReport(null);
                setExtractedValues([]);
              }}
              className="tc-btn-secondary"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {/* Trend Chart (solid readable white card) */}
      {availableTests.length > 0 && (
        <div className="tc-surface-readable mb-5">
          <h2 className="tc-section-title mb-3">Lab value trends</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {availableTests.map((t) => {
              const active = selectedTest === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedTest(active ? null : t)}
                  className="text-xs font-medium px-3.5 py-1.5 rounded-full cursor-pointer transition-colors"
                  style={{
                    background: active ? 'var(--accent)' : 'rgba(230, 234, 248, 0.65)',
                    color: active ? '#FFFFFF' : 'var(--text-primary)',
                    border: active ? '1px solid var(--accent)' : '1px solid var(--border-subtle)',
                  }}
                >
                  {t}
                </button>
              );
            })}
          </div>
          {selectedTest && trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,24,43,0.08)" />
                <XAxis dataKey="date" stroke="#4A5170" tick={{ fontSize: 12 }} />
                <YAxis stroke="#4A5170" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid rgba(20,24,43,0.12)',
                    borderRadius: 12,
                    color: '#14182B',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#2F5BEA"
                  strokeWidth={2.5}
                  dot={{ fill: '#2F5BEA', r: 4 }}
                  name={selectedTest}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : selectedTest ? (
            <p className="text-sm text-center py-6 m-0" style={{ color: 'var(--text-secondary)' }}>
              Not enough data points for a trend chart yet.
            </p>
          ) : (
            <p className="text-sm m-0" style={{ color: 'var(--text-secondary)' }}>
              Choose a test above to view its trend across your saved reports.
            </p>
          )}
        </div>
      )}

      {/* Reports list */}
      {loading ? (
        <div className="space-y-4">
          <div className="tc-surface-readable space-y-3">
            <Skeleton height={20} width="40%" />
            <Skeleton height={14} width="24%" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              <Skeleton height={54} radius={16} />
              <Skeleton height={54} radius={16} />
              <Skeleton height={54} radius={16} />
              <Skeleton height={54} radius={16} />
            </div>
          </div>
          <div className="tc-surface-readable space-y-3">
            <Skeleton height={20} width="35%" />
            <Skeleton height={14} width="22%" />
          </div>
        </div>
      ) : reports.length === 0 ? (
        <div className="tc-surface-readable text-center py-14">
          <FileText size={32} className="mx-auto mb-3" style={{ color: 'var(--accent)' }} />
          <p className="text-sm font-medium m-0" style={{ color: 'var(--text-primary)' }}>
            No lab reports yet
          </p>
          <p className="text-xs mt-1 m-0" style={{ color: 'var(--text-secondary)' }}>
            Upload a PDF or photo of your blood work to populate your twin.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="tc-surface-readable">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <p className="font-semibold text-base m-0" style={{ color: 'var(--text-primary)' }}>
                    {report.fileName || 'Lab report'}
                  </p>
                  <p className="text-xs mt-0.5 m-0" style={{ color: 'var(--text-secondary)' }}>
                    {report.reportDate
                      ? new Date(report.reportDate).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })
                      : `Uploaded ${new Date(report.createdAt).toLocaleDateString('en-IN')}`}
                  </p>
                </div>
                <span
                  className="text-xs font-medium px-3 py-1 rounded-full capitalize"
                  style={
                    report.status === 'saved'
                      ? { background: 'var(--status-normal-bg)', color: 'var(--status-normal)' }
                      : { background: 'var(--status-mild-bg)', color: 'var(--status-mild)' }
                  }
                >
                  {report.status}
                </span>
              </div>

              {report.labValues.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {report.labValues.map((lv) => {
                    const st = flagStyle[lv.flag || 'normal'] || flagStyle.normal;
                    return (
                      <div
                        key={lv.id}
                        className="rounded-2xl px-3.5 py-2.5"
                        style={{
                          background: 'rgba(230, 234, 248, 0.45)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <p className="text-xs truncate m-0" style={{ color: 'var(--text-secondary)' }}>
                          {lv.testName}
                        </p>
                        <p
                          className="font-semibold text-sm m-0 mt-0.5"
                          style={{
                            color: lv.flag && lv.flag !== 'normal' ? st.color : 'var(--text-primary)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {lv.valueText || lv.value}
                          {lv.unit && (
                            <span
                              className="text-xs font-normal ml-1"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {lv.unit}
                            </span>
                          )}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
