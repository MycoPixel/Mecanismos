import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

const C = { x: 450, y: 230 };
const BOND_LEN = 90;
const BR_NEAR = C.x + BOND_LEN;
const BR_FAR = 800;
// el nucleófilo entra por el hueco libre superior-derecho del tripié de metilos,
// representando el ataque al orbital p perpendicular al plano del carbocatión
const O_FAR_OFF = { dx: 230, dy: -190 };
const O_NEAR_OFF = { dx: 60, dy: -60 };

const ME_OFFSETS = [
  { dx: 0, dy: -60 },
  { dx: -64, dy: 36 },
  { dx: 64, dy: 36 },
];

function spreadOf(t: number): number {
  if (t <= 0.42) return 0.55 + 0.45 * smoothstep(t / 0.42);
  if (t < 0.62) return 1.0;
  return 1.0 - 0.45 * smoothstep((t - 0.62) / 0.38);
}

export function MoleculeView({ t }: MoleculeViewProps) {
  const brProg = smoothstep(clamp(t / 0.42, 0, 1));
  const Brx = lerp(BR_NEAR, BR_FAR, brProg);
  const Bry = C.y;

  const spread = spreadOf(t);
  const mePos = ME_OFFSETS.map((o) => ({
    x: C.x + o.dx * spread * 0.55,
    y: C.y + o.dy,
  }));

  const brDist = Math.hypot(Brx - C.x, Bry - C.y);
  const brBonded = brDist <= BOND_LEN + 8;
  const brChargeOpacity = smoothstep((brProg - 0.55) / 0.4);
  const brBondOpacity = brBonded ? Math.max(0, 1 - brProg * 2.2) : 0;

  const cationOn = smoothstep((t - 0.26) / 0.14) * (1 - smoothstep((t - 0.7) / 0.14));

  const oProg = smoothstep(clamp((t - 0.62) / 0.38, 0, 1));
  const Ox = C.x + lerp(O_FAR_OFF.dx, O_NEAR_OFF.dx, oProg);
  const Oy = C.y + lerp(O_FAR_OFF.dy, O_NEAR_OFF.dy, oProg);
  const oVis = smoothstep((t - 0.5) / 0.12);
  const oChargeOpacity = oVis * (1 - smoothstep((t - 0.8) / 0.16));

  const OHx = Ox + 26;
  const OHy = Oy - 26;

  const towardC = { x: C.x - Ox, y: C.y - Oy };
  const towardLen = Math.hypot(towardC.x, towardC.y) || 1;
  const lpOpacity = oVis * (1 - smoothstep((t - 0.84) / 0.12));

  const oDist = Math.hypot(Ox - C.x, Oy - C.y);
  const oBonded = oDist <= BOND_LEN + 10 && oVis > 0.5;

  const a1Window: [number, number] = [0.05, 0.3];
  const a1prog = clamp((t - a1Window[0]) / (a1Window[1] - a1Window[0]), 0, 1);
  const showArrow1 = t >= a1Window[0] && t < 0.4;

  const a2Window: [number, number] = [0.68, 0.9];
  const a2prog = clamp((t - a2Window[0]) / (a2Window[1] - a2Window[0]), 0, 1);
  const showArrow2 = t >= a2Window[0] && t < 0.98;

  return (
    <svg viewBox="0 0 1215 567" xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
      {/* enlaces */}
      <line x1={C.x} y1={C.y} x2={Brx} y2={Bry} stroke="var(--bond)" strokeWidth={3} opacity={brBondOpacity} />
      {ME_OFFSETS.map((_, i) => (
        <line key={i} x1={C.x} y1={C.y} x2={mePos[i].x} y2={mePos[i].y} stroke="var(--bond)" strokeWidth={3} />
      ))}
      <line
        x1={C.x}
        y1={C.y}
        x2={Ox}
        y2={Oy}
        stroke="var(--bond)"
        strokeWidth={3}
        opacity={oBonded ? 1 : 0}
        strokeDasharray={t < 0.92 ? '5,5' : '0'}
      />
      <line x1={Ox} y1={Oy} x2={OHx} y2={OHy} stroke="var(--bond)" strokeWidth={3} opacity={oVis} />

      {/* pares libres del bromo */}
      <LonePair cx={Brx} cy={Bry} dx={0} dy={-32} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={0} dy={32} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={34} dy={0} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={-34} dy={0} color="var(--e-out)" opacity={brChargeOpacity} />
      <LonePair
        cx={Ox}
        cy={Oy}
        dx={(towardC.x / towardLen) * 26}
        dy={(towardC.y / towardLen) * 26}
        color="var(--e-in)"
        opacity={lpOpacity}
      />

      {/* orbital p vacío del carbocatión (al frente, encima de los átomos) */}
      {cationOn > 0.01 && (
        <>
          <circle cx={C.x} cy={C.y - 30} r={13} fill="none" stroke="var(--e-out)" strokeWidth={1.5} strokeDasharray="3,3" opacity={cationOn * 0.9} />
          <circle cx={C.x} cy={C.y + 30} r={13} fill="none" stroke="var(--e-out)" strokeWidth={1.5} strokeDasharray="3,3" opacity={cationOn * 0.9} />
        </>
      )}

      {/* flechas de electrones */}
      {showArrow1 && (
        <CurvedArrow
          p0={{ x: C.x + 14, y: C.y - 24 }}
          p1={{ x: (C.x + 14 + Brx - 26) / 2, y: Math.min(C.y - 24, Bry - 14) - 40 }}
          p2={{ x: Brx - 26, y: Bry - 14 }}
          progress={a1prog}
          color="var(--e-out)"
        />
      )}
      {showArrow2 && (
        <CurvedArrow
          p0={{ x: Ox - (towardC.x / towardLen) * 8, y: Oy - (towardC.y / towardLen) * 8 }}
          p1={{ x: (Ox + C.x) / 2 + 20, y: (Oy + C.y - 22) / 2 - 10 }}
          p2={{ x: C.x + 14, y: C.y - 22 }}
          progress={a2prog}
          color="var(--e-in)"
        />
      )}

      {/* átomos */}
      <circle cx={C.x} cy={C.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
      <text x={C.x} y={C.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
        C
      </text>
      <text x={C.x + 26} y={C.y - 26} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={cationOn}>
        +
      </text>

      {mePos.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={21} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
          <text x={p.x} y={p.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={11}>
            CH₃
          </text>
        </g>
      ))}

      <circle cx={Brx} cy={Bry} r={22} fill="var(--bromine)" stroke="var(--bromine-stroke)" strokeWidth={2} />
      <text x={Brx} y={Bry} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
        Br
      </text>
      <text x={Brx + 30} y={Bry - 20} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={brChargeOpacity}>
        –
      </text>

      <circle cx={Ox} cy={Oy} r={19} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} opacity={oVis} />
      <text x={Ox} y={Oy} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={14} opacity={oVis}>
        O
      </text>
      <text x={Ox - 32} y={Oy + 6} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)" opacity={oChargeOpacity}>
        –
      </text>
      <circle cx={OHx} cy={OHy} r={11} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} opacity={oVis} />
      <text x={OHx} y={OHy} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10} opacity={oVis}>
        H
      </text>
      </g>
    </svg>
  );
}
