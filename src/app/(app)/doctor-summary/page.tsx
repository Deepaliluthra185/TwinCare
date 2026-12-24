'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/useAuth';
import { Printer, AlertTriangle, Stethoscope } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';

interface TwinStatus {
  circulatory: string;
  respiratory: string;
  digestive: string;
  nervous: string;
  endocrine: string;
  immune: string;
  urinary: string;
  musculoskeletal: string;
  skin: string;
  reasons: Record<string, string[]>;
}

interface LabReport {
  fileName: string | null;
  reportDate: string | null;
  labValues: {
    testName: string;
    valueText: string | null;
    value: number | null;
    unit: string | null;
    flag: string | null;
  }[];
}
interface Medicine {
  name: string;
  dosage: string | null;
  frequency: string | null;
  isActive: boolean;
}

export default function DoctorSummaryPage() {
  const { profile, token } = useAuth();
  const [twinStatus, setTwinStatus] = useState<TwinStatus | null>(null);
  const [reports, setReports] = useState<LabReport[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!profile || !token) return;
    setLoading(true);
    try {
      const [twinRes, reportsRes, medsRes] = await Promise.all([
        fetch(`/api/twin/${profile.id}`, { headers: { authorization: `Bearer ${token}` } }),
        fetch(`/api/lab-reports?profileId=${profile.id}`, {
          headers: { authorization: `Bearer ${token}` },
        }),
        fetch(`/api/medicines?profileId=${profile.id}`, {
          headers: { authorization: `Bearer ${token}` },
        }),
      ]);
      const [twinJson, reportsJson, medsJson] = await Promise.all([
        twinRes.json(),
        reportsRes.json(),
        medsRes.json(),
      ]);
      if (twinJson.data) setTwinStatus(twinJson.data);
      if (reportsJson.data) setReports(reportsJson.data.slice(0, 3));
      if (medsJson.data) setMedicines(medsJson.data.filter((m: Medicine) => m.isActive));
    } finally {
      setLoading(false);
    }
  }, [profile, token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const knownConditions = profile
    ? (() => {
        try {
          return JSON.parse((profile as unknown as Record<string, string>).knownConditions || '[]');
        } catch {
          return [];
        }
      })()
    : [];
  const allergies = profile
    ? (() => {
        try {
          return JSON.parse((profile as unknown as Record<string, string>).allergies || '[]');
        } catch {
          return [];
        }
      })()
    : [];

  const flaggedSystems = twinStatus
    ? Object.entries(twinStatus)
        .filter(([k, v]) => typeof v === 'string' && (v === 'mild' || v === 'attention') && k !== 'reasons')
        .map(([k, v]) => ({ system: k, status: v as string }))
    : [];

  const recentAbnormalLabs = reports
    .flatMap((r) => r.labValues.filter((lv) => lv.flag && lv.flag !== 'normal'))
    .slice(0, 10);

  const formatFreq = (freq: string | null) => {
    if (!freq) return '—';
    try {
      const parsed = JSON.parse(freq);
      return parsed.label || freq;
    } catch {
      return freq;
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: 880, margin: '0 auto', padding: '20px 24px 36px' }} className="space-y-4">
        <div className="tc-glass px-6 py-5 space-y-2">
          <Skeleton height={26} width="36%" />
          <Skeleton height={14} width="54%" />
        </div>
        <div className="tc-surface-readable p-8 space-y-5">
          <Skeleton height={30} width="45%" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton height={64} />
            <Skeleton height={64} />
          </div>
          <Skeleton height={120} />
          <Skeleton height={96} />
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 880, margin: '0 auto', padding: '20px 24px 36px' }}>
      <div className="tc-glass px-6 py-5 mb-5 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="tc-page-title">Doctor summary</h1>
          <p className="tc-caption mt-1">
            A one-page printable health summary ready for your appointment.
          </p>
        </div>
        <button type="button" onClick={() => window.print()} className="tc-btn-navy">
          <Printer size={16} strokeWidth={1.7} />
          Print or save PDF
        </button>
      </div>

      {/* Printable solid white sheet */}
      <div
        id="summary"
        className="rounded-3xl p-7 sm:p-9 print:p-0 print:rounded-none print:shadow-none"
        style={{
          background: '#FFFFFF',
          color: '#14182B',
          border: '1px solid rgba(255, 255, 255, 0.96)',
          boxShadow: 'var(--shadow-glass)',
        }}
      >
        <div
          className="pb-5 mb-6 flex flex-wrap items-start justify-between gap-4"
          style={{ borderBottom: '2px solid #2F5BEA' }}
        >
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Stethoscope size={20} style={{ color: '#2F5BEA' }} />
              <h2 className="text-2xl font-semibold m-0" style={{ color: '#14182B' }}>
                TwinCare health summary
              </h2>
            </div>
            <p className="text-sm m-0" style={{ color: '#4A5170' }}>
              Generated{' '}
              {new Date().toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="font-semibold text-base m-0" style={{ color: '#14182B' }}>
              {profile?.name}
            </p>
            <p className="text-sm m-0" style={{ color: '#4A5170' }}>
              {profile?.age ? `Age ${profile.age}` : ''}
              {profile?.sex ? `, ${profile.sex}` : ''}
            </p>
            {(profile as unknown as Record<string, string>)?.bloodGroup && (
              <p className="text-sm m-0" style={{ color: '#4A5170' }}>
                Blood group: {(profile as unknown as Record<string, string>).bloodGroup}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="text-sm font-semibold mb-2" style={{ color: '#14182B' }}>
              Known conditions
            </h3>
            {knownConditions.length ? (
              <ul className="space-y-1 pl-4 m-0 text-sm" style={{ color: '#4A5170' }}>
                {knownConditions.map((c: string, i: number) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm m-0" style={{ color: '#6B7394' }}>
                None reported
              </p>
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-2" style={{ color: '#14182B' }}>
              Allergies
            </h3>
            {allergies.length ? (
              <ul className="space-y-1.5 list-none p-0 m-0">
                {allergies.map((a: string, i: number) => (
                  <li
                    key={i}
                    className="text-sm font-medium flex items-center gap-1.5"
                    style={{ color: 'var(--status-attention)' }}
                  >
                    <AlertTriangle size={14} /> {a}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm m-0" style={{ color: '#6B7394' }}>
                None reported
              </p>
            )}
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-semibold mb-2.5" style={{ color: '#14182B' }}>
            Current medications
          </h3>
          {medicines.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr style={{ background: '#EEF1FA', color: '#14182B' }}>
                    <th className="text-left p-2.5 font-semibold rounded-l-lg">Medication</th>
                    <th className="text-left p-2.5 font-semibold">Dosage</th>
                    <th className="text-left p-2.5 font-semibold rounded-r-lg">Frequency</th>
                  </tr>
                </thead>
                <tbody>
                  {medicines.map((m, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #E6EAF8' }}>
                      <td className="p-2.5" style={{ color: '#14182B' }}>
                        {m.name}
                      </td>
                      <td className="p-2.5" style={{ color: '#4A5170' }}>
                        {m.dosage || '—'}
                      </td>
                      <td className="p-2.5" style={{ color: '#4A5170' }}>
                        {formatFreq(m.frequency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm m-0" style={{ color: '#6B7394' }}>
              No medications listed
            </p>
          )}
        </div>

        {flaggedSystems.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-2.5" style={{ color: '#14182B' }}>
              Flagged body systems
            </h3>
            <div className="space-y-2.5">
              {flaggedSystems.map(({ system, status }) => (
                <div
                  key={system}
                  className="rounded-2xl p-3.5 text-sm"
                  style={{
                    background:
                      status === 'attention' ? 'rgba(220, 38, 38, 0.06)' : 'rgba(217, 119, 6, 0.07)',
                    border:
                      status === 'attention'
                        ? '1px solid rgba(220, 38, 38, 0.20)'
                        : '1px solid rgba(217, 119, 6, 0.22)',
                  }}
                >
                  <div className="flex items-center gap-2 font-semibold capitalize">
                    <span className={`tc-status-dot ${status}`} />
                    <span style={{ color: '#14182B' }}>{system}</span>
                    <span
                      className="text-xs font-medium ml-1"
                      style={{
                        color:
                          status === 'attention' ? 'var(--status-attention)' : 'var(--status-mild)',
                      }}
                    >
                      {status === 'attention' ? 'Needs attention' : 'Mild concern'}
                    </span>
                  </div>
                  {twinStatus?.reasons?.[system]?.map((r, i) => (
                    <p key={i} className="text-xs mt-1 mb-0 ml-4" style={{ color: '#4A5170' }}>
                      {r}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {recentAbnormalLabs.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-2.5" style={{ color: '#14182B' }}>
              Recent flagged lab values
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr style={{ background: '#EEF1FA', color: '#14182B' }}>
                    <th className="text-left p-2.5 font-semibold rounded-l-lg">Test</th>
                    <th className="text-left p-2.5 font-semibold">Result</th>
                    <th className="text-left p-2.5 font-semibold rounded-r-lg">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAbnormalLabs.map((lv, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #E6EAF8' }}>
                      <td className="p-2.5" style={{ color: '#14182B' }}>
                        {lv.testName}
                      </td>
                      <td className="p-2.5" style={{ color: '#4A5170' }}>
                        {lv.valueText || lv.value} {lv.unit || ''}
                      </td>
                      <td className="p-2.5 font-medium capitalize">
                        <span
                          style={{
                            color:
                              lv.flag === 'high' ? 'var(--status-attention)' : 'var(--status-mild)',
                          }}
                        >
                          {lv.flag || '—'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div
          className="pt-4 mt-6 text-xs"
          style={{ borderTop: '1px solid #E6EAF8', color: '#6B7394' }}
        >
          <p className="m-0">
            This summary was generated by TwinCare, a personal health information application. It is not a clinical record and should not replace professional medical advice.
          </p>
        </div>
      </div>
    </div>
  );
}
