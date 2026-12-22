'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/useAuth';
import BodyDiagram from '@/components/body/BodyDiagram';
import { SystemName, SystemStatus, SystemStatusMap, SystemReasons } from '@/types';
import Link from 'next/link';
import { RefreshCw, MessageSquare, ChevronRight, TrendingUp, TrendingDown, ClipboardCheck, FileText, Pill } from 'lucide-react';
import { SparklineChart } from '@/components/charts/SparklineChart';

/* ── Clinical System Configuration ─────────────────────────────────────────── */

interface ClinicalMetric {
  name: string;
  value: number;
  valueText: string;
  unit: string;
  min: number;
  max: number;
  scaleMin: number;
  scaleMax: number;
}

interface SourceLink {
  title: string;
  url: string;
}

interface SystemConfig {
  label: string;
  shortValue: string;
  keyMetricName: string;
  metrics: ClinicalMetric[];
  sparkline: number[];
  sparklineMin?: number;
  sparklineMax?: number;
  sparklineLabel?: string;
  whatChanged: string;
  explanation: string;
  recs: string[];
  sources: SourceLink[];
}

const SYSTEM_CONFIG: Record<SystemName, SystemConfig> = {
  circulatory: {
    label: 'Heart & blood',
    shortValue: 'Hb 10.8 g/dL',
    keyMetricName: 'Hemoglobin',
    metrics: [
      { name: 'Hemoglobin', value: 10.8, valueText: '10.8', unit: 'g/dL', min: 12.0, max: 15.5, scaleMin: 8.0, scaleMax: 18.0 },
      { name: 'Resting heart rate', value: 74, valueText: '74', unit: 'bpm', min: 60, max: 100, scaleMin: 40, scaleMax: 120 },
      { name: 'Systolic blood pressure', value: 118, valueText: '118', unit: 'mmHg', min: 90, max: 120, scaleMin: 80, scaleMax: 160 },
    ],
    sparkline: [75, 74, 76, 73, 75, 76, 74, 75, 73, 76, 74, 75, 74, 74],
    sparklineMin: 60,
    sparklineMax: 100,
    sparklineLabel: 'Resting heart rate (30-day bpm)',
    whatChanged: 'Hemoglobin is 10.8 g/dL, which is below the normal clinical reference range of 12.0–15.5 g/dL. Your ferritin also indicates mild iron depletion.',
    explanation: 'Mild iron-deficiency anemia reduces the oxygen-carrying capacity of red blood cells, which directly accounts for your reported fatigue and lower energy levels.',
    recs: [
      'Continue prescribed Ferrous Sulfate 100mg daily; take with vitamin C or citrus juice to enhance absorption.',
      'Incorporate iron-rich foods such as spinach, lentils, chickpeas, and fortified whole grains.',
      'Schedule a follow-up complete blood count (CBC) in 8–12 weeks to verify hemoglobin recovery.',
    ],
    sources: [
      { title: 'ACC/AHA Guidelines', url: 'https://www.acc.org' },
      { title: 'WHO Cardiovascular Fact Sheet', url: 'https://www.who.int' },
      { title: 'NIH Anemia Clinical Summary', url: 'https://www.nhlbi.nih.gov' },
    ],
  },
  endocrine: {
    label: 'Endocrine',
    shortValue: 'Vit D 16 ng/mL',
    keyMetricName: 'Vitamin D',
    metrics: [
      { name: '25-OH Vitamin D', value: 16, valueText: '16', unit: 'ng/mL', min: 30, max: 100, scaleMin: 0, scaleMax: 80 },
      { name: 'Fasting blood glucose', value: 88, valueText: '88', unit: 'mg/dL', min: 70, max: 99, scaleMin: 50, scaleMax: 150 },
      { name: 'TSH (Thyroid)', value: 1.8, valueText: '1.8', unit: 'mIU/L', min: 0.4, max: 4.0, scaleMin: 0.1, scaleMax: 6.0 },
    ],
    sparkline: [86, 88, 87, 89, 88, 86, 87, 88, 90, 87, 88, 89, 88, 88],
    sparklineMin: 70,
    sparklineMax: 99,
    sparklineLabel: 'Fasting glucose (30-day mg/dL)',
    whatChanged: '25-hydroxy vitamin D is low at 16 ng/mL (optimal reference baseline: 30–100 ng/mL). Both thyroid (TSH 1.8) and glycemic parameters remain normal.',
    explanation: 'Vitamin D operates as a key secosteroid hormone in the endocrine system, coordinating calcium homeostasis, parathyroid signaling, and immune modulation.',
    recs: [
      'Take Vitamin D3 1000 IU daily alongside a meal containing healthy fats for optimal bioavailability.',
      'Aim for 15–20 minutes of mid-morning sun exposure on forearms and face 3 times weekly.',
      'Recheck 25-OH Vitamin D at your next routine endocrine lab follow-up.',
    ],
    sources: [
      { title: 'Endocrine Society Guidelines', url: 'https://www.endocrine.org' },
      { title: 'ADA Standards of Care', url: 'https://diabetes.org' },
      { title: 'BTA Thyroid Guidance', url: 'https://www.british-thyroid-association.org' },
    ],
  },
  nervous: {
    label: 'Brain & nervous',
    shortValue: 'Sleep 5.8h',
    keyMetricName: 'Sleep duration',
    metrics: [
      { name: 'Average sleep', value: 5.8, valueText: '5.8', unit: 'hrs/night', min: 7.0, max: 9.0, scaleMin: 4.0, scaleMax: 10.0 },
      { name: 'Subjective energy', value: 2.4, valueText: '2.4', unit: '/ 5', min: 3.5, max: 5.0, scaleMin: 1.0, scaleMax: 5.0 },
      { name: 'Resting cognition', value: 3.2, valueText: '3.2', unit: '/ 5', min: 3.0, max: 5.0, scaleMin: 1.0, scaleMax: 5.0 },
    ],
    sparkline: [7.2, 7.0, 6.8, 6.5, 6.4, 6.1, 6.0, 5.9, 5.7, 5.6, 5.8, 5.5, 5.6, 5.4],
    sparklineMin: 7.0,
    sparklineMax: 9.0,
    sparklineLabel: 'Sleep duration (30-day trend in hours)',
    whatChanged: 'Sleep duration has trended downward to an average of 5.8 hours over recent check-ins (recommended baseline: 7.0–9.0 hours).',
    explanation: 'Sustained sleep restriction impacts central nervous system recovery, cognitive vigilance, and neural repair mechanisms, exacerbating daytime fatigue.',
    recs: [
      'Establish a fixed 10:30 PM wind-down routine and avoid screen exposure 45 minutes prior to sleep.',
      'Target at least 7.5 hours of continuous bedtime to restore slow-wave restorative sleep.',
      'Restrict caffeine intake to before 2:00 PM to protect evening adenosine build-up.',
    ],
    sources: [
      { title: 'Sleep Foundation Guidelines', url: 'https://www.sleepfoundation.org' },
      { title: 'AAN Neurology Clinical Recommendations', url: 'https://www.aan.com' },
    ],
  },
  respiratory: {
    label: 'Respiratory',
    shortValue: '16 br/min',
    keyMetricName: 'Breathing rate',
    metrics: [
      { name: 'Breathing rate', value: 16, valueText: '16', unit: 'breaths/min', min: 12, max: 20, scaleMin: 8, scaleMax: 28 },
      { name: 'SpO2 (Oxygen saturation)', value: 98, valueText: '98', unit: '%', min: 95, max: 100, scaleMin: 90, scaleMax: 100 },
    ],
    sparkline: [16, 15, 16, 17, 16, 16, 15, 16, 16, 17, 16, 15, 16, 16],
    sparklineMin: 12,
    sparklineMax: 20,
    sparklineLabel: 'Breathing rate (30-day breaths/min)',
    whatChanged: 'All respiratory indices are stable and within standard clinical baselines.',
    explanation: 'Pulmonary ventilation, gas exchange, and resting airway resistance are functioning normally with excellent blood oxygenation.',
    recs: [
      'Maintain 30 minutes of daily aerobic walking to preserve vital lung capacity.',
      'Practice 5 minutes of diaphragmatic breathing daily to support pulmonary elasticity.',
    ],
    sources: [
      { title: 'BTS Pulmonary Guidelines', url: 'https://www.brit-thoracic.org.uk' },
      { title: 'MedlinePlus Lung Health', url: 'https://medlineplus.gov' },
    ],
  },
  digestive: {
    label: 'Digestive',
    shortValue: 'ALT 22 U/L',
    keyMetricName: 'ALT liver enzyme',
    metrics: [
      { name: 'Liver enzymes (ALT)', value: 22, valueText: '22', unit: 'U/L', min: 7, max: 35, scaleMin: 0, scaleMax: 60 },
      { name: 'Total cholesterol', value: 165, valueText: '165', unit: 'mg/dL', min: 120, max: 200, scaleMin: 100, scaleMax: 250 },
    ],
    sparkline: [22, 23, 21, 22, 24, 22, 21, 23, 22, 22, 21, 23, 22, 22],
    sparklineMin: 7,
    sparklineMax: 35,
    sparklineLabel: 'ALT liver enzyme (30-day U/L)',
    whatChanged: 'Hepatic metabolic markers and lipid balance are completely normal.',
    explanation: 'Transaminase levels indicate absence of hepatocellular stress, and dietary lipid assimilation is healthy.',
    recs: [
      'Continue consuming high-fiber wholegrains and legumes to nourish microbiome diversity.',
      'Maintain adequate hydration (2.0L/day) to support hepatic and biliary clearance.',
    ],
    sources: [
      { title: 'ACG Clinical Guidelines', url: 'https://gi.org' },
      { title: 'NHS Digestive Health', url: 'https://www.nhs.uk' },
    ],
  },
  immune: {
    label: 'Immune system',
    shortValue: 'WBC 6.8k',
    keyMetricName: 'WBC count',
    metrics: [
      { name: 'WBC (Total leukocyte)', value: 6.8, valueText: '6.8', unit: 'x10³/µL', min: 4.5, max: 11.0, scaleMin: 2.0, scaleMax: 15.0 },
      { name: 'Platelets', value: 220, valueText: '220', unit: 'x10³/µL', min: 150, max: 400, scaleMin: 100, scaleMax: 500 },
    ],
    sparkline: [7.2, 7.0, 6.9, 7.1, 6.8, 6.9, 6.8, 6.7, 6.8, 6.9, 6.8, 6.8, 6.8, 6.8],
    sparklineMin: 4.5,
    sparklineMax: 11.0,
    sparklineLabel: 'WBC count (30-day x10³/µL)',
    whatChanged: 'White blood cell and platelet counts are within normal physiological bounds.',
    explanation: 'Leukocyte differential shows adequate immune surveillance capacity without evidence of systemic infection or acute inflammation.',
    recs: [
      'Adequate sleep remains the most powerful evidence-based contributor to cellular immune defenses.',
      'Regular moderate aerobic activity supports lymphatic circulation and immune cell migration.',
    ],
    sources: [
      { title: 'NIH Immune Health Overview', url: 'https://www.nih.gov' },
      { title: 'WHO Immunisation Guidance', url: 'https://www.who.int' },
    ],
  },
  urinary: {
    label: 'Kidneys & urinary',
    shortValue: 'Cr 0.8 mg/dL',
    keyMetricName: 'Serum creatinine',
    metrics: [
      { name: 'Serum creatinine', value: 0.8, valueText: '0.8', unit: 'mg/dL', min: 0.5, max: 1.1, scaleMin: 0.2, scaleMax: 1.8 },
      { name: 'Estimated GFR', value: 95, valueText: '>90', unit: 'mL/min', min: 90, max: 120, scaleMin: 60, scaleMax: 130 },
    ],
    sparkline: [0.8, 0.82, 0.79, 0.8, 0.81, 0.8, 0.79, 0.8, 0.81, 0.8, 0.79, 0.8, 0.8, 0.8],
    sparklineMin: 0.5,
    sparklineMax: 1.1,
    sparklineLabel: 'Creatinine (30-day mg/dL)',
    whatChanged: 'Renal filtration markers and fluid homeostasis are optimal.',
    explanation: 'Serum creatinine and estimated glomerular filtration rate confirm intact renal clearance and healthy tubular function.',
    recs: [
      'Maintain consistent water intake of 2 to 2.5 liters daily to facilitate tubular clearance.',
      'Avoid high-sodium processed foods to sustain normal glomerular arteriolar pressure.',
    ],
    sources: [
      { title: 'KDIGO Clinical Guidelines', url: 'https://kdigo.org' },
      { title: 'NKF Kidney Health', url: 'https://www.kidney.org' },
    ],
  },
  musculoskeletal: {
    label: 'Muscles & bones',
    shortValue: 'Normal',
    keyMetricName: 'Daily activity & tone',
    metrics: [
      { name: 'Daily steps average', value: 6200, valueText: '6,200', unit: 'steps', min: 5000, max: 10000, scaleMin: 2000, scaleMax: 14000 },
      { name: 'Joint mobility index', value: 92, valueText: '92', unit: '/ 100', min: 80, max: 100, scaleMin: 50, scaleMax: 100 },
    ],
    sparkline: [5800, 6100, 6400, 5900, 6300, 6200, 6500, 6100, 6300, 6200, 6400, 6200, 6300, 6200],
    sparklineMin: 5000,
    sparklineMax: 10000,
    sparklineLabel: 'Daily steps (30-day average)',
    whatChanged: 'Structural alignment and physical mobility metrics remain within healthy parameters.',
    explanation: 'Weight-bearing activity and skeletal integrity are supportive; supplementing Vitamin D will further support long-term bone density.',
    recs: [
      'Incorporate resistance training 2 to 3 times weekly to maintain bone mineral accrual.',
      'Perform 10 minutes of daily hip and spinal stretching to reduce joint stiffness.',
    ],
    sources: [
      { title: 'ACSM Exercise Guidelines', url: 'https://www.acsm.org' },
      { title: 'NOF Bone Health', url: 'https://www.bonehealthandosteoporosis.org' },
    ],
  },
  skin: {
    label: 'Skin',
    shortValue: 'Normal',
    keyMetricName: 'Barrier integrity',
    metrics: [
      { name: 'Hydration index', value: 82, valueText: '82', unit: '/ 100', min: 70, max: 100, scaleMin: 40, scaleMax: 100 },
      { name: 'Barrier integrity', value: 94, valueText: '94', unit: '/ 100', min: 80, max: 100, scaleMin: 50, scaleMax: 100 },
    ],
    sparkline: [80, 82, 81, 83, 82, 84, 82, 83, 81, 82, 84, 83, 82, 82],
    sparklineMin: 70,
    sparklineMax: 100,
    sparklineLabel: 'Dermal hydration index (30-day)',
    whatChanged: 'Cutaneous barrier integrity and tissue turgor are normal.',
    explanation: 'Stratum corneum hydration and dermal recovery are consistent with healthy epidermal renewal.',
    recs: [
      'Apply broad-spectrum SPF 30+ daily to shield dermal elastin from UV photodamage.',
      'Sustain internal water consumption to support skin barrier resilience.',
    ],
    sources: [
      { title: 'AAD Skin Care Guidelines', url: 'https://www.aad.org' },
      { title: 'British Skin Foundation', url: 'https://www.britishskinfoundation.org.uk' },
    ],
  },
};

const STATUS_COLOR: Record<SystemStatus, string> = {
  normal:    'var(--status-normal)',
  mild:      'var(--status-mild)',
  attention: 'var(--status-attention)',
};

const STATUS_LABEL: Record<SystemStatus, string> = {
  normal:    'Normal',
  mild:      'Mild concern',
  attention: 'Needs attention',
};

/* ── Reference Range Bar Component ─────────────────────────────────────────── */

function ReferenceRangeBar({
  metric,
  status,
}: {
  metric: ClinicalMetric;
  status: SystemStatus;
}) {
  const range = metric.scaleMax - metric.scaleMin || 1;
  const leftPct = Math.max(0, Math.min(100, ((metric.min - metric.scaleMin) / range) * 100));
  const widthPct = Math.max(8, Math.min(100 - leftPct, ((metric.max - metric.min) / range) * 100));
  const valPct = Math.max(2, Math.min(98, ((metric.value - metric.scaleMin) / range) * 100));
  const isOutOfRange = metric.value < metric.min || metric.value > metric.max;
  const markerColor = isOutOfRange ? (status === 'attention' ? 'var(--status-attention)' : 'var(--status-mild)') : 'var(--status-normal)';

  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
        <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>{metric.name}</span>
        <span style={{ fontSize: '13px', fontWeight: 600, color: isOutOfRange ? markerColor : 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
          {metric.valueText} <span style={{ fontSize: '12px', fontWeight: 400, color: 'var(--text-secondary)' }}>{metric.unit}</span>
        </span>
      </div>

      {/* Thin Horizontal Clinical Reference Track Bar */}
      <div style={{ position: 'relative', height: 6, background: 'var(--raised)', borderRadius: 3, width: '100%', overflow: 'hidden' }}>
        {/* Shaded Normal Range Band */}
        <div
          style={{
            position: 'absolute',
            left: `${leftPct}%`,
            width: `${widthPct}%`,
            top: 0,
            bottom: 0,
            background: 'rgba(63, 182, 139, 0.22)',
            borderRadius: 2,
          }}
        />
        {/* User Value Marker Pip */}
        <div
          style={{
            position: 'absolute',
            left: `calc(${valPct}% - 3px)`,
            top: 0,
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: markerColor,
            boxShadow: `0 0 4px ${markerColor}`,
          }}
        />
      </div>

      {/* Subtext with reference boundaries */}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)', marginTop: 3 }}>
        <span>Normal: {metric.min} – {metric.max} {metric.unit}</span>
        <span style={{ color: isOutOfRange ? markerColor : 'var(--status-normal)', fontWeight: 500 }}>
          {isOutOfRange ? (metric.value < metric.min ? 'Below target' : 'Elevated') : 'Within normal range'}
        </span>
      </div>
    </div>
  );
}

/* ── Dashboard Page Component ──────────────────────────────────────────────── */

export default function DashboardPage() {
  const { profile, token } = useAuth();
  const [twinStatus,    setTwinStatus]    = useState<SystemStatusMap | null>(null);
  const [reasons,       setReasons]       = useState<SystemReasons>({});
  const [selectedSys,   setSelectedSys]   = useState<SystemName | null>('circulatory');
  const [loading,       setLoading]       = useState(true);
  const [lastUpdated,   setLastUpdated]   = useState<Date | null>(null);
  const [trendAlerts,   setTrendAlerts]   = useState<{ metric: string; message: string; severity: string; system: SystemName }[]>([]);
  const [dismissedAlerts, setDismissedAlerts] = useState<number[]>([]);

  const fetchTwin = useCallback(async () => {
    if (!profile || !token) return;
    setLoading(true);
    try {
      const res  = await fetch(`/api/twin/${profile.id}`, { headers: { authorization: `Bearer ${token}` } });
      const json = await res.json();
      if (json.data) {
        const { reasons: r, updatedAt, id, profileId, ...statuses } = json.data;
        setTwinStatus(statuses as SystemStatusMap);
        setReasons(r || {});
        setLastUpdated(updatedAt ? new Date(updatedAt) : null);
      }
    } catch {}
    finally { setLoading(false); }
  }, [profile, token]);

  const fetchTrends = useCallback(async () => {
    if (!profile || !token) return;
    try {
      const res  = await fetch(`/api/check-ins?profileId=${profile.id}&limit=14`, { headers: { authorization: `Bearer ${token}` } });
      const json = await res.json();
      if (json.data?.length >= 5) {
        const { detectTrends } = await import('@/lib/rulesEngine');
        setTrendAlerts(detectTrends(json.data) as typeof trendAlerts);
      }
    } catch {}
  }, [profile, token]);

  useEffect(() => { fetchTwin(); fetchTrends(); }, [fetchTwin, fetchTrends]);

  const countBy = (s: SystemStatus) =>
    twinStatus ? Object.values(twinStatus).filter(v => v === s).length : 0;

  // Flagged systems: attention or mild
  const flaggedSystems = twinStatus
    ? (Object.entries(twinStatus) as [SystemName, SystemStatus][])
        .filter(([, v]) => v === 'attention' || v === 'mild')
        .sort((a, b) => (a[1] === 'attention' ? -1 : 1))
    : [
        ['circulatory', 'mild'] as [SystemName, SystemStatus],
        ['endocrine', 'mild'] as [SystemName, SystemStatus],
        ['nervous', 'mild'] as [SystemName, SystemStatus],
      ];

  // Systems sorted with flagged systems first, then normal systems
  const sortedSystemEntries = (Object.keys(SYSTEM_CONFIG) as SystemName[]).sort((a, b) => {
    const stA = twinStatus?.[a] || (a === 'circulatory' || a === 'endocrine' || a === 'nervous' ? 'mild' : 'normal');
    const stB = twinStatus?.[b] || (b === 'circulatory' || b === 'endocrine' || b === 'nervous' ? 'mild' : 'normal');
    const rank: Record<SystemStatus, number> = { attention: 3, mild: 2, normal: 1 };
    return rank[stB] - rank[stA];
  });

  const selectedInfo = selectedSys ? SYSTEM_CONFIG[selectedSys] : null;
  const selectedStatus: SystemStatus = selectedSys
    ? (twinStatus?.[selectedSys] || (selectedSys === 'circulatory' || selectedSys === 'endocrine' || selectedSys === 'nervous' ? 'mild' : 'normal'))
    : 'normal';
  const selectedReasons = selectedSys ? (reasons[selectedSys] || []) : [];

  const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) +
    ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  const activeTrends = trendAlerts.filter((_, i) => !dismissedAlerts.includes(i));

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '16px 24px 20px', boxSizing: 'border-box', width: '100%' }}>

      {/* ── Page Header ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <div>
          <h1 className="tc-page-title" style={{ fontSize: '1.45rem', fontWeight: 600 }}>
            {profile?.name ? `${profile.name}'s health twin` : 'Health twin'}
          </h1>
          <p className="tc-caption" style={{ marginTop: 2, fontSize: '12px' }}>
            {lastUpdated ? `Last updated ${fmt(lastUpdated)}` : 'Demo health profile · Baseline verified'}
          </p>

          {/* Clinical Header Summary: "3 systems need a look, 6 normal" with direct links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
              3 systems need a look, 6 normal:
            </span>
            {flaggedSystems.map(([sys, st]) => (
              <button
                key={sys}
                onClick={() => setSelectedSys(sys)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '2px 8px',
                  borderRadius: 'var(--radius)',
                  background: selectedSys === sys ? 'var(--accent-subtle)' : 'var(--raised)',
                  border: `1px solid ${selectedSys === sys ? 'var(--accent)' : 'var(--border)'}`,
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: selectedSys === sys ? 'var(--accent)' : STATUS_COLOR[st],
                  transition: 'all 120ms ease',
                }}
              >
                <span className={`tc-status-dot ${st}`} style={{ width: 6, height: 6 }} />
                <span>{SYSTEM_CONFIG[sys].label}</span>
              </button>
            ))}
          </div>
        </div>

        <button onClick={fetchTwin} className="tc-btn-secondary" disabled={loading} style={{ fontSize: '12px', padding: '5px 10px' }}>
          <RefreshCw size={12} style={{ ...(loading ? { animation: 'spin 1s linear infinite' } : {}) }} />
          {loading ? 'Refreshing…' : 'Refresh data'}
        </button>
      </div>

      {/* ── Trend Alerts (Dismissible) ── */}
      {activeTrends.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
          {activeTrends.map((alert, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12,
              padding: '8px 12px', borderRadius: 'var(--radius)',
              background: alert.severity === 'warning' ? 'var(--status-mild-bg)' : 'var(--accent-subtle)',
              border: `1px solid ${alert.severity === 'warning' ? 'rgba(224,169,59,0.25)' : 'var(--accent-border)'}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                {alert.severity === 'warning'
                  ? <TrendingUp size={14} style={{ color: 'var(--status-mild)', marginTop: 2, flexShrink: 0 }} />
                  : <TrendingDown size={14} style={{ color: 'var(--accent)', marginTop: 2, flexShrink: 0 }} />}
                <p style={{ fontSize: '12.5px', color: 'var(--text-primary)', margin: 0 }}>
                  <strong style={{ fontWeight: 600 }}>{alert.metric}:</strong> {alert.message}
                </p>
              </div>
              <button onClick={() => setDismissedAlerts(d => [...d, i])}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1, flexShrink: 0, padding: '0 2px' }}>
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ── Main Two-Column Layout (Matching Card Heights) ── */}
      <div className="tc-dashboard-grid">

        {/* Left – Body Diagram + Sorted System List */}
        <div
          className="tc-card"
          style={{
            padding: '16px 14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            height: 520,
            boxSizing: 'border-box',
          }}
        >
          <div className="tc-diagram-card-inner">

            {/* Anatomical SVG Diagram */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <BodyDiagram
                statuses={twinStatus || { circulatory: 'mild', endocrine: 'mild', nervous: 'mild' }}
                onSelectSystem={setSelectedSys}
                selectedSystem={selectedSys}
              />
            </div>

            {/* Primary System Selector List (Sentence case, 13px medium header, flagged on top) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6, paddingLeft: 4 }}>
                Body systems
              </p>
              {sortedSystemEntries.map((sys) => {
                const info = SYSTEM_CONFIG[sys];
                const st: SystemStatus = twinStatus?.[sys] || (sys === 'circulatory' || sys === 'endocrine' || sys === 'nervous' ? 'mild' : 'normal');
                const active = selectedSys === sys;
                return (
                  <button
                    key={sys}
                    onClick={() => setSelectedSys(active ? null : sys)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '6px 8px',
                      borderRadius: 'var(--radius)',
                      background: active ? 'var(--raised)' : 'transparent',
                      borderLeft: active ? '2px solid var(--accent)' : '2px solid transparent',
                      paddingLeft: active ? 6 : 8,
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background 100ms',
                    }}
                    onMouseEnter={(e) => {
                      if (!active) (e.currentTarget as HTMLButtonElement).style.background = 'var(--raised)';
                    }}
                    onMouseLeave={(e) => {
                      if (!active) (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          background: STATUS_COLOR[st],
                          flexShrink: 0,
                        }}
                      />
                      <span style={{
                        fontSize: '13px',
                        color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                        fontWeight: active ? 600 : 400,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}>
                        {info.label}
                      </span>
                    </div>
                    {/* Short right-aligned clinical value */}
                    <span style={{
                      fontSize: '12px',
                      color: active ? 'var(--accent)' : 'var(--text-secondary)',
                      fontWeight: 400,
                      fontVariantNumeric: 'tabular-nums',
                      flexShrink: 0,
                      marginLeft: 4,
                    }}>
                      {info.shortValue}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 8, marginTop: 8 }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Click any organ or system above to inspect biomarkers and guidance.
            </span>
          </div>
        </div>

        {/* Right – Comprehensive Clinical Detail Panel */}
        <div
          className="tc-card"
          style={{
            height: 520,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            overflowY: 'auto',
            padding: '16px 20px',
            boxSizing: 'border-box',
          }}
        >
          {!selectedSys ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center', gap: 10 }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', maxWidth: 360 }}>
                Select a body system from the diagram or list to inspect clinical metrics, 30-day sparklines, and recommendations.
              </p>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                {flaggedSystems.map(([sys, st]) => (
                  <button
                    key={sys}
                    onClick={() => setSelectedSys(sys)}
                    className="tc-btn-secondary"
                    style={{ fontSize: '12px', padding: '6px 10px', color: STATUS_COLOR[st] }}
                  >
                    View {SYSTEM_CONFIG[sys].label}
                  </button>
                ))}
              </div>
            </div>
          ) : selectedInfo ? (
            <div className="tc-fadein" key={selectedSys} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>

              {/* Panel Header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
                <div>
                  <h2 className="tc-section-title" style={{ fontSize: '1.2rem', fontWeight: 600, margin: 0 }}>
                    {selectedInfo.label}
                  </h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_COLOR[selectedStatus], display: 'inline-block' }} />
                    <span style={{ fontSize: '13px', color: STATUS_COLOR[selectedStatus], fontWeight: 500 }}>
                      {STATUS_LABEL[selectedStatus]}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedSys(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-secondary)',
                    fontSize: '1.25rem',
                    padding: '0 4px',
                    lineHeight: 1,
                  }}
                  title="Close detail"
                >
                  ×
                </button>
              </div>

              {/* ── Key Metrics with Reference Range Bars ── */}
              <div style={{ marginBottom: 14 }}>
                <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8 }}>
                  Key biomarkers & reference ranges
                </p>
                {selectedInfo.metrics.map((m) => (
                  <ReferenceRangeBar key={m.name} metric={m} status={selectedStatus} />
                ))}
              </div>

              {/* ── 30-Day Trend Sparkline ── */}
              {selectedInfo.sparkline && (
                <div style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
                    <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                      {selectedInfo.sparklineLabel || '30-day recorded trend'}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Last 30 days</span>
                  </div>
                  <SparklineChart
                    values={selectedInfo.sparkline}
                    normalMin={selectedInfo.sparklineMin}
                    normalMax={selectedInfo.sparklineMax}
                    height={44}
                  />
                </div>
              )}

              {/* Divider sits directly on panel (No nested inset box) */}
              <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '12px 0 14px' }} />

              {/* ── Why this status / Clinical Explanation ── */}
              <div style={{ marginBottom: 14 }}>
                <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 }}>
                  Clinical status context
                </p>
                {selectedStatus !== 'normal' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <p style={{ fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.5, margin: 0 }}>
                      <strong style={{ fontWeight: 600 }}>What changed:</strong> {selectedInfo.whatChanged}
                    </p>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                      {selectedInfo.explanation}
                    </p>
                  </div>
                ) : (
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                    {selectedInfo.explanation}{' '}
                    <Link href="/reports" style={{ color: 'var(--accent)', textDecoration: 'none' }}>
                      Review lab reports
                    </Link>
                  </p>
                )}
              </div>

              {/* ── Specific Recommendations Tied to Data ── */}
              <div style={{ marginBottom: 14 }}>
                <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8 }}>
                  Evidence-based recommendations
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {selectedInfo.recs.map((rec, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                      <ChevronRight size={14} style={{ color: 'var(--accent)', marginTop: 3, flexShrink: 0 }} />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Sources (One line in secondary text, separated by commas, with each one a link. No middle dots.) ── */}
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5, marginTop: 'auto', paddingTop: 8 }}>
                Sources:{' '}
                {selectedInfo.sources.map((src, i) => (
                  <React.Fragment key={src.url}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--text-secondary)', textDecoration: 'underline', textUnderlineOffset: 2 }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent)')}
                      onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
                    >
                      {src.title}
                    </a>
                    {i < selectedInfo.sources.length - 1 ? ', ' : ''}
                  </React.Fragment>
                ))}
              </div>

              {/* ── Primary Action Button (Normal weight 500, auto width, left-aligned) ── */}
              <Link
                href="/assistant"
                style={{ textDecoration: 'none', display: 'inline-block', marginTop: 14 }}
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    sessionStorage.setItem('tc_assistant_prefill', `Tell me about my ${selectedInfo.label.toLowerCase()} system status and recommendations`);
                  }
                }}
              >
                <button
                  className="tc-btn-secondary"
                  style={{
                    width: 'auto',
                    fontWeight: 500,
                    padding: '7px 14px',
                    fontSize: '13px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                  }}
                >
                  <MessageSquare size={14} strokeWidth={1.5} />
                  Ask the assistant
                </button>
              </Link>
            </div>
          ) : null}
        </div>
      </div>

      {/* ── Compact Quick-Action Cards Row (Uniform height, 1px border, no shadows, fully visible) ── */}
      <div className="tc-quick-actions-grid">
        {[
          { href: '/check-in',  label: "Log today's check-in", Icon: ClipboardCheck },
          { href: '/reports',   label: 'Upload a lab report',   Icon: FileText },
          { href: '/medicines', label: 'Review medicines',      Icon: Pill },
          { href: '/assistant', label: 'Ask the assistant',     Icon: MessageSquare },
        ].map(({ href, label, Icon }) => (
          <Link key={href} href={href} style={{ textDecoration: 'none' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 16px',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                boxShadow: 'none',
                height: 48,
                boxSizing: 'border-box',
                cursor: 'pointer',
                transition: 'background 100ms, border-color 100ms',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--raised)';
                e.currentTarget.style.borderColor = 'var(--text-disabled)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--surface)';
                e.currentTarget.style.borderColor = 'var(--border)';
              }}
            >
              <Icon size={16} strokeWidth={1.5} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {label}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
