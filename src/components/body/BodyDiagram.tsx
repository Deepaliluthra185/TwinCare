'use client';

import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SystemName, SystemStatus, SystemStatusMap } from '@/types';

interface Props {
  statuses: Partial<SystemStatusMap>;
  onSelectSystem?: (system: SystemName) => void;
  selectedSystem?: SystemName | null;
  hoveredSystem?: SystemName | null;
  highlightedSystems?: SystemName[];
  restingHR?: number;
  rippleSystem?: SystemName | null;
  compact?: boolean;
}

const STATUS_COLOR: Record<SystemStatus, string> = {
  normal: '#16A34A',
  mild: '#D97706',
  attention: '#DC2626',
};

const STATUS_LABEL: Record<SystemStatus, string> = {
  normal: 'Normal',
  mild: 'Mild concern',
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

const SYSTEMS: Record<SystemName, SystemDef> = {
  nervous: {
    label: 'Brain and nervous',
    shortLabel: 'Brain & nervous',
    anchorX: 160,
    anchorY: 48,
    labelSide: 'left',
    targetX: 88,
  },
  endocrine: {
    label: 'Endocrine',
    shortLabel: 'Endocrine',
    anchorX: 160,
    anchorY: 92,
    labelSide: 'left',
    targetX: 88,
  },
  circulatory: {
    label: 'Heart and blood',
    shortLabel: 'Heart & blood',
    anchorX: 164,
    anchorY: 156,
    labelSide: 'left',
    targetX: 88,
  },
  immune: {
    label: 'Immune system',
    shortLabel: 'Immune system',
    anchorX: 138,
    anchorY: 180,
    labelSide: 'left',
    targetX: 88,
  },
  respiratory: {
    label: 'Respiratory',
    shortLabel: 'Lungs',
    anchorX: 140,
    anchorY: 144,
    labelSide: 'right',
    targetX: 232,
  },
  digestive: {
    label: 'Digestive',
    shortLabel: 'Digestive',
    anchorX: 164,
    anchorY: 202,
    labelSide: 'right',
    targetX: 232,
  },
  urinary: {
    label: 'Kidneys and urinary',
    shortLabel: 'Kidneys',
    anchorX: 144,
    anchorY: 228,
    labelSide: 'right',
    targetX: 232,
  },
  musculoskeletal: {
    label: 'Muscles and bones',
    shortLabel: 'Muscles',
    anchorX: 184,
    anchorY: 254,
    labelSide: 'right',
    targetX: 232,
  },
  skin: {
    label: 'Skin',
    shortLabel: 'Skin',
    anchorX: 196,
    anchorY: 310,
    labelSide: 'right',
    targetX: 232,
  },
};

export const SILHOUETTE_PATH = [
  'M 160 20',
  'C 173 20 180 32 180 46',
  'C 180 60 175 72 171 82',
  'C 170 86 170 90 173 94',
  'C 177 98 188 104 200 110',
  'C 210 115 218 120 221 126',
  'C 224 133 224 146 222 165',
  'C 220 184 219 202 221 216',
  'C 222 225 225 240 226 254',
  'C 227 262 228 270 225 277',
  'C 223 283 220 288 217 296',
  'C 215 301 213 304 210 304',
  'C 207 304 207 299 208 292',
  'C 210 283 210 274 209 265',
  'C 207 250 205 236 205 222',
  'C 205 208 206 195 207 184',
  'C 202 178 198 178 195 186',
  'C 192 194 189 204 187 214',
  'C 185 224 187 236 191 248',
  'C 195 260 196 272 194 286',
  'C 192 300 187 322 183 348',
  'C 179 374 177 394 177 410',
  'C 177 420 178 428 178 436',
  'C 178 446 177 462 176 476',
  'C 175 486 177 494 179 502',
  'C 181 510 179 515 174 515',
  'C 168 515 165 510 165 504',
  'C 165 496 167 488 168 478',
  'C 169 464 169 448 168 436',
  'C 167 426 166 416 166 406',
  'C 166 388 165 364 164 338',
  'C 163 316 162 298 160 286',
  'C 158 298 157 316 156 338',
  'C 155 364 154 388 154 406',
  'C 154 416 153 426 152 436',
  'C 151 448 151 464 152 478',
  'C 153 488 155 496 155 504',
  'C 155 510 152 515 146 515',
  'C 141 515 139 510 141 502',
  'C 143 494 145 486 144 476',
  'C 143 462 142 446 142 436',
  'C 142 428 143 420 143 410',
  'C 143 394 141 374 137 348',
  'C 133 322 128 300 126 286',
  'C 124 272 125 260 129 248',
  'C 133 236 135 224 133 214',
  'C 131 204 128 194 125 186',
  'C 122 178 118 178 113 184',
  'C 114 195 115 208 115 222',
  'C 115 236 113 250 111 265',
  'C 110 274 110 283 112 292',
  'C 113 299 113 304 110 304',
  'C 107 304 105 301 103 296',
  'C 100 288 97 283 95 277',
  'C 92 270 93 262 94 254',
  'C 95 240 98 225 99 216',
  'C 101 202 100 184 98 165',
  'C 96 146 96 133 99 126',
  'C 102 120 110 115 120 110',
  'C 132 104 143 98 147 94',
  'C 150 90 150 86 149 82',
  'C 145 72 140 60 140 46',
  'C 140 32 147 20 160 20',
  'Z',
].join(' ');

const colorTransition = {
  transition: 'fill 600ms ease, stroke 600ms ease',
};

export default function BodyDiagram({
  statuses,
  onSelectSystem,
  selectedSystem,
  hoveredSystem: externalHover = null,
  highlightedSystems = [],
  restingHR = 74,
  rippleSystem = null,
  compact = false,
}: Props) {
  const [internalHover, setInternalHover] = useState<SystemName | null>(null);
  const prefersReduced = useReducedMotion();
  const activeHover = externalHover ?? internalHover;

  const hrDuration = `${(60 / Math.max(40, Math.min(180, restingHR || 74))).toFixed(2)}s`;

  const getSystemStatus = (sys: SystemName): SystemStatus => statuses[sys] || 'normal';
  const isHighlighted = (sys: SystemName) => highlightedSystems.includes(sys);
  const isSelected = (sys: SystemName) => selectedSystem === sys;

  const getRenderState = (sys: SystemName) => {
    const status = getSystemStatus(sys);
    const color = isHighlighted(sys) ? '#2F5BEA' : STATUS_COLOR[status];
    const sel = isSelected(sys);
    const hov = activeHover === sys;

    let opacity: number;
    if (selectedSystem) {
      opacity = sel ? 1.0 : hov ? 0.65 : 0.24;
    } else {
      opacity = status !== 'normal' ? (hov ? 1.0 : 0.88) : hov ? 0.92 : 0.56;
    }

    return {
      color,
      opacity,
      isSelected: sel,
      isHovered: hov,
      isFlagged: status !== 'normal',
      status,
    };
  };

  const handleOrganClick = (sys: SystemName, e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectSystem?.(selectedSystem === sys ? (null as unknown as SystemName) : sys);
  };

  const organTransition = (idx: number) => ({
    opacity: { duration: 0.32, delay: prefersReduced ? 0 : 0.35 + idx * 0.055, ease: 'easeOut' as const },
  });

  const selectedDef = selectedSystem ? SYSTEMS[selectedSystem] : null;
  const hoverDef = !selectedSystem && activeHover ? SYSTEMS[activeHover] : null;
  const rippleDef = rippleSystem ? SYSTEMS[rippleSystem] : null;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
        width: '100%',
        height: '100%',
        position: 'relative',
      }}
    >
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          minHeight: compact ? 320 : 410,
        }}
      >
        <svg
          viewBox="0 0 320 530"
          style={{
            width: '100%',
            maxWidth: compact ? 250 : 310,
            height: compact ? 360 : 455,
            overflow: 'visible',
          }}
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Interactive human body systems diagram"
        >
          {/* 1. Single-Path Anatomical Silhouette — stroke draws in over 1.2s on mount */}
          <motion.path
            d={SILHOUETTE_PATH}
            initial={prefersReduced ? { opacity: 1 } : { fillOpacity: 0, pathLength: 0 }}
            animate={{
              fillOpacity: selectedSystem === 'skin' ? 0.16 : 0.08,
              pathLength: 1,
            }}
            transition={
              prefersReduced
                ? { duration: 0.2 }
                : {
                    pathLength: { duration: 1.2, ease: 'easeInOut' },
                    fillOpacity: { duration: 0.6, delay: 0.55 },
                  }
            }
            fill={selectedSystem === 'skin' ? STATUS_COLOR[getSystemStatus('skin')] : '#2F5BEA'}
            stroke={
              selectedSystem === 'skin'
                ? STATUS_COLOR[getSystemStatus('skin')]
                : 'rgba(20, 24, 43, 0.34)'
            }
            strokeWidth={selectedSystem === 'skin' ? 2.2 : 1.6}
            style={{ cursor: 'pointer', ...colorTransition }}
            onClick={(e) => handleOrganClick('skin', e)}
            onMouseEnter={() => setInternalHover('skin')}
            onMouseLeave={() => setInternalHover(null)}
          />

          {/* 2. Skeletal guide lines (Musculoskeletal) */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: getRenderState('musculoskeletal').opacity }}
            transition={organTransition(0)}
            style={{ cursor: 'pointer' }}
            onClick={(e) => handleOrganClick('musculoskeletal', e)}
            onMouseEnter={() => setInternalHover('musculoskeletal')}
            onMouseLeave={() => setInternalHover(null)}
          >
            <path d="M 124 114 Q 142 110 160 112 Q 178 110 196 114" fill="none" stroke={getRenderState('musculoskeletal').color} strokeWidth="1.2" strokeLinecap="round" style={colorTransition} />
            <line x1="160" y1="116" x2="160" y2="168" stroke={getRenderState('musculoskeletal').color} strokeWidth="1.5" strokeLinecap="round" style={colorTransition} />
            <path d="M 134 136 Q 147 132 160 134 Q 173 132 186 136" fill="none" stroke={getRenderState('musculoskeletal').color} strokeWidth="1" strokeDasharray="3 2" style={colorTransition} />
            <path d="M 130 148 Q 145 144 160 146 Q 175 144 190 148" fill="none" stroke={getRenderState('musculoskeletal').color} strokeWidth="1" strokeDasharray="3 2" style={colorTransition} />
            <path d="M 132 160 Q 146 156 160 158 Q 174 156 188 160" fill="none" stroke={getRenderState('musculoskeletal').color} strokeWidth="1" strokeDasharray="3 2" style={colorTransition} />
            <path d="M 138 174 Q 149 170 160 172 Q 171 170 182 174" fill="none" stroke={getRenderState('musculoskeletal').color} strokeWidth="1" strokeDasharray="3 2" style={colorTransition} />
            {[180, 192, 204, 216, 228, 240, 252].map((y, i) => (
              <circle key={i} cx="160" cy={y} r="1.5" fill={getRenderState('musculoskeletal').color} opacity="0.6" style={colorTransition} />
            ))}
            <path d="M 132 250 Q 146 242 160 252 Q 174 242 188 250" fill="none" stroke={getRenderState('musculoskeletal').color} strokeWidth="1.2" style={colorTransition} />
            <path d="M 136 266 Q 148 274 160 270 Q 172 274 184 266" fill="none" stroke={getRenderState('musculoskeletal').color} strokeWidth="1" style={colorTransition} />
            <line x1="147" y1="300" x2="147" y2="400" stroke={getRenderState('musculoskeletal').color} strokeWidth="1" strokeDasharray="4 3" opacity="0.45" style={colorTransition} />
            <line x1="173" y1="300" x2="173" y2="400" stroke={getRenderState('musculoskeletal').color} strokeWidth="1" strokeDasharray="4 3" opacity="0.45" style={colorTransition} />
          </motion.g>

          {/* 3. Brain (Nervous) */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: getRenderState('nervous').opacity }}
            transition={organTransition(1)}
            style={{ cursor: 'pointer' }}
            onClick={(e) => handleOrganClick('nervous', e)}
            onMouseEnter={() => setInternalHover('nervous')}
            onMouseLeave={() => setInternalHover(null)}
          >
            <g className={getRenderState('nervous').isFlagged ? 'tc-organ-breathe' : ''}>
              <path
                d="M 160 30 C 150 30 144 38 144 50 C 144 60 149 68 154 70 C 157 71 159 69 160 67 Z"
                fill={getRenderState('nervous').color}
                stroke={isSelected('nervous') ? '#14182B' : 'none'}
                strokeWidth={isSelected('nervous') ? 1.5 : 0}
                style={colorTransition}
              />
              <path
                d="M 160 30 C 170 30 176 38 176 50 C 176 60 171 68 166 70 C 163 71 161 69 160 67 Z"
                fill={getRenderState('nervous').color}
                stroke={isSelected('nervous') ? '#14182B' : 'none'}
                strokeWidth={isSelected('nervous') ? 1.5 : 0}
                style={colorTransition}
              />
              <path d="M 150 44 Q 155 46 158 42 M 148 54 Q 154 52 158 56" fill="none" stroke="#FFFFFF" strokeWidth="1" opacity="0.65" />
              <path d="M 170 44 Q 165 46 162 42 M 172 54 Q 166 52 162 56" fill="none" stroke="#FFFFFF" strokeWidth="1" opacity="0.65" />
              <ellipse cx="160" cy="72" rx="6" ry="3" fill={getRenderState('nervous').color} opacity="0.88" style={colorTransition} />
              <line x1="160" y1="74" x2="160" y2="82" stroke={getRenderState('nervous').color} strokeWidth="2.5" strokeLinecap="round" style={colorTransition} />
            </g>
          </motion.g>

          {/* 4. Thyroid & Pancreas (Endocrine) */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: getRenderState('endocrine').opacity }}
            transition={organTransition(2)}
            style={{ cursor: 'pointer' }}
            onClick={(e) => handleOrganClick('endocrine', e)}
            onMouseEnter={() => setInternalHover('endocrine')}
            onMouseLeave={() => setInternalHover(null)}
          >
            <g className={getRenderState('endocrine').isFlagged ? 'tc-organ-breathe' : ''}>
              <path
                d="M 155 88 C 152 86 150 90 152 95 C 154 99 157 97 159 93 C 160 92 160 92 161 93 C 163 97 166 99 168 95 C 170 90 168 86 165 88 C 162 89 160 91 160 91 C 160 91 158 89 155 88 Z"
                fill={getRenderState('endocrine').color}
                stroke={isSelected('endocrine') ? '#14182B' : 'none'}
                strokeWidth={isSelected('endocrine') ? 1.5 : 0}
                style={colorTransition}
              />
              <path
                d="M 150 216 Q 160 213 172 216 Q 174 220 168 222 Q 158 220 150 216 Z"
                fill={getRenderState('endocrine').color}
                opacity="0.82"
                style={colorTransition}
              />
            </g>
          </motion.g>

          {/* 5. Lungs (Respiratory — gentle 4s expand/contract) */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: getRenderState('respiratory').opacity }}
            transition={organTransition(3)}
            style={{ cursor: 'pointer' }}
            onClick={(e) => handleOrganClick('respiratory', e)}
            onMouseEnter={() => setInternalHover('respiratory')}
            onMouseLeave={() => setInternalHover(null)}
          >
            <line x1="160" y1="96" x2="160" y2="128" stroke={getRenderState('respiratory').color} strokeWidth="2" strokeDasharray="1.5 1.5" style={colorTransition} />
            <g className={`tc-lung-breath ${getRenderState('respiratory').isFlagged ? 'tc-organ-breathe' : ''}`}>
              <path
                d="M 154 126 C 146 122 136 128 134 140 C 132 152 134 168 138 174 C 144 176 152 174 154 166 C 155 156 156 138 154 126 Z"
                fill={getRenderState('respiratory').color}
                stroke={isSelected('respiratory') ? '#14182B' : 'none'}
                strokeWidth={isSelected('respiratory') ? 1.5 : 0}
                style={colorTransition}
              />
              <path
                d="M 166 126 C 174 122 184 128 186 140 C 188 152 186 168 182 174 C 176 176 172 172 170 164 C 168 156 165 146 166 136 Z"
                fill={getRenderState('respiratory').color}
                stroke={isSelected('respiratory') ? '#14182B' : 'none'}
                strokeWidth={isSelected('respiratory') ? 1.5 : 0}
                style={colorTransition}
              />
            </g>
          </motion.g>

          {/* 6. Heart (Circulatory — soft lub-dub paced by 60 / restingHR seconds) */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: getRenderState('circulatory').opacity }}
            transition={organTransition(4)}
            style={{ cursor: 'pointer' }}
            onClick={(e) => handleOrganClick('circulatory', e)}
            onMouseEnter={() => setInternalHover('circulatory')}
            onMouseLeave={() => setInternalHover(null)}
          >
            <g
              className={`tc-heart-beat ${getRenderState('circulatory').isFlagged ? 'tc-organ-breathe' : ''}`}
              style={{ ['--hr-duration' as string]: hrDuration }}
            >
              <path
                d="M 158 138 C 158 132 165 130 167 134 C 169 138 168 144 167 148"
                fill="none"
                stroke={getRenderState('circulatory').color}
                strokeWidth="2.5"
                strokeLinecap="round"
                style={colorTransition}
              />
              <path
                d="M 160 144 C 154 144 150 148 152 154 C 153 162 162 171 164 173 C 166 173 174 162 174 154 C 174 148 168 144 160 144 Z"
                fill={getRenderState('circulatory').color}
                stroke={isSelected('circulatory') ? '#14182B' : 'none'}
                strokeWidth={isSelected('circulatory') ? 1.6 : 0}
                style={colorTransition}
              />
              <path d="M 160 149 Q 163 158 165 166" fill="none" stroke="#FFFFFF" strokeWidth="0.9" opacity="0.7" />
            </g>
          </motion.g>

          {/* 7. Liver, Stomach, Intestines (Digestive) */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: getRenderState('digestive').opacity }}
            transition={organTransition(5)}
            style={{ cursor: 'pointer' }}
            onClick={(e) => handleOrganClick('digestive', e)}
            onMouseEnter={() => setInternalHover('digestive')}
            onMouseLeave={() => setInternalHover(null)}
          >
            <g className={getRenderState('digestive').isFlagged ? 'tc-organ-breathe' : ''}>
              <path
                d="M 140 182 C 148 178 158 180 162 186 C 162 195 158 205 150 205 C 142 205 136 195 138 188 Z"
                fill={getRenderState('digestive').color}
                stroke={isSelected('digestive') ? '#14182B' : 'none'}
                strokeWidth={isSelected('digestive') ? 1.5 : 0}
                style={colorTransition}
              />
              <path
                d="M 162 185 C 168 182 178 184 179 192 C 180 202 173 214 165 214 C 158 214 158 206 161 200 C 164 195 163 190 162 185 Z"
                fill={getRenderState('digestive').color}
                stroke={isSelected('digestive') ? '#14182B' : 'none'}
                strokeWidth={isSelected('digestive') ? 1.5 : 0}
                opacity="0.95"
                style={colorTransition}
              />
              <path
                d="M 144 224 Q 160 220 176 224 Q 179 242 174 256 Q 160 260 146 256 Q 141 242 144 224 Z"
                fill="none"
                stroke={getRenderState('digestive').color}
                strokeWidth="2.5"
                strokeLinejoin="round"
                style={colorTransition}
              />
              <path
                d="M 148 232 Q 160 228 172 232 Q 170 240 160 238 Q 150 240 148 248 Q 160 252 172 248"
                fill="none"
                stroke={getRenderState('digestive').color}
                strokeWidth="1.5"
                strokeLinecap="round"
                style={colorTransition}
              />
            </g>
          </motion.g>

          {/* 8. Kidneys & Bladder (Urinary) */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: getRenderState('urinary').opacity }}
            transition={organTransition(6)}
            style={{ cursor: 'pointer' }}
            onClick={(e) => handleOrganClick('urinary', e)}
            onMouseEnter={() => setInternalHover('urinary')}
            onMouseLeave={() => setInternalHover(null)}
          >
            <g className={getRenderState('urinary').isFlagged ? 'tc-organ-breathe' : ''}>
              <path
                d="M 142 222 C 147 222 149 228 147 236 C 145 242 141 242 139 238 C 137 232 138 224 142 222 Z"
                fill={getRenderState('urinary').color}
                stroke={isSelected('urinary') ? '#14182B' : 'none'}
                strokeWidth={isSelected('urinary') ? 1.5 : 0}
                style={colorTransition}
              />
              <path
                d="M 178 218 C 182 220 183 228 181 234 C 179 240 175 238 173 234 C 171 226 173 220 178 218 Z"
                fill={getRenderState('urinary').color}
                stroke={isSelected('urinary') ? '#14182B' : 'none'}
                strokeWidth={isSelected('urinary') ? 1.5 : 0}
                style={colorTransition}
              />
              <path d="M 143 238 Q 152 256 156 274" fill="none" stroke={getRenderState('urinary').color} strokeWidth="1" strokeDasharray="2 2" style={colorTransition} />
              <path d="M 177 234 Q 168 256 164 274" fill="none" stroke={getRenderState('urinary').color} strokeWidth="1" strokeDasharray="2 2" style={colorTransition} />
              <ellipse cx="160" cy="278" rx="6" ry="4" fill={getRenderState('urinary').color} opacity="0.88" style={colorTransition} />
            </g>
          </motion.g>

          {/* 9. Spleen & Lymph Nodes (Immune) */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: getRenderState('immune').opacity }}
            transition={organTransition(7)}
            style={{ cursor: 'pointer' }}
            onClick={(e) => handleOrganClick('immune', e)}
            onMouseEnter={() => setInternalHover('immune')}
            onMouseLeave={() => setInternalHover(null)}
          >
            <g className={getRenderState('immune').isFlagged ? 'tc-organ-breathe' : ''}>
              <ellipse
                cx="178"
                cy="188"
                rx="5"
                ry="7"
                transform="rotate(-20 178 188)"
                fill={getRenderState('immune').color}
                stroke={isSelected('immune') ? '#14182B' : 'none'}
                strokeWidth={isSelected('immune') ? 1.5 : 0}
                style={colorTransition}
              />
              {[
                [154, 98],
                [166, 98],
                [128, 142],
                [192, 142],
                [148, 276],
                [172, 276],
              ].map(([x, y], i) => (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={2.2}
                  fill={getRenderState('immune').color}
                  stroke={isSelected('immune') ? '#14182B' : 'none'}
                  strokeWidth={0.8}
                  style={colorTransition}
                />
              ))}
            </g>
          </motion.g>

          {/* Brief update ripple when a lab report modifies a system */}
          {rippleDef && !prefersReduced && (
            <motion.circle
              key={`ripple-${rippleSystem}`}
              cx={rippleDef.anchorX}
              cy={rippleDef.anchorY}
              r={10}
              fill="none"
              stroke={STATUS_COLOR[getSystemStatus(rippleSystem!)]}
              strokeWidth="2.5"
              initial={{ scale: 0.7, opacity: 0.9 }}
              animate={{ scale: 3.4, opacity: 0 }}
              transition={{ duration: 0.95, ease: 'easeOut' }}
              style={{ transformOrigin: `${rippleDef.anchorX}px ${rippleDef.anchorY}px` }}
            />
          )}

          {/* 10. Animated Leader Line (draws from label to organ via pathLength) */}
          {selectedDef && (
            <g key={`leader-${selectedSystem}`} style={{ pointerEvents: 'none' }}>
              <motion.line
                x1={selectedDef.targetX}
                y1={selectedDef.anchorY}
                x2={selectedDef.anchorX}
                y2={selectedDef.anchorY}
                stroke="var(--accent)"
                strokeWidth="1.5"
                initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.36, ease: 'easeOut' }}
              />
              <motion.circle
                cx={selectedDef.anchorX}
                cy={selectedDef.anchorY}
                r="3"
                fill="var(--accent)"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22, delay: prefersReduced ? 0 : 0.24 }}
              />
              <circle
                cx={selectedDef.targetX}
                cy={selectedDef.anchorY}
                r="3"
                fill={STATUS_COLOR[getSystemStatus(selectedSystem!)]}
              />
              <motion.text
                x={selectedDef.labelSide === 'left' ? selectedDef.targetX - 7 : selectedDef.targetX + 7}
                y={selectedDef.anchorY + 4}
                textAnchor={selectedDef.labelSide === 'left' ? 'end' : 'start'}
                fontSize="12"
                fontWeight={600}
                fill="var(--text-primary)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
                style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
              >
                {selectedDef.shortLabel}
              </motion.text>
            </g>
          )}

          {/* Hover pill tooltip */}
          {hoverDef && (
            <g style={{ pointerEvents: 'none' }}>
              <rect
                x={hoverDef.anchorX - 58}
                y={hoverDef.anchorY - 30}
                width="116"
                height="22"
                rx="11"
                fill="rgba(255,255,255,0.95)"
                stroke="rgba(20,24,43,0.12)"
                strokeWidth="1"
              />
              <circle
                cx={hoverDef.anchorX - 45}
                cy={hoverDef.anchorY - 19}
                r="3"
                fill={STATUS_COLOR[getSystemStatus(activeHover!)]}
              />
              <text
                x={hoverDef.anchorX - 36}
                y={hoverDef.anchorY - 15}
                fontSize="11"
                fontWeight={600}
                fill="var(--text-primary)"
                style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
              >
                {hoverDef.shortLabel}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Single-row Legend beneath the body figure */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'nowrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          marginTop: 8,
          whiteSpace: 'nowrap',
        }}
      >
        {(['normal', 'mild', 'attention'] as SystemStatus[]).map((s) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: STATUS_COLOR[s],
                flexShrink: 0,
              }}
            />
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              {STATUS_LABEL[s]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
