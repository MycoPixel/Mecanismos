import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

const C = { x: 450, y: 230 };
const BOND_LEN = 90;
const O_FAR = 150;
const O_NEAR = C.x - BOND_LEN;
const BR_NEAR = C.x + BOND_LEN;
const BR_FAR = 800;

const H_OFFSETS = [
  { dx: 0, dy: -58 },
  { dx: -50, dy: 34 },
  { dx: 50, dy: 34 },
];

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  const oProg = smoothstep(clamp(t / 0.38, 0, 1));
  const Ox = lerp(O_FAR, O_NEAR, oProg);
  const Oy = C.y;

  const brProg = smoothstep(clamp((t - 0.64) / 0.36, 0, 1));
  const Brx = lerp(BR_NEAR, BR_FAR, brProg);
  const Bry = C.y;

  const tiltAmount = 20;
  const tiltX = tiltAmount * (1 - 2 * t);
  const spread = 0.55 + 0.45 * Math.sin(Math.PI * clamp(t, 0, 1));
  const hPos = H_OFFSETS.map((o) => ({
    x: C.x + o.dx * spread * 0.55 + tiltX,
    y: C.y + o.dy,
  }));

  const oChargeOpacity = 1 - smoothstep((t - 0.45) / 0.3);
  const brChargeOpacity = smoothstep((t - 0.66) / 0.28);

  const OHx = Ox - 20;
  const OHy = Oy - 46;

  const oDist = Math.hypot(Ox - C.x, Oy - C.y);
  const oBonded = oDist <= BOND_LEN + 8;
  const brDist = Math.hypot(Brx - C.x, Bry - C.y);
  const brBonded = brDist <= BOND_LEN + 8;

  const productLPOpacity = smoothstep((t - 0.4) / 0.3);
  const reactiveLPOpacity = 1 - smoothstep((t - 0.08) / 0.22);
  const newBrLPOpacity = smoothstep((t - 0.42) / 0.2);

  const a1Window: [number, number] = [0.1, 0.34];
  const a1prog = clamp((t - a1Window[0]) / (a1Window[1] - a1Window[0]), 0, 1);
  const showArrow1 = t >= a1Window[0] && t < 0.66;

  const a2Window: [number, number] = [0.4, 0.62];
  const a2prog = clamp((t - a2Window[0]) / (a2Window[1] - a2Window[0]), 0, 1);
  const showArrow2 = t >= a2Window[0] && t < 0.9;

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
      {/* enlaces */}
      <line
        x1={C.x}
        y1={C.y}
        x2={Brx}
        y2={Bry}
        stroke="var(--bond)"
        strokeWidth={3}
        opacity={brBonded ? 1 : 0}
        strokeDasharray={t > 0.34 ? '5,5' : '0'}
      />
      <line
        x1={C.x}
        y1={C.y}
        x2={Ox}
        y2={Oy}
        stroke="var(--bond)"
        strokeWidth={3}
        opacity={oBonded ? 1 : 0}
        strokeDasharray={t < 0.72 ? '5,5' : '0'}
      />
      <line x1={Ox} y1={Oy} x2={OHx} y2={OHy} stroke="var(--bond)" strokeWidth={3} />
      {H_OFFSETS.map((_, i) => (
        <line key={i} x1={C.x} y1={C.y} x2={hPos[i].x} y2={hPos[i].y} stroke="var(--bond)" strokeWidth={3} />
      ))}

      {/* pares libres */}
      <LonePair cx={Brx} cy={Bry} dx={0} dy={-32} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={0} dy={32} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={34} dy={0} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={-34} dy={0} color="var(--e-out)" opacity={newBrLPOpacity} />
      <LonePair cx={Ox} cy={Oy} dx={16} dy={-40} color="var(--e-in)" opacity={productLPOpacity} />
      <LonePair cx={Ox} cy={Oy} dx={0} dy={44} color="var(--e-in)" opacity={productLPOpacity} />
      <LonePair cx={Ox} cy={Oy} dx={32} dy={-6} color="var(--e-in)" opacity={reactiveLPOpacity} />

      {/* flechas de electrones */}
      {showArrow1 && (
        <CurvedArrow static={figure}
          p0={{ x: Ox + 26, y: Oy - 10 }}
          p1={{ x: (Ox + 26 + C.x - 12) / 2, y: Math.min(Oy - 10, C.y - 26) - 40 }}
          p2={{ x: C.x - 12, y: C.y - 26 }}
          progress={a1prog}
          color="var(--e-in)"
        />
      )}
      {showArrow2 && (
        <CurvedArrow static={figure}
          p0={{ x: C.x + 14, y: C.y - 24 }}
          p1={{ x: (C.x + 14 + Brx - 26) / 2, y: Math.min(C.y - 24, Bry - 14) - 40 }}
          p2={{ x: Brx - 26, y: Bry - 14 }}
          progress={a2prog}
          color="var(--e-out)"
        />
      )}

      {/* átomos */}
      <circle cx={C.x} cy={C.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
      <text x={C.x} y={C.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
        C
      </text>

      <circle cx={Ox} cy={Oy} r={19} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
      <text x={Ox} y={Oy} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={14}>
        O
      </text>
      <text x={Ox - 44} y={Oy + 6} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)" opacity={oChargeOpacity}>
        –
      </text>
      <circle cx={OHx} cy={OHy} r={11} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
      <text x={OHx} y={OHy} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>
        H
      </text>

      <circle cx={Brx} cy={Bry} r={22} fill="var(--bromine)" stroke="var(--bromine-stroke)" strokeWidth={2} />
      <text x={Brx} y={Bry} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
        Br
      </text>
      <text x={Brx + 30} y={Bry - 20} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={brChargeOpacity}>
        –
      </text>

      {hPos.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
          <text x={p.x} y={p.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={11}>
            H
          </text>
        </g>
      ))}
      </g>
    </svg>
  );
}
