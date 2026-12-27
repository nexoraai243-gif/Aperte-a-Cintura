import type { ExerciseSvgKey } from '../../types';

interface ExerciseSvgProps {
  svgKey: ExerciseSvgKey;
  className?: string;
}

/**
 * Clean minimalist inline SVG posture illustration for each home workout exercise.
 */
export function ExerciseSvg({ svgKey, className = 'h-36 w-full' }: ExerciseSvgProps) {
  const stroke = '#FFFFFF';
  const accent = '#C8102E';
  const mat = '#333333';

  return (
    <svg
      viewBox="0 0 240 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Mat / Floor line */}
      <line x1="24" y1="108" x2="216" y2="108" stroke={mat} strokeWidth="3" strokeLinecap="round" />

      {svgKey === 'squat' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="122" cy="30" r="8" stroke={stroke} strokeWidth="2.8" />
          <path d="M120 38L108 68L130 82L126 106" stroke={stroke} strokeWidth="3" />
          <path d="M116 46L146 50" stroke={accent} strokeWidth="3" />
          <path d="M108 68L92 84L98 106" stroke={stroke} strokeWidth="2.5" opacity="0.6" />
          <path d="M98 70C92 70 86 76 88 82" stroke={accent} strokeWidth="1.5" strokeDasharray="3 3" />
        </g>
      )}

      {svgKey === 'glute-bridge' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="64" cy="94" r="7" stroke={stroke} strokeWidth="2.8" />
          <path d="M72 98L124 68L158 84L166 106" stroke={stroke} strokeWidth="3" />
          <path d="M124 68L154 78" stroke={accent} strokeWidth="2.5" />
          <path d="M78 100L116 104" stroke={stroke} strokeWidth="2.2" opacity="0.7" />
          <path d="M124 54V42M118 48L124 42L130 48" stroke={accent} strokeWidth="2" />
        </g>
      )}

      {svgKey === 'reverse-lunge' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="116" cy="24" r="8" stroke={stroke} strokeWidth="2.8" />
          <path d="M116 32V68" stroke={stroke} strokeWidth="3" />
          <path d="M116 68L142 78L144 106" stroke={stroke} strokeWidth="3" />
          <path d="M116 68L94 94L76 96" stroke={accent} strokeWidth="3" />
          <path d="M116 42L132 54" stroke={stroke} strokeWidth="2.5" />
        </g>
      )}

      {svgKey === 'dead-bug' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="66" cy="92" r="7" stroke={stroke} strokeWidth="2.8" />
          <path d="M74 96H132" stroke={stroke} strokeWidth="3" />
          <path d="M88 96L86 64" stroke={stroke} strokeWidth="2.6" />
          <path d="M88 96L62 76" stroke={accent} strokeWidth="2.6" />
          <path d="M132 96L134 68L154 68" stroke={stroke} strokeWidth="2.6" />
          <path d="M132 96L176 88" stroke={accent} strokeWidth="2.6" />
        </g>
      )}

      {svgKey === 'plank' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="68" cy="70" r="7" stroke={stroke} strokeWidth="2.8" />
          <path d="M76 76L174 96" stroke={stroke} strokeWidth="3.2" />
          <path d="M82 78V104H64" stroke={stroke} strokeWidth="2.8" />
          <path d="M174 96L176 106" stroke={stroke} strokeWidth="2.8" />
          <line x1="94" y1="84" x2="152" y2="95" stroke={accent} strokeWidth="2.2" />
        </g>
      )}

      {svgKey === 'pushup' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="66" cy="60" r="7" stroke={stroke} strokeWidth="2.8" />
          <path d="M74 66L174 96" stroke={stroke} strokeWidth="3.2" />
          <path d="M86 70L80 106" stroke={accent} strokeWidth="3" />
          <path d="M174 96L178 106" stroke={stroke} strokeWidth="2.8" />
        </g>
      )}

      {svgKey === 'backpack-row' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="144" cy="36" r="8" stroke={stroke} strokeWidth="2.8" />
          <path d="M138 44L108 66L114 106" stroke={stroke} strokeWidth="3" />
          <path d="M108 66L92 84L96 106" stroke={stroke} strokeWidth="2.4" opacity="0.6" />
          <path d="M130 50L138 78" stroke={stroke} strokeWidth="2.6" />
          <rect x="128" y="76" width="22" height="18" rx="4" stroke={accent} strokeWidth="2.4" fill="#C8102E22" />
        </g>
      )}

      {svgKey === 'bird-dog' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="102" cy="58" r="7" stroke={stroke} strokeWidth="2.8" />
          <path d="M106 66H146" stroke={stroke} strokeWidth="3" />
          <path d="M108 66V106" stroke={stroke} strokeWidth="2.6" />
          <path d="M142 66V106" stroke={stroke} strokeWidth="2.6" opacity="0.6" />
          <path d="M104 66L58 60" stroke={accent} strokeWidth="3" />
          <path d="M146 66L190 58" stroke={accent} strokeWidth="3" />
        </g>
      )}

      {svgKey === 'overhead-raise' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="120" cy="40" r="8" stroke={stroke} strokeWidth="2.8" />
          <path d="M120 48V78L108 106M120 78L132 106" stroke={stroke} strokeWidth="3" />
          <path d="M120 54L96 42L96 22M120 54L144 42L144 22" stroke={accent} strokeWidth="2.8" />
          <circle cx="96" cy="18" r="4" fill={accent} />
          <circle cx="144" cy="18" r="4" fill={accent} />
        </g>
      )}

      {svgKey === 'side-plank' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="72" cy="60" r="7" stroke={stroke} strokeWidth="2.8" />
          <path d="M78 68L172 96" stroke={stroke} strokeWidth="3.2" />
          <path d="M84 70V104H68" stroke={stroke} strokeWidth="2.8" />
          <path d="M116 78L116 48" stroke={accent} strokeWidth="2.6" />
          <path d="M114 94V84" stroke={accent} strokeWidth="1.8" strokeDasharray="2 2" />
        </g>
      )}

      {svgKey === 'march' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="120" cy="24" r="8" stroke={stroke} strokeWidth="2.8" />
          <path d="M120 32V68L112 106" stroke={stroke} strokeWidth="3" />
          <path d="M120 68L142 68L146 92" stroke={accent} strokeWidth="3" />
          <path d="M120 44L98 54L94 40M120 44L140 50" stroke={stroke} strokeWidth="2.6" />
        </g>
      )}

      {svgKey === 'sit-to-stand' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M68 62V106M68 78H96V106" stroke="#666666" strokeWidth="2.8" />
          <circle cx="112" cy="30" r="8" stroke={stroke} strokeWidth="2.8" />
          <path d="M108 38L96 72L126 78L124 106" stroke={stroke} strokeWidth="3" />
          <path d="M108 46L138 48" stroke={accent} strokeWidth="2.6" />
          <path d="M120 42V26M114 32L120 26L126 32" stroke={accent} strokeWidth="2" />
        </g>
      )}

      {svgKey === 'step-up' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect x="132" y="88" width="52" height="18" rx="2" stroke="#666666" strokeWidth="2.4" fill="#2A2A2A" />
          <circle cx="116" cy="24" r="8" stroke={stroke} strokeWidth="2.8" />
          <path d="M116 32V68L102 106" stroke={stroke} strokeWidth="3" />
          <path d="M116 68L148 68L150 88" stroke={accent} strokeWidth="3" />
          <path d="M116 44L134 52" stroke={stroke} strokeWidth="2.5" />
        </g>
      )}

      {svgKey === 'dance' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="122" cy="24" r="8" stroke={stroke} strokeWidth="2.8" />
          <path d="M120 32L116 68L100 106M116 68L138 86L132 106" stroke={stroke} strokeWidth="3" />
          <path d="M120 44L90 32M120 44L150 30" stroke={accent} strokeWidth="2.8" />
          <path d="M74 36C74 28 82 28 82 28" stroke={accent} strokeWidth="1.8" opacity="0.8" />
          <path d="M162 38C166 32 162 24 156 24" stroke={accent} strokeWidth="1.8" opacity="0.8" />
        </g>
      )}
    </svg>
  );
}
