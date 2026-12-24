'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import BodyDiagram from '@/components/body/BodyDiagram';
import { SystemStatusMap } from '@/types';
import {
  Moon,
  CigaretteOff,
  Utensils,
  Footprints,
  Brain,
  Droplets,
  FlaskConical,
  AlertTriangle,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react';

interface Scenario {
  id: string;
  name: string;
  description: string;
  Icon: LucideIcon;
  projectedChanges: Partial<
    Record<keyof SystemStatusMap, { status: 'normal' | 'mild' | 'attention'; reason: string }>
  >;
  tips: string[];
}

const SCENARIOS: Scenario[] = [
  {
    id: 'poor_sleep',
    name: 'Sleep only 5 hours/night',
    description: 'Simulates 1 month of chronic sleep deprivation (5h/night)',
    Icon: Moon,
    projectedChanges: {
      nervous: { status: 'attention', reason: 'Chronic sleep deprivation impairs cognitive function and increases cortisol' },
      immune: { status: 'mild', reason: 'Sleep loss reduces immune cell production by 30-40%' },
      circulatory: { status: 'mild', reason: 'Elevated blood pressure from cortisol spikes' },
      endocrine: { status: 'mild', reason: 'Disrupted cortisol and insulin sensitivity' },
    },
    tips: [
      'Even 1 extra hour of sleep reduces cortisol significantly',
      'Sleep hygiene: dark room, no screens 1h before bed',
    ],
  },
  {
    id: 'quit_smoking',
    name: 'Quit smoking',
    description: 'Projected improvements after quitting smoking for 1 month',
    Icon: CigaretteOff,
    projectedChanges: {
      respiratory: { status: 'mild', reason: 'Lung cilia start recovering; reduced inflammation (improves to normal in 3-6 months)' },
      circulatory: { status: 'normal', reason: 'Carbon monoxide clears; heart rate and BP normalize within days' },
      immune: { status: 'normal', reason: 'Immune function begins recovering immediately' },
    },
    tips: [
      'Most ex-smokers notice improved breathing within 2 weeks',
      'Cardiovascular risk halves within 1 year of quitting',
    ],
  },
  {
    id: 'skip_meals',
    name: 'Skip meals regularly',
    description: 'Skipping breakfast and sometimes lunch for 2 weeks',
    Icon: Utensils,
    projectedChanges: {
      endocrine: { status: 'mild', reason: 'Blood sugar swings; cortisol spikes from fasting stress' },
      digestive: { status: 'mild', reason: 'Irregular meal times disrupt gut motility and acid secretion' },
      nervous: { status: 'mild', reason: 'Energy dips and poor concentration from low blood glucose' },
    },
    tips: [
      'Even small regular meals stabilize blood sugar better than large infrequent ones',
      'High-protein breakfast reduces cravings throughout the day',
    ],
  },
  {
    id: 'daily_exercise',
    name: 'Exercise 30 min daily',
    description: 'Adding 30 minutes of brisk walking daily for 1 month',
    Icon: Footprints,
    projectedChanges: {
      circulatory: { status: 'normal', reason: 'Resting heart rate decreases; blood pressure improves' },
      musculoskeletal: { status: 'normal', reason: 'Muscle tone and bone density improve with regular load' },
      nervous: { status: 'normal', reason: 'Endorphins and BDNF increase; mood and sleep quality improve' },
      endocrine: { status: 'normal', reason: 'Insulin sensitivity improves; better blood sugar regulation' },
    },
    tips: [
      '30 min brisk walk daily lowers cardiovascular risk by 35%',
      'Consistency matters more than intensity for long-term health',
    ],
  },
  {
    id: 'high_stress',
    name: 'High stress for 1 month',
    description: 'Prolonged work/life stress with poor coping for 30 days',
    Icon: Brain,
    projectedChanges: {
      nervous: { status: 'attention', reason: 'Chronic cortisol elevation affects memory and nervous recovery over time' },
      immune: { status: 'mild', reason: 'Cortisol suppresses immune response; increased infection susceptibility' },
      digestive: { status: 'mild', reason: 'Stress disrupts gut-brain axis; digestive discomfort is common' },
      circulatory: { status: 'mild', reason: 'Elevated cortisol raises BP and heart rate chronically' },
      skin: { status: 'mild', reason: 'Stress hormones can trigger skin flares' },
    },
    tips: [
      '10 minutes of daily mindfulness reduces cortisol by 15-20%',
      'Social support is a strong buffer against stress health impacts',
    ],
  },
  {
    id: 'hydration',
    name: 'Drink 3L water daily',
    description: 'Increasing daily water intake to 3 liters for 2 weeks',
    Icon: Droplets,
    projectedChanges: {
      urinary: { status: 'normal', reason: 'Kidney filtration efficiency improves; reduces stone risk' },
      skin: { status: 'normal', reason: 'Skin elasticity and barrier function improve' },
      digestive: { status: 'normal', reason: 'Better bowel regularity and digestion' },
    },
    tips: [
      'Many people are slightly under-hydrated through the day',
      'Pale yellow urine is a simple hydration check',
    ],
  },
];

const badgeStyle = (status: 'normal' | 'mild' | 'attention') => {
  if (status === 'normal') return { bg: 'var(--status-normal-bg)', color: 'var(--status-normal)' };
  if (status === 'mild') return { bg: 'var(--status-mild-bg)', color: 'var(--status-mild)' };
  return { bg: 'var(--status-attention-bg)', color: 'var(--status-attention)' };
};

export default function WhatIfPage() {
  const [selected, setSelected] = useState<Scenario | null>(SCENARIOS[0]);
  const [useSliders, setUseSliders] = useState(false);
  const [sleepHours, setSleepHours] = useState(7);
  const [waterLiters, setWaterLiters] = useState(2.2);

  const sliderStatuses = useMemo<Partial<SystemStatusMap>>(() => {
    const nervous = sleepHours < 5.5 ? 'attention' : sleepHours < 6.8 ? 'mild' : 'normal';
    const immune = sleepHours < 5.5 ? 'mild' : 'normal';
    const circulatory = sleepHours < 5.5 ? 'mild' : 'normal';
    const urinary = waterLiters < 1.5 ? 'mild' : 'normal';
    const skin = waterLiters < 1.4 ? 'mild' : 'normal';
    const digestive = waterLiters < 1.3 ? 'mild' : 'normal';
    return {
      nervous,
      immune,
      circulatory,
      urinary,
      skin,
      digestive,
      respiratory: 'normal',
      endocrine: sleepHours < 5.8 ? 'mild' : 'normal',
      musculoskeletal: 'normal',
    };
  }, [sleepHours, waterLiters]);

  const activeDiagramStatuses: Partial<SystemStatusMap> = useSliders
    ? sliderStatuses
    : selected
    ? (Object.fromEntries(
        Object.entries(selected.projectedChanges).map(([k, v]) => [k, v.status])
      ) as Partial<SystemStatusMap>)
    : {};

  return (
    <div style={{ maxWidth: 1080, margin: '0 auto', padding: '20px 24px 36px' }}>
      <div className="tc-glass px-6 py-5 mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="tc-page-title">What-if simulator</h1>
          <p className="tc-caption mt-1">
            Explore how lifestyle changes could shift each of your body systems.
          </p>
          <div
            className="mt-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium"
            style={{
              background: 'var(--status-mild-bg)',
              color: 'var(--status-mild)',
              border: '1px solid rgba(217, 119, 6, 0.25)',
            }}
          >
            <AlertTriangle size={13} />
            Estimates based on population research, not personalized predictions.
          </div>
        </div>

        <div
          className="inline-flex p-1 gap-1"
          style={{
            background: 'rgba(255,255,255,0.68)',
            border: '1px solid rgba(255,255,255,0.9)',
            borderRadius: 9999,
          }}
        >
          <button
            type="button"
            onClick={() => setUseSliders(false)}
            className="px-4 py-1.5 rounded-full text-xs font-semibold border-0 cursor-pointer"
            style={{
              background: !useSliders ? 'var(--accent)' : 'transparent',
              color: !useSliders ? '#FFFFFF' : 'var(--text-secondary)',
            }}
          >
            Presets
          </button>
          <button
            type="button"
            onClick={() => setUseSliders(true)}
            className="px-4 py-1.5 rounded-full text-xs font-semibold border-0 cursor-pointer"
            style={{
              background: useSliders ? 'var(--accent)' : 'transparent',
              color: useSliders ? '#FFFFFF' : 'var(--text-secondary)',
            }}
          >
            Interactive sliders
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Scenarios or Sliders */}
        <div>
          {useSliders ? (
            <div className="tc-surface-readable space-y-6">
              <div>
                <h2 className="tc-section-title mb-1">Adjust daily habits</h2>
                <p className="tc-caption m-0">
                  Drag either slider to watch your body twin transition smoothly.
                </p>
              </div>

              <div>
                <div className="flex justify-between items-baseline mb-2">
                  <label htmlFor="wi-sleep" className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    Sleep per night
                  </label>
                  <span
                    className="text-sm font-semibold"
                    style={{
                      color: sleepHours < 5.5 ? 'var(--status-attention)' : sleepHours < 6.8 ? 'var(--status-mild)' : 'var(--status-normal)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {sleepHours.toFixed(1)} hrs
                  </span>
                </div>
                <input
                  id="wi-sleep"
                  type="range"
                  min="4"
                  max="9"
                  step="0.5"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(parseFloat(e.target.value))}
                  className="w-full accent-[#2F5BEA] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] mt-1" style={{ color: 'var(--text-secondary)' }}>
                  <span>4h</span>
                  <span>Target: 7–9h</span>
                  <span>9h</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-baseline mb-2">
                  <label htmlFor="wi-water" className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    Daily hydration
                  </label>
                  <span
                    className="text-sm font-semibold"
                    style={{
                      color: waterLiters < 1.5 ? 'var(--status-mild)' : 'var(--status-normal)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {waterLiters.toFixed(1)} L
                  </span>
                </div>
                <input
                  id="wi-water"
                  type="range"
                  min="1"
                  max="4"
                  step="0.1"
                  value={waterLiters}
                  onChange={(e) => setWaterLiters(parseFloat(e.target.value))}
                  className="w-full accent-[#2F5BEA] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] mt-1" style={{ color: 'var(--text-secondary)' }}>
                  <span>1.0 L</span>
                  <span>Target: 2–3 L</span>
                  <span>4.0 L</span>
                </div>
              </div>

              <div
                className="rounded-2xl p-4 text-xs space-y-1.5"
                style={{ background: 'rgba(230,234,248,0.48)', color: 'var(--text-secondary)' }}
              >
                <p className="font-semibold m-0" style={{ color: 'var(--text-primary)' }}>
                  Projected impact
                </p>
                <p className="m-0">
                  {sleepHours < 5.5
                    ? 'Severe sleep restriction pushes nervous recovery into attention range and stresses heart and immune markers.'
                    : sleepHours < 6.8
                    ? 'Mildly short sleep affects energy, focus, and stress hormone balance.'
                    : 'Healthy sleep supports brain recovery, immunity, and steady blood pressure.'}
                </p>
                <p className="m-0">
                  {waterLiters < 1.5
                    ? 'Low hydration adds mild load on kidney clearance and skin barrier.'
                    : 'Adequate water intake supports kidney filtration and skin hydration.'}
                </p>
              </div>
            </div>
          ) : (
            <>
              <h2 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                Choose a scenario
              </h2>
              <div className="space-y-2.5">
                {SCENARIOS.map((s) => {
                  const Icon = s.Icon;
                  const active = selected?.id === s.id;
                  return (
                    <motion.button
                      key={s.id}
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelected(s)}
                      className="w-full text-left p-4 cursor-pointer"
                      style={{
                        background: active ? 'rgba(255, 255, 255, 0.94)' : 'rgba(255, 255, 255, 0.65)',
                        border: active
                          ? '1px solid rgba(47, 91, 234, 0.35)'
                          : '1px solid rgba(255, 255, 255, 0.85)',
                        borderRadius: 20,
                        boxShadow: active ? 'var(--shadow-glass)' : 'var(--shadow-soft)',
                      }}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                          style={{
                            background: active ? 'var(--accent)' : 'rgba(47, 91, 234, 0.10)',
                            color: active ? '#FFFFFF' : 'var(--accent)',
                          }}
                        >
                          <Icon size={18} strokeWidth={1.7} />
                        </span>
                        <div>
                          <p className="text-sm font-semibold m-0" style={{ color: 'var(--text-primary)' }}>
                            {s.name}
                          </p>
                          <p className="text-xs m-0 mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                            {s.description}
                          </p>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Projection */}
        <div>
          {!useSliders && !selected ? (
            <div className="tc-surface-readable flex flex-col items-center justify-center py-16 text-center">
              <FlaskConical size={32} className="mb-3" style={{ color: 'var(--accent)' }} />
              <p className="text-sm m-0" style={{ color: 'var(--text-secondary)' }}>
                Select a scenario to view projected body system changes.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="tc-glass p-6">
                <div className="flex items-center gap-3 mb-4">
                  <span
                    className="w-10 h-10 rounded-2xl flex items-center justify-center"
                    style={{ background: 'var(--navy-pill)', color: '#FFFFFF' }}
                  >
                    {useSliders ? (
                      <FlaskConical size={18} strokeWidth={1.7} />
                    ) : (
                      selected && <selected.Icon size={18} strokeWidth={1.7} />
                    )}
                  </span>
                  <div>
                    <h2 className="tc-section-title">
                      {useSliders
                        ? `${sleepHours.toFixed(1)}h sleep, ${waterLiters.toFixed(1)}L water`
                        : selected?.name}
                    </h2>
                    <p className="tc-caption m-0">Smoothly transitioning projected status</p>
                  </div>
                </div>

                <BodyDiagram
                  statuses={activeDiagramStatuses}
                  restingHR={sleepHours < 5.5 ? 84 : 74}
                  compact
                />
              </div>

              {!useSliders && selected && (
                <>
                  <div className="tc-surface-readable">
                    <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                      Projected impacts
                    </h3>
                    <div className="space-y-2.5">
                      {Object.entries(selected.projectedChanges).map(([system, change]) => {
                        const st = badgeStyle(change.status);
                        return (
                          <div key={system} className="flex items-start gap-3">
                            <span
                              className="text-xs font-medium px-2.5 py-0.5 rounded-full capitalize shrink-0 mt-0.5"
                              style={{ background: st.bg, color: st.color }}
                            >
                              {system}
                            </span>
                            <p className="text-sm m-0" style={{ color: 'var(--text-secondary)' }}>
                              {change.reason}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="tc-surface-readable">
                    <h3 className="text-sm font-semibold mb-2.5" style={{ color: 'var(--text-primary)' }}>
                      What you can do instead
                    </h3>
                    <div className="space-y-2">
                      {selected.tips.map((tip, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 text-sm"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <ArrowRight size={15} style={{ color: 'var(--accent)', marginTop: 3, flexShrink: 0 }} />
                          <span>{tip}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
