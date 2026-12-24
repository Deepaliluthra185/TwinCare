'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useAuth } from '@/lib/useAuth';
import BodyDiagram from '@/components/body/BodyDiagram';
import { SystemName, SystemStatus, SystemStatusMap, SystemReasons } from '@/types';
import Link from 'next/link';
import {
  RefreshCw,
  MessageSquare,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  ClipboardCheck,
  FileText,
  Pill,
  X,
  Check,
} from 'lucide-react';
import { SparklineChart } from '@/components/charts/SparklineChart';
import { Skeleton } from '@/components/ui/Skeleton';

interface ClinicalMetric {
  name: string;
  value: number;
  valueText: string;
  decimals?: number;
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
  sparklineUnit?: string;
  whatChanged: string;
  explanation: string;
  recs: string[];
  sources: SourceLink[];
}

const SYSTEM_CONFIG: Record<SystemName, SystemConfig> = {
  circulatory: {
    label: 'Heart and blood',
    shortValue: 'Hb 10.8 g/dL',
    keyMetricName: 'Hemoglobin',
    metrics: [
      { name: 'Hemoglobin', value: 10.8, valueText: '10.8', decimals: 1, unit: 'g/dL', min: 12.0, max: 15.5, scaleMin: 8.0, scaleMax: 18.0 },
      { name: 'Resting heart rate', value: 74, valueText: '74', decimals: 0, unit: 'bpm', min: 60, max: 100, scaleMin: 40, scaleMax: 120 },
      { name: 'Systolic blood pressure', value: 118, valueText: '118', decimals: 0, unit: 'mmHg', min: 90, max: 120, scaleMin: 80, scaleMax: 160 },
    ],
    sparkline: [75, 74, 76, 73, 75, 76, 74, 75, 73, 76, 74, 75, 74, 74],
    sparklineMin: 60,
    sparklineMax: 100,
    sparklineLabel: 'Resting heart rate (30-day trend)',
    sparklineUnit: 'bpm',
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
      { name: '25-OH Vitamin D', value: 16, valueText: '16', decimals: 0, unit: 'ng/mL', min: 30, max: 100, scaleMin: 0, scaleMax: 80 },
      { name: 'Fasting blood glucose', value: 88, valueText: '88', decimals: 0, unit: 'mg/dL', min: 70, max: 99, scaleMin: 50, scaleMax: 150 },
      { name: 'TSH (Thyroid)', value: 1.8, valueText: '1.8', decimals: 1, unit: 'mIU/L', min: 0.4, max: 4.0, scaleMin: 0.1, scaleMax: 6.0 },
    ],
    sparkline: [86, 88, 87, 89, 88, 86, 87, 88, 90, 87, 88, 89, 88, 88],
    sparklineMin: 70,
    sparklineMax: 99,
    sparklineLabel: 'Fasting glucose (30-day trend)',
    sparklineUnit: 'mg/dL',
    whatChanged: '25-hydroxy vitamin D is low at 16 ng/mL (optimal reference baseline: 30–100 ng/mL). Both thyroid (TSH 1.8) and glycemic parameters remain normal.',
    explanation: 'Vitamin D operates as a key hormone in the endocrine system, coordinating calcium balance, parathyroid signaling, and immune regulation.',
    recs: [
      'Take Vitamin D3 1000 IU daily alongside a meal containing healthy fats for optimal absorption.',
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
    label: 'Brain and nervous',
    shortValue: 'Sleep 5.8h',
    keyMetricName: 'Sleep duration',
    metrics: [
      { name: 'Average sleep', value: 5.8, valueText: '5.8', decimals: 1, unit: 'hrs/night', min: 7.0, max: 9.0, scaleMin: 4.0, scaleMax: 10.0 },
      { name: 'Subjective energy', value: 2.4, valueText: '2.4', decimals: 1, unit: '/ 5', min: 3.5, max: 5.0, scaleMin: 1.0, scaleMax: 5.0 },
      { name: 'Resting cognition', value: 3.2, valueText: '3.2', decimals: 1, unit: '/ 5', min: 3.0, max: 5.0, scaleMin: 1.0, scaleMax: 5.0 },
    ],
    sparkline: [7.2, 7.0, 6.8, 6.5, 6.4, 6.1, 6.0, 5.9, 5.7, 5.6, 5.8, 5.5, 5.6, 5.4],
    sparklineMin: 7.0,
    sparklineMax: 9.0,
    sparklineLabel: 'Sleep duration (30-day trend)',
    sparklineUnit: 'h',
    whatChanged: 'Sleep duration has trended downward to an average of 5.8 hours over recent check-ins (recommended baseline: 7.0–9.0 hours).',
    explanation: 'Sustained sleep restriction affects nervous system recovery, focus, and daily energy levels.',
    recs: [
      'Establish a fixed 10:30 PM wind-down routine and avoid screen exposure 45 minutes before sleep.',
      'Target at least 7.5 hours of continuous bedtime to support restorative sleep.',
      'Limit caffeine intake to before 2:00 PM to protect evening sleep onset.',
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
      { name: 'Breathing rate', value: 16, valueText: '16', decimals: 0, unit: 'breaths/min', min: 12, max: 20, scaleMin: 8, scaleMax: 28 },
      { name: 'SpO2 (Oxygen saturation)', value: 98, valueText: '98', decimals: 0, unit: '%', min: 95, max: 100, scaleMin: 90, scaleMax: 100 },
    ],
    sparkline: [16, 15, 16, 17, 16, 16, 15, 16, 16, 17, 16, 15, 16, 16],
    sparklineMin: 12,
    sparklineMax: 20,
    sparklineLabel: 'Breathing rate (30-day trend)',
    sparklineUnit: 'br/min',
    whatChanged: 'All respiratory indices are stable and within standard clinical baselines.',
    explanation: 'Pulmonary ventilation, gas exchange, and resting airway resistance look steady with healthy blood oxygenation.',
    recs: [
      'Maintain 30 minutes of daily aerobic walking to preserve lung capacity.',
      'Practice 5 minutes of slow diaphragmatic breathing daily to support calm ventilation.',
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
      { name: 'Liver enzymes (ALT)', value: 22, valueText: '22', decimals: 0, unit: 'U/L', min: 7, max: 35, scaleMin: 0, scaleMax: 60 },
      { name: 'Total cholesterol', value: 165, valueText: '165', decimals: 0, unit: 'mg/dL', min: 120, max: 200, scaleMin: 100, scaleMax: 250 },
    ],
    sparkline: [22, 23, 21, 22, 24, 22, 21, 23, 22, 22, 21, 23, 22, 22],
    sparklineMin: 7,
    sparklineMax: 35,
    sparklineLabel: 'ALT liver enzyme (30-day trend)',
    sparklineUnit: 'U/L',
    whatChanged: 'Liver enzyme and lipid markers are within normal ranges.',
    explanation: 'ALT indicates no liver stress, and cholesterol balance is steady.',
    recs: [
      'Keep eating fiber-rich whole grains and legumes to support gut health.',
      'Maintain consistent daily hydration (around 2.0L/day).',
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
      { name: 'WBC (Total leukocyte)', value: 6.8, valueText: '6.8', decimals: 1, unit: 'x10³/µL', min: 4.5, max: 11.0, scaleMin: 2.0, scaleMax: 15.0 },
      { name: 'Platelets', value: 220, valueText: '220', decimals: 0, unit: 'x10³/µL', min: 150, max: 400, scaleMin: 100, scaleMax: 500 },
    ],
    sparkline: [7.2, 7.0, 6.9, 7.1, 6.8, 6.9, 6.8, 6.7, 6.8, 6.9, 6.8, 6.8, 6.8, 6.8],
    sparklineMin: 4.5,
    sparklineMax: 11.0,
    sparklineLabel: 'WBC count (30-day trend)',
    sparklineUnit: 'x10³/µL',
    whatChanged: 'White blood cell and platelet counts are within normal bounds.',
    explanation: 'Immune baseline markers show no sign of systemic infection or acute inflammation.',
    recs: [
      'Prioritizing consistent sleep strongly supports immune defenses.',
      'Moderate regular walking supports circulation and immune recovery.',
    ],
    sources: [
      { title: 'NIH Immune Health Overview', url: 'https://www.nih.gov' },
      { title: 'WHO Immunisation Guidance', url: 'https://www.who.int' },
    ],
  },
  urinary: {
    label: 'Kidneys and urinary',
    shortValue: 'Cr 0.8 mg/dL',
    keyMetricName: 'Serum creatinine',
    metrics: [
      { name: 'Serum creatinine', value: 0.8, valueText: '0.8', decimals: 1, unit: 'mg/dL', min: 0.5, max: 1.1, scaleMin: 0.2, scaleMax: 1.8 },
      { name: 'Estimated GFR', value: 95, valueText: '>90', decimals: 0, unit: 'mL/min', min: 90, max: 120, scaleMin: 60, scaleMax: 130 },
    ],
    sparkline: [0.8, 0.82, 0.79, 0.8, 0.81, 0.8, 0.79, 0.8, 0.81, 0.8, 0.79, 0.8, 0.8, 0.8],
    sparklineMin: 0.5,
    sparklineMax: 1.1,
    sparklineLabel: 'Creatinine (30-day trend)',
    sparklineUnit: 'mg/dL',
    whatChanged: 'Kidney filtration markers and hydration balance are optimal.',
    explanation: 'Creatinine and estimated GFR indicate healthy renal clearance.',
    recs: [
      'Aim for 2 to 2.5 liters of water spread evenly across the day.',
      'Keep sodium intake moderate to support healthy kidney filtration.',
    ],
    sources: [
      { title: 'KDIGO Clinical Guidelines', url: 'https://kdigo.org' },
      { title: 'NKF Kidney Health', url: 'https://www.kidney.org' },
    ],
  },
  musculoskeletal: {
    label: 'Muscles and bones',
    shortValue: 'Normal',
    keyMetricName: 'Daily activity and tone',
    metrics: [
      { name: 'Daily steps average', value: 6200, valueText: '6,200', decimals: 0, unit: 'steps', min: 5000, max: 10000, scaleMin: 2000, scaleMax: 14000 },
      { name: 'Joint mobility index', value: 92, valueText: '92', decimals: 0, unit: '/ 100', min: 80, max: 100, scaleMin: 50, scaleMax: 100 },
    ],
    sparkline: [5800, 6100, 6400, 5900, 6300, 6200, 6500, 6100, 6300, 6200, 6400, 6200, 6300, 6200],
    sparklineMin: 5000,
    sparklineMax: 10000,
    sparklineLabel: 'Daily steps (30-day average)',
    sparklineUnit: 'steps',
    whatChanged: 'Mobility and daily movement metrics remain steady.',
    explanation: 'Regular movement supports skeletal strength; restoring Vitamin D will further support bone health.',
    recs: [
      'Include resistance or bodyweight exercises 2 to 3 times a week.',
      'Take 10 minutes daily for gentle hip and back mobility work.',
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
      { name: 'Hydration index', value: 82, valueText: '82', decimals: 0, unit: '/ 100', min: 70, max: 100, scaleMin: 40, scaleMax: 100 },
      { name: 'Barrier integrity', value: 94, valueText: '94', decimals: 0, unit: '/ 100', min: 80, max: 100, scaleMin: 50, scaleMax: 100 },
    ],
    sparkline: [80, 82, 81, 83, 82, 84, 82, 83, 81, 82, 84, 83, 82, 82],
    sparklineMin: 70,
    sparklineMax: 100,
    sparklineLabel: 'Dermal hydration index (30-day)',
    sparklineUnit: '/100',
    whatChanged: 'Skin barrier and hydration markers are normal.',
    explanation: 'Hydration and barrier status suggest steady skin recovery.',
    recs: [
      'Use broad-spectrum SPF 30+ daily during daytime outdoor exposure.',
      'Keep steady fluid intake to help maintain skin barrier hydration.',
    ],
    sources: [
      { title: 'AAD Skin Care Guidelines', url: 'https://www.aad.org' },
      { title: 'British Skin Foundation', url: 'https://www.britishskinfoundation.org.uk' },
    ],
  },
};

const STATUS_COLOR: Record<SystemStatus, string> = {
  normal: 'var(--status-normal)',
  mild: 'var(--status-mild)',
  attention: 'var(--status-attention)',
};

const STATUS_DOT: Record<SystemStatus, string> = {
  normal: 'var(--status-normal-dot)',
  mild: 'var(--status-mild-dot)',
  attention: 'var(--status-attention-dot)',
};

const STATUS_LABEL: Record<SystemStatus, string> = {
  normal: 'Normal',
  mild: 'Mild concern',
  attention: 'Needs attention',
};

function formatTwinTitle(rawName?: string | null): string {
  const clean = (rawName || '').trim();
  if (!clean) return 'Health twin';
  const capitalized = clean.charAt(0).toUpperCase() + clean.slice(1);
  return `${capitalized}'s health twin`;
}

function AnimatedNumber({
  target,
  decimals = 0,
  prefix = '',
  durationMs = 520,
}: {
  target: number;
  decimals?: number;
  prefix?: string;
  durationMs?: number;
}) {
  const prefersReduced = useReducedMotion();
  const [val, setVal] = useState(prefersReduced ? target : 0);

  useEffect(() => {
    if (prefersReduced) {
      setVal(target);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(eased * target);
      if (t < 1) raf = requestAnimationFrame(tick);
      else setVal(target);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs, prefersReduced]);

  const formatted =
    decimals > 0
      ? val.toFixed(decimals)
      : Math.round(val).toLocaleString('en-US');

  return (
    <>
      {prefix}
      {formatted}
    </>
  );
}

function ReferenceRangeBar({
  metric,
  status,
  resetKey,
}: {
  metric: ClinicalMetric;
  status: SystemStatus;
  resetKey: string;
}) {
  const prefersReduced = useReducedMotion();
  const range = metric.scaleMax - metric.scaleMin || 1;
  const leftPct = Math.max(0, Math.min(100, ((metric.min - metric.scaleMin) / range) * 100));
  const widthPct = Math.max(8, Math.min(100 - leftPct, ((metric.max - metric.min) / range) * 100));
  const valPct = Math.max(2, Math.min(98, ((metric.value - metric.scaleMin) / range) * 100));
  const isOutOfRange = metric.value < metric.min || metric.value > metric.max;
  const markerColor = isOutOfRange
    ? status === 'attention'
      ? 'var(--status-attention-dot)'
      : 'var(--status-mild-dot)'
    : 'var(--status-normal-dot)';
  const labelColor = isOutOfRange
    ? status === 'attention'
      ? 'var(--status-attention)'
      : 'var(--status-mild)'
    : 'var(--status-normal)';

  const isPrefixGreater = metric.valueText.startsWith('>');

  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
        <span style={{ fontSize: '13.5px', fontWeight: 500, color: 'var(--text-primary)' }}>
          {metric.name}
        </span>
        <span
          style={{
            fontSize: '13.5px',
            fontWeight: 600,
            color: isOutOfRange ? labelColor : 'var(--text-primary)',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <AnimatedNumber
            key={resetKey + metric.name}
            target={isPrefixGreater ? 90 : metric.value}
            decimals={metric.decimals ?? 0}
            prefix={isPrefixGreater ? '>' : ''}
            durationMs={620}
          />{' '}
          <span style={{ fontSize: '12px', fontWeight: 400, color: 'var(--text-secondary)' }}>
            {metric.unit}
          </span>
        </span>
      </div>

      {/* Track bar with transform-based marker slide (spring ~700ms) */}
      <div
        style={{
          position: 'relative',
          height: 8,
          background: 'rgba(20, 24, 43, 0.08)',
          borderRadius: 9999,
          width: '100%',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: `${leftPct}%`,
            width: `${widthPct}%`,
            top: 0,
            bottom: 0,
            background: 'rgba(22, 163, 74, 0.22)',
            borderRadius: 9999,
          }}
        />
        <motion.div
          key={resetKey + metric.name}
          initial={prefersReduced ? { left: `calc(${valPct}% - 5px)` } : { left: '0%' }}
          animate={{ left: `calc(${valPct}% - 5px)` }}
          transition={
            prefersReduced
              ? { duration: 0.15 }
              : { type: 'spring', stiffness: 120, damping: 18, mass: 0.9 }
          }
          style={{
            position: 'absolute',
            top: -1,
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: markerColor,
            border: '2px solid #FFFFFF',
            boxShadow: '0 2px 6px rgba(20, 24, 43, 0.22)',
          }}
        />
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '12px',
          color: 'var(--text-secondary)',
          marginTop: 5,
        }}
      >
        <span>
          Normal: {metric.min}–{metric.max} {metric.unit}
        </span>
        <span style={{ color: labelColor, fontWeight: 500 }}>
          {isOutOfRange ? (metric.value < metric.min ? 'Below target' : 'Elevated') : 'Within range'}
        </span>
      </div>
    </div>
  );
}

const fadeUpVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      delay: Math.min(i * 0.07, 0.28),
      ease: 'easeOut' as const,
    },
  }),
};

export default function DashboardPage() {
  const { profile, token } = useAuth();
  const [twinStatus, setTwinStatus] = useState<SystemStatusMap | null>(null);
  const [reasons, setReasons] = useState<SystemReasons>({});
  const [selectedSys, setSelectedSys] = useState<SystemName | null>('circulatory');
  const [hoveredListSys, setHoveredListSys] = useState<SystemName | null>(null);
  const [rippleSystem, setRippleSystem] = useState<SystemName | null>(null);
  const [restingHR, setRestingHR] = useState<number>(74);
  const [loading, setLoading] = useState(true);
  const [justUpdated, setJustUpdated] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [trendAlerts, setTrendAlerts] = useState<
    { metric: string; message: string; severity: string; system: SystemName }[]
  >([]);
  const [dismissedAlerts, setDismissedAlerts] = useState<number[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const rip = sessionStorage.getItem('tc_ripple_system') as SystemName | null;
    if (rip && SYSTEM_CONFIG[rip]) {
      setSelectedSys(rip);
      setRippleSystem(rip);
      sessionStorage.removeItem('tc_ripple_system');
      const timer = setTimeout(() => setRippleSystem(null), 1600);
      return () => clearTimeout(timer);
    }
  }, []);

  const fetchTwin = useCallback(async (isManualRefresh = false) => {
    if (!profile || !token) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/twin/${profile.id}`, {
        headers: { authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.data) {
        const { reasons: r, updatedAt, id, profileId, ...statuses } = json.data;
        void id;
        void profileId;
        setTwinStatus(statuses as SystemStatusMap);
        setReasons(typeof r === 'string' ? JSON.parse(r) : r || {});
        setLastUpdated(updatedAt ? new Date(updatedAt) : null);
        if (isManualRefresh) {
          setJustUpdated(true);
          setTimeout(() => setJustUpdated(false), 3000);
        }
      }
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, [profile, token]);

  const fetchTrends = useCallback(async () => {
    if (!profile || !token) return;
    try {
      const res = await fetch(`/api/check-ins?profileId=${profile.id}&limit=14`, {
        headers: { authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.data?.length) {
        const latestHR = json.data.find((c: { restingHR?: number | null }) => c.restingHR)?.restingHR;
        if (latestHR) setRestingHR(latestHR);
        if (json.data.length >= 5) {
          const { detectTrends } = await import('@/lib/rulesEngine');
          setTrendAlerts(detectTrends(json.data) as typeof trendAlerts);
        }
      }
    } catch {
      /* ignore */
    }
  }, [profile, token]);

  useEffect(() => {
    fetchTwin(false);
    fetchTrends();
  }, [fetchTwin, fetchTrends]);

  const getStatus = (sys: SystemName): SystemStatus =>
    twinStatus?.[sys] ||
    (sys === 'circulatory' || sys === 'endocrine' || sys === 'nervous' ? 'mild' : 'normal');

  const flaggedSystems = (Object.keys(SYSTEM_CONFIG) as SystemName[])
    .filter((sys) => getStatus(sys) !== 'normal')
    .sort((a, b) => (getStatus(a) === 'attention' ? -1 : getStatus(b) === 'attention' ? 1 : 0));

  const normalCount = (Object.keys(SYSTEM_CONFIG) as SystemName[]).length - flaggedSystems.length;

  const sortedSystemEntries = (Object.keys(SYSTEM_CONFIG) as SystemName[]).sort((a, b) => {
    const rank: Record<SystemStatus, number> = { attention: 3, mild: 2, normal: 1 };
    return rank[getStatus(b)] - rank[getStatus(a)];
  });

  const selectedInfo = selectedSys ? SYSTEM_CONFIG[selectedSys] : null;
  const selectedStatus: SystemStatus = selectedSys ? getStatus(selectedSys) : 'normal';
  const selectedReasons = selectedSys ? reasons[selectedSys] || [] : [];

  const fmt = (d: Date) =>
    d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) +
    ', ' +
    d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  const activeTrends = trendAlerts.filter((_, i) => !dismissedAlerts.includes(i));

  return (
    <div style={{ maxWidth: 1220, margin: '0 auto', padding: '20px 24px 36px', width: '100%' }}>
      {/* ── Glass Page Header (solid navy title, no overlapping bar) ── */}
      <motion.div
        custom={0}
        initial="hidden"
        animate="visible"
        variants={fadeUpVariants}
        className="tc-glass mb-5 px-6 py-5"
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h1
            className="tc-page-title"
            style={{ color: '#14182B', fontWeight: 600 }}
          >
            {formatTwinTitle(profile?.name)}
          </h1>
          <p className="tc-caption mt-1 mb-0">
            {lastUpdated ? `Last updated ${fmt(lastUpdated)}` : 'Baseline health profile'}
          </p>

          <motion.div
            custom={1}
            initial="hidden"
            animate="visible"
            variants={fadeUpVariants}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 12,
              flexWrap: 'wrap',
            }}
          >
            <span style={{ fontSize: '13.5px', fontWeight: 500, color: 'var(--text-primary)' }}>
              {flaggedSystems.length === 0 ? (
                <>
                  All <AnimatedNumber target={normalCount} /> systems look normal
                </>
              ) : (
                <>
                  <AnimatedNumber target={flaggedSystems.length} />{' '}
                  {flaggedSystems.length === 1 ? 'system needs' : 'systems need'} a look,{' '}
                  <AnimatedNumber target={normalCount} /> normal
                </>
              )}
            </span>
            {flaggedSystems.map((sys) => {
              const st = getStatus(sys);
              const active = selectedSys === sys;
              return (
                <motion.button
                  key={sys}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedSys(sys)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '5px 12px',
                    borderRadius: 9999,
                    background: active ? 'var(--accent)' : 'rgba(255, 255, 255, 0.88)',
                    border: `1px solid ${active ? 'var(--accent)' : 'rgba(255, 255, 255, 0.96)'}`,
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: active ? '#FFFFFF' : STATUS_COLOR[st],
                    boxShadow: '0 2px 10px rgba(60, 80, 160, 0.08)',
                    transition: 'background 200ms ease, color 200ms ease',
                  }}
                >
                  <span
                    className={`tc-status-dot ${st}`}
                    style={{ width: 7, height: 7, background: active ? '#FFFFFF' : STATUS_DOT[st] }}
                  />
                  {SYSTEM_CONFIG[sys].label}
                </motion.button>
              );
            })}
          </motion.div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => fetchTwin(true)}
            className="tc-btn-secondary"
            disabled={loading}
            style={{ fontSize: '13px', padding: '9px 16px' }}
          >
            <RefreshCw size={14} className={loading ? 'tc-spin' : ''} />
            {loading ? 'Refreshing…' : 'Refresh data'}
          </motion.button>

          <AnimatePresence>
            {justUpdated && (
              <motion.span
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25 }}
                className="inline-flex items-center gap-1 text-xs font-medium"
                style={{ color: 'var(--status-normal)' }}
              >
                <Check size={12} /> Updated just now
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* ── Trend Alerts ── */}
      {activeTrends.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
          {activeTrends.map((alert, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 12,
                padding: '12px 16px',
                borderRadius: 18,
                background:
                  alert.severity === 'warning'
                    ? 'rgba(255, 250, 235, 0.92)'
                    : 'rgba(255, 255, 255, 0.88)',
                border:
                  alert.severity === 'warning'
                    ? '1px solid rgba(217, 119, 6, 0.28)'
                    : '1px solid rgba(255, 255, 255, 0.96)',
                boxShadow: 'var(--shadow-soft)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                {alert.severity === 'warning' ? (
                  <TrendingUp size={16} style={{ color: 'var(--status-mild)', marginTop: 3, flexShrink: 0 }} />
                ) : (
                  <TrendingDown size={16} style={{ color: 'var(--accent)', marginTop: 3, flexShrink: 0 }} />
                )}
                <p style={{ fontSize: '13.5px', color: 'var(--text-primary)', margin: 0 }}>
                  <strong style={{ fontWeight: 600 }}>{alert.metric}:</strong> {alert.message}
                </p>
              </div>
              <button
                type="button"
                aria-label="Dismiss alert"
                onClick={() => setDismissedAlerts((d) => [...d, i])}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)',
                  padding: 2,
                  flexShrink: 0,
                }}
              >
                <X size={16} />
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {/* ── Main Two-Column Layout ── */}
      <div className="tc-dashboard-grid">
        {/* Left – Larger Body Figure (~85% card height) + Non-truncating System List */}
        <motion.div
          custom={2}
          initial="hidden"
          animate="visible"
          variants={fadeUpVariants}
          className="tc-glass"
          style={{
            padding: '20px 18px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: 540,
          }}
        >
          <div className="tc-diagram-card-inner" style={{ flex: 1 }}>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 460,
              }}
            >
              <BodyDiagram
                statuses={twinStatus || { circulatory: 'mild', endocrine: 'mild', nervous: 'mild' }}
                onSelectSystem={setSelectedSys}
                selectedSystem={selectedSys}
                hoveredSystem={hoveredListSys}
                restingHR={restingHR}
                rippleSystem={rippleSystem}
              />
            </div>

            {/* Full-name two-line system selector list (ZERO truncation!) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <p
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  margin: '0 0 6px',
                  paddingLeft: 10,
                }}
              >
                Body systems
              </p>
              {sortedSystemEntries.map((sys) => {
                const info = SYSTEM_CONFIG[sys];
                const st = getStatus(sys);
                const active = selectedSys === sys;
                return (
                  <motion.button
                    key={sys}
                    type="button"
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.98 }}
                    onMouseEnter={() => setHoveredListSys(sys)}
                    onMouseLeave={() => setHoveredListSys(null)}
                    onClick={() => setSelectedSys(active ? null : sys)}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 9,
                      width: '100%',
                      padding: '8px 11px',
                      borderRadius: 14,
                      background: active ? 'rgba(255, 255, 255, 0.94)' : 'transparent',
                      border: active
                        ? '1px solid rgba(47, 91, 234, 0.30)'
                        : '1px solid transparent',
                      boxShadow: active ? '0 4px 14px rgba(60, 80, 160, 0.10)' : 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background 150ms ease, border-color 150ms ease',
                    }}
                  >
                    <span
                      className={`tc-status-dot ${st}`}
                      style={{ marginTop: 6 }}
                    />
                    <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                      <span
                        style={{
                          fontSize: '13px',
                          lineHeight: 1.25,
                          color: 'var(--text-primary)',
                          fontWeight: active ? 600 : 500,
                        }}
                      >
                        {info.label}
                      </span>
                      <span
                        style={{
                          fontSize: '11.5px',
                          lineHeight: 1.35,
                          color: active ? 'var(--accent)' : 'var(--text-secondary)',
                          fontVariantNumeric: 'tabular-nums',
                          marginTop: 1,
                        }}
                      >
                        {info.shortValue}
                      </span>
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div
            style={{
              borderTop: '1px solid var(--border-subtle)',
              paddingTop: 10,
              marginTop: 12,
            }}
          >
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Hover or select any system to highlight its organ and inspect details.
            </span>
          </div>
        </motion.div>

        {/* Right – Readable Clinical Detail Panel with Skeleton & AnimatePresence */}
        <motion.div
          custom={3}
          initial="hidden"
          animate="visible"
          variants={fadeUpVariants}
          className="tc-surface-readable"
          style={{
            minHeight: 540,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            overflowY: 'auto',
          }}
        >
          {loading && !twinStatus ? (
            <div className="space-y-4">
              <Skeleton height={28} width="52%" />
              <Skeleton height={16} width="28%" />
              <div className="pt-3 space-y-3">
                <Skeleton height={14} width="45%" />
                <Skeleton height={34} width="100%" />
                <Skeleton height={34} width="100%" />
              </div>
              <Skeleton height={140} width="100%" radius={16} />
              <Skeleton height={16} width="90%" />
              <Skeleton height={16} width="78%" />
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {!selectedSys ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flex: 1,
                    textAlign: 'center',
                    gap: 12,
                    minHeight: 420,
                  }}
                >
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14.5px', maxWidth: 360 }}>
                    Select a body system from the diagram or list to inspect biomarkers, 30-day trends, and guidance.
                  </p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                    {flaggedSystems.map((sys) => (
                      <motion.button
                        key={sys}
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedSys(sys)}
                        className="tc-btn-secondary"
                        style={{ fontSize: '12.5px', padding: '7px 14px', color: STATUS_COLOR[getStatus(sys)] }}
                      >
                        View {SYSTEM_CONFIG[sys].label}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              ) : selectedInfo ? (
                <motion.div
                  key={selectedSys}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  style={{ display: 'flex', flexDirection: 'column', flex: 1 }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                    <div>
                      <h2 className="tc-section-title" style={{ fontSize: '1.3rem' }}>
                        {selectedInfo.label}
                      </h2>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 5 }}>
                        <span className={`tc-status-dot ${selectedStatus}`} style={{ width: 9, height: 9 }} />
                        <span
                          style={{
                            fontSize: '13px',
                            color: STATUS_COLOR[selectedStatus],
                            fontWeight: 600,
                            transition: 'color 600ms ease',
                          }}
                        >
                          {STATUS_LABEL[selectedStatus]}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedSys(null)}
                      aria-label="Close detail panel"
                      style={{
                        background: 'rgba(20, 24, 43, 0.06)',
                        border: 'none',
                        borderRadius: '50%',
                        width: 30,
                        height: 30,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', margin: '0 0 10px' }}>
                      Key biomarkers and reference ranges
                    </p>
                    {selectedInfo.metrics.map((m) => (
                      <ReferenceRangeBar
                        key={m.name}
                        metric={m}
                        status={selectedStatus}
                        resetKey={selectedSys}
                      />
                    ))}
                  </div>

                  {selectedInfo.sparkline && (
                    <div
                      style={{
                        marginBottom: 16,
                        padding: '14px 16px 10px',
                        borderRadius: 18,
                        background: 'rgba(230, 234, 248, 0.42)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <SparklineChart
                        key={selectedSys}
                        values={selectedInfo.sparkline}
                        normalMin={selectedInfo.sparklineMin}
                        normalMax={selectedInfo.sparklineMax}
                        height={140}
                        label={selectedInfo.sparklineLabel}
                        unit={selectedInfo.sparklineUnit}
                      />
                    </div>
                  )}

                  <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '4px 0 14px' }} />

                  <div style={{ marginBottom: 14 }}>
                    <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', margin: '0 0 6px' }}>
                      Clinical context
                    </p>
                    {selectedStatus !== 'normal' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p style={{ fontSize: '13.5px', color: 'var(--text-primary)', lineHeight: 1.55, margin: 0 }}>
                          <strong style={{ fontWeight: 600 }}>What changed:</strong>{' '}
                          {selectedReasons[0] || selectedInfo.whatChanged}
                        </p>
                        <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
                          {selectedInfo.explanation}
                        </p>
                      </div>
                    ) : (
                      <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
                        {selectedInfo.explanation}{' '}
                        <Link href="/reports" style={{ color: 'var(--accent)', fontWeight: 500, textDecoration: 'none' }}>
                          Review lab reports
                        </Link>
                      </p>
                    )}
                  </div>

                  <div style={{ marginBottom: 14 }}>
                    <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', margin: '0 0 8px' }}>
                      Recommendations tied to your data
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      {selectedInfo.recs.map((rec, i) => (
                        <div
                          key={i}
                          style={{
                            display: 'flex',
                            gap: 8,
                            fontSize: '13.5px',
                            color: 'var(--text-primary)',
                            lineHeight: 1.5,
                          }}
                        >
                          <ChevronRight
                            size={15}
                            style={{ color: 'var(--accent)', marginTop: 3, flexShrink: 0 }}
                          />
                          <span>{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: '12px',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.5,
                      marginTop: 'auto',
                      paddingTop: 10,
                    }}
                  >
                    Sources:{' '}
                    {selectedInfo.sources.map((src, i) => (
                      <React.Fragment key={src.url}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            color: 'var(--text-secondary)',
                            textDecoration: 'underline',
                            textUnderlineOffset: 2,
                          }}
                        >
                          {src.title}
                        </a>
                        {i < selectedInfo.sources.length - 1 ? ', ' : ''}
                      </React.Fragment>
                    ))}
                  </div>

                  <div style={{ marginTop: 14 }}>
                    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} style={{ display: 'inline-block' }}>
                      <Link
                        href="/assistant"
                        className="tc-btn-navy"
                        style={{ padding: '9px 18px', fontSize: '13px' }}
                        onClick={() => {
                          if (typeof window !== 'undefined') {
                            sessionStorage.setItem(
                              'tc_assistant_prefill',
                              `Tell me about my ${selectedInfo.label.toLowerCase()} system status and recommendations`
                            );
                          }
                        }}
                      >
                        <MessageSquare size={15} strokeWidth={1.7} />
                        Ask the assistant
                      </Link>
                    </motion.div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          )}
        </motion.div>
      </div>

      {/* ── Quick-Action Glass Row ── */}
      <motion.div
        custom={4}
        initial="hidden"
        animate="visible"
        variants={fadeUpVariants}
        className="tc-quick-actions-grid"
      >
        {[
          { href: '/check-in', label: "Log today's check-in", Icon: ClipboardCheck },
          { href: '/reports', label: 'Upload a lab report', Icon: FileText },
          { href: '/medicines', label: 'Review medicines', Icon: Pill },
          { href: '/assistant', label: 'Ask the assistant', Icon: MessageSquare },
        ].map(({ href, label, Icon }) => (
          <Link key={href} href={href} style={{ textDecoration: 'none' }}>
            <motion.div
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="tc-glass"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '14px 16px',
                borderRadius: 20,
                height: 54,
                transition: 'box-shadow 180ms ease, background 180ms ease',
              }}
            >
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: 'rgba(47, 91, 234, 0.10)',
                  color: 'var(--accent)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={15} strokeWidth={1.8} />
              </span>
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {label}
              </span>
            </motion.div>
          </Link>
        ))}
      </motion.div>
    </div>
  );
}
