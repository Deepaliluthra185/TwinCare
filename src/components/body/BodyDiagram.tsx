'use client';

import React, { useState } from 'react';
import { SystemName, SystemStatus, SystemStatusMap } from '@/types';

interface Props {
  statuses: Partial<SystemStatusMap>;
  onSelectSystem?: (system: SystemName) => void;
  selectedSystem?: SystemName | null;
  highlightedSystems?: SystemName[];
}

const STATUS_COLOR: Record<SystemStatus, string> = {
  normal:    '#3FB68B',
  mild:      '#E0A93B',
  attention: '#E5534B',
};

const STATUS_LABEL: Record<SystemStatus, string> = {
  normal:    'Normal',
  mild:      'Mild concern',
  attention: 'Needs attention',
};

type SystemDef = {
  label: string;
  shortLabel: string;
  anchorX: number;
  anchorY: number;
  labelSide: 'left' | 'right';
  targetX: number;
};

// Precisely calculated leader anchors and left/right margin targets (viewBox: 320 x 530)
const SYSTEMS: Record<SystemName, SystemDef> = {
  nervous: {
    label: 'Brain & nervous',
    shortLabel: 'Brain & nervous',
    anchorX: 160,
    anchorY: 48,
    labelSide: 'left',
    targetX: 92,
  },
  endocrine: {
    label: 'Endocrine',
    shortLabel: 'Endocrine',
    anchorX: 160,
    anchorY: 92,
    labelSide: 'left',
    targetX: 92,
  },
  circulatory: {
    label: 'Heart & blood',
    shortLabel: 'Heart & blood',
    anchorX: 164,
    anchorY: 156,
    labelSide: 'left',
    targetX: 92,
  },
  immune: {
    label: 'Immune system',
    shortLabel: 'Immune system',
    anchorX: 138,
    anchorY: 180,
    labelSide: 'left',
    targetX: 92,
  },
  respiratory: {
    label: 'Lungs',
    shortLabel: 'Lungs & airway',
    anchorX: 140,
    anchorY: 144,
    labelSide: 'right',
    targetX: 228,
  },
  digestive: {
    label: 'Digestive',
    shortLabel: 'Digestive tract',
    anchorX: 164,
    anchorY: 202,
    labelSide: 'right',
    targetX: 228,
  },
  urinary: {
    label: 'Kidneys & urinary',
    shortLabel: 'Kidneys & urinary',
    anchorX: 144,
    anchorY: 228,
    labelSide: 'right',
    targetX: 228,
  },
  musculoskeletal: {
    label: 'Muscles & bones',
    shortLabel: 'Muscles & bones',
    anchorX: 184,
    anchorY: 254,
    labelSide: 'right',
    targetX: 228,
  },
  skin: {
    label: 'Skin',
    shortLabel: 'Skin & barrier',
    anchorX: 196,
    anchorY: 310,
    labelSide: 'right',
    targetX: 228,
  },
};

/**
 * Anatomical Single-Path Silhouette
 * Continuous bezier curve of human figure in anatomical standing position.
 * Proportions: 7.5 heads, natural shoulder girdle, waist narrowing, hips,
 * contoured limbs with hands and feet.
 */
const SILHOUETTE_PATH = [
  'M 160 20',
  // Cranium Right
  'C 173 20 180 32 180 46',
  'C 180 60 175 72 171 82',
  'C 170 86 170 90 173 94',
  // Right Neck & Shoulder (Trapezius)
  'C 177 98 188 104 200 110',
  'C 210 115 218 120 221 126',
  // Right Deltoid & Outer Upper Arm
  'C 224 133 224 146 222 165',
  'C 220 184 219 202 221 216',
  // Right Forearm & Wrist
  'C 222 225 225 240 226 254',
  'C 227 262 228 270 225 277',
  'C 223 283 220 288 217 296',
  'C 215 301 213 304 210 304',
  'C 207 304 207 299 208 292',
  'C 210 283 210 274 209 265',
  // Inner Arm to Axilla
  'C 207 250 205 236 205 222',
  'C 205 208 206 195 207 184',
  'C 202 178 198 178 195 186',
  // Right Thorax & Waist
  'C 192 194 189 204 187 214',
  // Right Hip & Lateral Thigh
  'C 185 224 187 236 191 248',
  'C 195 260 196 272 194 286',
  'C 192 300 187 322 183 348',
  'C 179 374 177 394 177 410',
  // Right Knee & Calf
  'C 177 420 178 428 178 436',
  'C 178 446 177 462 176 476',
  // Right Ankle & Foot
  'C 175 486 177 494 179 502',
  'C 181 510 179 515 174 515',
  'C 168 515 165 510 165 504',
  'C 165 496 167 488 168 478',
  // Inner Right Leg to Perineum
  'C 169 464 169 448 168 436',
  'C 167 426 166 416 166 406',
  'C 166 388 165 364 164 338',
  'C 163 316 162 298 160 286',
  // Perineum to Inner Left Leg
  'C 158 298 157 316 156 338',
  'C 155 364 154 388 154 406',
  'C 154 416 153 426 152 436',
  'C 151 448 151 464 152 478',
  // Left Foot & Ankle
  'C 153 488 155 496 155 504',
  'C 155 510 152 515 146 515',
  'C 141 515 139 510 141 502',
  'C 143 494 145 486 144 476',
  // Lateral Left Calf & Knee
  'C 143 462 142 446 142 436',
  'C 142 428 143 420 143 410',
  // Lateral Left Thigh & Hip
  'C 143 394 141 374 137 348',
  'C 133 322 128 300 126 286',
  'C 124 272 125 260 129 248',
  'C 133 236 135 224 133 214',
  // Left Flank to Axilla
  'C 131 204 128 194 125 186',
  'C 122 178 118 178 113 184',
  // Left Inner Arm to Hand
  'C 114 195 115 208 115 222',
  'C 115 236 113 250 111 265',
  'C 110 274 110 283 112 292',
  'C 113 299 113 304 110 304',
  'C 107 304 105 301 103 296',
  'C 100 288 97 283 95 277',
  // Left Outer Forearm & Elbow
  'C 92 270 93 262 94 254',
  'C 95 240 98 225 99 216',
  'C 101 202 100 184 98 165',
  'C 96 146 96 133 99 126',
  // Left Shoulder to Neck
  'C 102 120 110 115 120 110',
  'C 132 104 143 98 147 94',
  // Left Neck & Cranium
  'C 150 90 150 86 149 82',
  'C 145 72 140 60 140 46',
  'C 140 32 147 20 160 20',
  'Z'
].join(' ');

export default function BodyDiagram({
  statuses,
  onSelectSystem,
  selectedSystem,
  highlightedSystems = [],
}: Props) {
  const [hoveredSystem, setHoveredSystem] = useState<SystemName | null>(null);

  const getSystemStatus = (sys: SystemName): SystemStatus => {
    return statuses[sys] || 'normal';
  };

  const isHighlighted = (sys: SystemName) => highlightedSystems.includes(sys);
  const isSelected = (sys: SystemName) => selectedSystem === sys;

  /**
   * Determine opacity and color for each organ layer:
   * - If a system is selected: selected gets 1.0 (highlighted), all others stay at 0.20
   * - If no system is selected: all organs display at calm default opacity (0.55),
   *   with flagged organs clearly visible.
   */
  const getRenderState = (sys: SystemName) => {
    const status = getSystemStatus(sys);
    const color = isHighlighted(sys) ? '#6366f1' : STATUS_COLOR[status];
    const sel = isSelected(sys);
    const hov = hoveredSystem === sys;

    let opacity: number;
    if (selectedSystem) {
      opacity = sel ? 1.0 : (hov ? 0.45 : 0.20);
    } else {
      if (status !== 'normal') {
        opacity = hov ? 1.0 : 0.85;
      } else {
        opacity = hov ? 0.90 : 0.55;
      }
    }

    return {
      color,
      opacity,
      isSelected: sel,
      isHovered: hov,
      status,
    };
  };

  const handleOrganClick = (sys: SystemName, e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectSystem?.(selectedSystem === sys ? (null as unknown as SystemName) : sys);
  };

  const selectedDef = selectedSystem ? SYSTEMS[selectedSystem] : null;
  const activeHoverDef = hoveredSystem ? SYSTEMS[hoveredSystem] : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', userSelect: 'none', width: '100%', position: 'relative' }}>
      <svg
        viewBox="0 0 320 480"
        style={{ width: '100%', maxWidth: 280, height: 'auto', maxHeight: 440, overflow: 'visible' }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="clinical-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* ── 1. Single-Path Anatomical Human Silhouette Backdrop ── */}
        <path
          d={SILHOUETTE_PATH}
          fill="var(--raised)"
          fillOpacity={selectedSystem === 'skin' ? 0.25 : 0.45}
          stroke={selectedSystem === 'skin' ? STATUS_COLOR[getSystemStatus('skin')] : 'var(--border)'}
          strokeWidth={selectedSystem === 'skin' ? 2 : 1.5}
          style={{
            cursor: 'pointer',
            transition: 'stroke 180ms ease, stroke-width 180ms ease, fill-opacity 180ms ease',
          }}
          onClick={(e) => handleOrganClick('skin', e)}
          onMouseEnter={() => setHoveredSystem('skin')}
          onMouseLeave={() => setHoveredSystem(null)}
        />

        {/* ── 2. Anatomical Skeletal Guide Lines (Musculoskeletal) ── */}
        <g
          style={{
            opacity: getRenderState('musculoskeletal').opacity,
            cursor: 'pointer',
            transition: 'opacity 200ms ease',
          }}
          onClick={(e) => handleOrganClick('musculoskeletal', e)}
          onMouseEnter={() => setHoveredSystem('musculoskeletal')}
          onMouseLeave={() => setHoveredSystem(null)}
        >
          {/* Clavicles */}
          <path d="M 124 114 Q 142 110 160 112 Q 178 110 196 114" fill="none" stroke={getRenderState('musculoskeletal').color} strokeWidth="1.2" strokeLinecap="round" />
          {/* Sternum */}
          <line x1="160" y1="116" x2="160" y2="168" stroke={getRenderState('musculoskeletal').color} strokeWidth="1.5" strokeLinecap="round" />
          {/* Rib Cage Contours */}
          <path d="M 134 136 Q 147 132 160 134 Q 173 132 186 136" fill="none" stroke={getRenderState('musculoskeletal').color} strokeWidth="1" strokeDasharray="3 2" />
          <path d="M 130 148 Q 145 144 160 146 Q 175 144 190 148" fill="none" stroke={getRenderState('musculoskeletal').color} strokeWidth="1" strokeDasharray="3 2" />
          <path d="M 132 160 Q 146 156 160 158 Q 174 156 188 160" fill="none" stroke={getRenderState('musculoskeletal').color} strokeWidth="1" strokeDasharray="3 2" />
          <path d="M 138 174 Q 149 170 160 172 Q 171 170 182 174" fill="none" stroke={getRenderState('musculoskeletal').color} strokeWidth="1" strokeDasharray="3 2" />
          {/* Spine Dots */}
          {[180, 192, 204, 216, 228, 240, 252].map((y, i) => (
            <circle key={i} cx="160" cy={y} r="1.5" fill={getRenderState('musculoskeletal').color} opacity="0.6" />
          ))}
          {/* Pelvis Crest Arcs */}
          <path d="M 132 250 Q 146 242 160 252 Q 174 242 188 250" fill="none" stroke={getRenderState('musculoskeletal').color} strokeWidth="1.2" />
          <path d="M 136 266 Q 148 274 160 270 Q 172 274 184 266" fill="none" stroke={getRenderState('musculoskeletal').color} strokeWidth="1" />
          {/* Limb structural axes */}
          <line x1="147" y1="300" x2="147" y2="400" stroke={getRenderState('musculoskeletal').color} strokeWidth="1" strokeDasharray="4 3" opacity="0.4" />
          <line x1="173" y1="300" x2="173" y2="400" stroke={getRenderState('musculoskeletal').color} strokeWidth="1" strokeDasharray="4 3" opacity="0.4" />
        </g>

        {/* ── 3. Brain (Nervous System) ── */}
        <g
          style={{
            opacity: getRenderState('nervous').opacity,
            cursor: 'pointer',
            transition: 'opacity 200ms ease',
          }}
          filter={isSelected('nervous') ? 'url(#clinical-glow)' : undefined}
          onClick={(e) => handleOrganClick('nervous', e)}
          onMouseEnter={() => setHoveredSystem('nervous')}
          onMouseLeave={() => setHoveredSystem(null)}
        >
          {/* Left Hemisphere */}
          <path
            d="M 160 30 C 150 30 144 38 144 50 C 144 60 149 68 154 70 C 157 71 159 69 160 67 Z"
            fill={getRenderState('nervous').color}
            stroke={isSelected('nervous') ? '#E8ECF1' : 'none'}
            strokeWidth={isSelected('nervous') ? 1.5 : 0}
          />
          {/* Right Hemisphere */}
          <path
            d="M 160 30 C 170 30 176 38 176 50 C 176 60 171 68 166 70 C 163 71 161 69 160 67 Z"
            fill={getRenderState('nervous').color}
            stroke={isSelected('nervous') ? '#E8ECF1' : 'none'}
            strokeWidth={isSelected('nervous') ? 1.5 : 0}
          />
          {/* Cerebral Sulci lines */}
          <path d="M 150 44 Q 155 46 158 42 M 148 54 Q 154 52 158 56" fill="none" stroke="#0E1116" strokeWidth="1" opacity="0.45" />
          <path d="M 170 44 Q 165 46 162 42 M 172 54 Q 166 52 162 56" fill="none" stroke="#0E1116" strokeWidth="1" opacity="0.45" />
          {/* Cerebellum & Brainstem */}
          <ellipse cx="160" cy="72" rx="6" ry="3" fill={getRenderState('nervous').color} opacity="0.85" />
          <line x1="160" y1="74" x2="160" y2="82" stroke={getRenderState('nervous').color} strokeWidth="2.5" strokeLinecap="round" />
        </g>

        {/* ── 4. Thyroid & Pancreas (Endocrine System) ── */}
        <g
          style={{
            opacity: getRenderState('endocrine').opacity,
            cursor: 'pointer',
            transition: 'opacity 200ms ease',
          }}
          filter={isSelected('endocrine') ? 'url(#clinical-glow)' : undefined}
          onClick={(e) => handleOrganClick('endocrine', e)}
          onMouseEnter={() => setHoveredSystem('endocrine')}
          onMouseLeave={() => setHoveredSystem(null)}
        >
          {/* Butterfly Thyroid Gland */}
          <path
            d="M 155 88 C 152 86 150 90 152 95 C 154 99 157 97 159 93 C 160 92 160 92 161 93 C 163 97 166 99 168 95 C 170 90 168 86 165 88 C 162 89 160 91 160 91 C 160 91 158 89 155 88 Z"
            fill={getRenderState('endocrine').color}
            stroke={isSelected('endocrine') ? '#E8ECF1' : 'none'}
            strokeWidth={isSelected('endocrine') ? 1.5 : 0}
          />
          {/* Pancreatic outline */}
          <path
            d="M 150 216 Q 160 213 172 216 Q 174 220 168 222 Q 158 220 150 216 Z"
            fill={getRenderState('endocrine').color}
            opacity="0.8"
          />
        </g>

        {/* ── 5. Lungs & Airways (Respiratory System) ── */}
        <g
          style={{
            opacity: getRenderState('respiratory').opacity,
            cursor: 'pointer',
            transition: 'opacity 200ms ease',
          }}
          filter={isSelected('respiratory') ? 'url(#clinical-glow)' : undefined}
          onClick={(e) => handleOrganClick('respiratory', e)}
          onMouseEnter={() => setHoveredSystem('respiratory')}
          onMouseLeave={() => setHoveredSystem(null)}
        >
          {/* Trachea */}
          <line x1="160" y1="96" x2="160" y2="128" stroke={getRenderState('respiratory').color} strokeWidth="2" strokeDasharray="1.5 1.5" />
          {/* Right Lung (Anatomical Right, diagram left) */}
          <path
            d="M 154 126 C 146 122 136 128 134 140 C 132 152 134 168 138 174 C 144 176 152 174 154 166 C 155 156 156 138 154 126 Z"
            fill={getRenderState('respiratory').color}
            stroke={isSelected('respiratory') ? '#E8ECF1' : 'none'}
            strokeWidth={isSelected('respiratory') ? 1.5 : 0}
          />
          {/* Left Lung with Cardiac Notch (Anatomical Left, diagram right) */}
          <path
            d="M 166 126 C 174 122 184 128 186 140 C 188 152 186 168 182 174 C 176 176 172 172 170 164 C 168 156 165 146 166 136 Z"
            fill={getRenderState('respiratory').color}
            stroke={isSelected('respiratory') ? '#E8ECF1' : 'none'}
            strokeWidth={isSelected('respiratory') ? 1.5 : 0}
          />
        </g>

        {/* ── 6. Heart & Aorta (Circulatory System) ── */}
        <g
          style={{
            opacity: getRenderState('circulatory').opacity,
            cursor: 'pointer',
            transition: 'opacity 200ms ease',
          }}
          filter={isSelected('circulatory') ? 'url(#clinical-glow)' : undefined}
          onClick={(e) => handleOrganClick('circulatory', e)}
          onMouseEnter={() => setHoveredSystem('circulatory')}
          onMouseLeave={() => setHoveredSystem(null)}
        >
          {/* Aortic Arch */}
          <path d="M 158 138 C 158 132 165 130 167 134 C 169 138 168 144 167 148" fill="none" stroke={getRenderState('circulatory').color} strokeWidth="2.5" strokeLinecap="round" />
          {/* Cardiac Ventricular Mass */}
          <path
            d="M 160 144 C 154 144 150 148 152 154 C 153 162 162 171 164 173 C 166 173 174 162 174 154 C 174 148 168 144 160 144 Z"
            fill={getRenderState('circulatory').color}
            stroke={isSelected('circulatory') ? '#E8ECF1' : 'none'}
            strokeWidth={isSelected('circulatory') ? 1.5 : 0}
          />
          {/* Left Coronary Artery branch */}
          <path d="M 160 149 Q 163 158 165 166" fill="none" stroke="#0E1116" strokeWidth="0.8" opacity="0.6" />
        </g>

        {/* ── 7. Liver & Stomach & Intestines (Digestive System) ── */}
        <g
          style={{
            opacity: getRenderState('digestive').opacity,
            cursor: 'pointer',
            transition: 'opacity 200ms ease',
          }}
          filter={isSelected('digestive') ? 'url(#clinical-glow)' : undefined}
          onClick={(e) => handleOrganClick('digestive', e)}
          onMouseEnter={() => setHoveredSystem('digestive')}
          onMouseLeave={() => setHoveredSystem(null)}
        >
          {/* Liver Wedge (Anatomical Right, diagram left) */}
          <path
            d="M 140 182 C 148 178 158 180 162 186 C 162 195 158 205 150 205 C 142 205 136 195 138 188 Z"
            fill={getRenderState('digestive').color}
            stroke={isSelected('digestive') ? '#E8ECF1' : 'none'}
            strokeWidth={isSelected('digestive') ? 1.5 : 0}
          />
          {/* J-Shaped Stomach (Anatomical Left, diagram right) */}
          <path
            d="M 162 185 C 168 182 178 184 179 192 C 180 202 173 214 165 214 C 158 214 158 206 161 200 C 164 195 163 190 162 185 Z"
            fill={getRenderState('digestive').color}
            stroke={isSelected('digestive') ? '#E8ECF1' : 'none'}
            strokeWidth={isSelected('digestive') ? 1.5 : 0}
            opacity="0.95"
          />
          {/* Colon & Small Intestine Frame */}
          <path
            d="M 144 224 Q 160 220 176 224 Q 179 242 174 256 Q 160 260 146 256 Q 141 242 144 224 Z"
            fill="none"
            stroke={getRenderState('digestive').color}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Intestinal Convolution Curves */}
          <path
            d="M 148 232 Q 160 228 172 232 Q 170 240 160 238 Q 150 240 148 248 Q 160 252 172 248"
            fill="none"
            stroke={getRenderState('digestive').color}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>

        {/* ── 8. Kidneys & Bladder (Urinary System) ── */}
        <g
          style={{
            opacity: getRenderState('urinary').opacity,
            cursor: 'pointer',
            transition: 'opacity 200ms ease',
          }}
          filter={isSelected('urinary') ? 'url(#clinical-glow)' : undefined}
          onClick={(e) => handleOrganClick('urinary', e)}
          onMouseEnter={() => setHoveredSystem('urinary')}
          onMouseLeave={() => setHoveredSystem(null)}
        >
          {/* Right Kidney (Anatomical Right, diagram left - slightly lower) */}
          <path
            d="M 142 222 C 147 222 149 228 147 236 C 145 242 141 242 139 238 C 137 232 138 224 142 222 Z"
            fill={getRenderState('urinary').color}
            stroke={isSelected('urinary') ? '#E8ECF1' : 'none'}
            strokeWidth={isSelected('urinary') ? 1.5 : 0}
          />
          {/* Left Kidney (Anatomical Left, diagram right - slightly higher) */}
          <path
            d="M 178 218 C 182 220 183 228 181 234 C 179 240 175 238 173 234 C 171 226 173 220 178 218 Z"
            fill={getRenderState('urinary').color}
            stroke={isSelected('urinary') ? '#E8ECF1' : 'none'}
            strokeWidth={isSelected('urinary') ? 1.5 : 0}
          />
          {/* Ureters to Urinary Bladder */}
          <path d="M 143 238 Q 152 256 156 274" fill="none" stroke={getRenderState('urinary').color} strokeWidth="1" strokeDasharray="2 2" />
          <path d="M 177 234 Q 168 256 164 274" fill="none" stroke={getRenderState('urinary').color} strokeWidth="1" strokeDasharray="2 2" />
          {/* Bladder */}
          <ellipse cx="160" cy="278" rx="6" ry="4" fill={getRenderState('urinary').color} opacity="0.85" />
        </g>

        {/* ── 9. Lymphatics & Spleen (Immune System) ── */}
        <g
          style={{
            opacity: getRenderState('immune').opacity,
            cursor: 'pointer',
            transition: 'opacity 200ms ease',
          }}
          filter={isSelected('immune') ? 'url(#clinical-glow)' : undefined}
          onClick={(e) => handleOrganClick('immune', e)}
          onMouseEnter={() => setHoveredSystem('immune')}
          onMouseLeave={() => setHoveredSystem(null)}
        >
          {/* Spleen (Left Upper Abdomen) */}
          <ellipse
            cx="178"
            cy="188"
            rx="5"
            ry="7"
            transform="rotate(-20 178 188)"
            fill={getRenderState('immune').color}
            stroke={isSelected('immune') ? '#E8ECF1' : 'none'}
            strokeWidth={isSelected('immune') ? 1.5 : 0}
          />
          {/* Cervical & Axillary Lymph Nodes */}
          {[[154, 98], [166, 98], [128, 142], [192, 142], [148, 276], [172, 276]].map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={2.2}
              fill={getRenderState('immune').color}
              stroke={isSelected('immune') ? '#E8ECF1' : 'none'}
              strokeWidth={0.8}
            />
          ))}
        </g>

        {/* ── 10. Clean Straight Leader Line & 12px Full-Contrast Label for Selected System ONLY ── */}
        {selectedDef && (
          <g style={{ transition: 'opacity 150ms ease' }}>
            {/* Horizontal Straight Leader Line */}
            <line
              x1={selectedDef.anchorX}
              y1={selectedDef.anchorY}
              x2={selectedDef.targetX}
              y2={selectedDef.anchorY}
              stroke="var(--accent)"
              strokeWidth="1.2"
              strokeDasharray="none"
            />
            {/* Small anchor dot on organ */}
            <circle
              cx={selectedDef.anchorX}
              cy={selectedDef.anchorY}
              r="2.5"
              fill="var(--accent)"
            />
            {/* Target pip on label column margin */}
            <circle
              cx={selectedDef.targetX}
              cy={selectedDef.anchorY}
              r="2"
              fill={STATUS_COLOR[getSystemStatus(selectedSystem!)]}
            />
            {/* 12px High-Contrast Full Label */}
            <text
              x={selectedDef.labelSide === 'left' ? selectedDef.targetX - 6 : selectedDef.targetX + 6}
              y={selectedDef.anchorY + 4}
              textAnchor={selectedDef.labelSide === 'left' ? 'end' : 'start'}
              fontSize="12"
              fontWeight={600}
              fill="var(--text-primary)"
              style={{
                fontFamily: 'var(--font-inter, Inter, -apple-system, sans-serif)',
                pointerEvents: 'none',
              }}
            >
              {selectedDef.shortLabel}
            </text>
          </g>
        )}

        {/* ── Hover Tooltip for unselected systems ── */}
        {!selectedSystem && activeHoverDef && (
          <g style={{ pointerEvents: 'none' }}>
            <rect
              x={activeHoverDef.anchorX - 45}
              y={activeHoverDef.anchorY - 26}
              width="90"
              height="20"
              rx="4"
              fill="var(--surface)"
              stroke="var(--border)"
              strokeWidth="1"
            />
            <circle
              cx={activeHoverDef.anchorX - 35}
              cy={activeHoverDef.anchorY - 16}
              r="3"
              fill={STATUS_COLOR[getSystemStatus(hoveredSystem!)]}
            />
            <text
              x={activeHoverDef.anchorX - 26}
              y={activeHoverDef.anchorY - 12}
              fontSize="11"
              fontWeight={500}
              fill="var(--text-primary)"
              style={{ fontFamily: 'var(--font-inter, Inter, sans-serif)' }}
            >
              {activeHoverDef.label}
            </text>
          </g>
        )}
      </svg>

      {/* ── Clinical Legend ── */}
      <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        {(['normal', 'mild', 'attention'] as SystemStatus[]).map((s) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: STATUS_COLOR[s],
                flexShrink: 0,
              }}
            />
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 400 }}>
              {STATUS_LABEL[s]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
