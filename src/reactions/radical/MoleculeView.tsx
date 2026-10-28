import { CurvedArrow } from '../../engine/CurvedArrow';
import { clamp, lerp, smoothstep, type Point } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// Halogenación radicalaria del metano: CH4 + Cl2 --hν--> CH3Cl + HCl.
//
//   FASE 1 — iniciación: la luz rompe el Cl–Cl en HOMÓLISIS: cada cloro se
//   lleva un electrón del par. Son las únicas flechas que parten del medio de
//   un enlace (dos peces en direcciones opuestas).
//   FASE 2 — propagación 1: Cl· le quita el H al metano. Dos peces: el del
//   radical va al H y el del enlace C–H queda en el carbono: nace CH3·.
//   FASE 3 — propagación 2: entra una Cl₂ nueva (la cadena trae moléculas
//   frescas); el CH3· ataca un cloro, el par Cl–Cl se reparte y sale un Cl·
//   nuevo: la cadena sigue con otro iniciado.
//
// Contabilidad: todo neutro en todos los frames — los radicales no tienen
// carga, tienen un electrón desapareado que se marca como un punto.

const C = { x: 400, y: 290 };
const H_TOP = { x: 400, y: 228 }; // el H que será abstraído
const H2 = { x: 330, y: 245 };
const H3 = { x: 338, y: 330 };
const H4 = { x: 462, y: 330 };

const CLA = { x: 640, y: 160 }; // el cloro que ataca
const CLB = { x: 715, y: 160 }; // el cloro que se aleja tras la homólisis
const CLB_FAR = { x: 830, y: 90 };

const CLA_ATTACK = { x: 447, y: 196 }; // cerca del H del metano
const CLA_REST = { x: 467, y: 176 }; // HCl formado, se acomoda
const H_TOP_ATTACK = { x: 415, y: 232 };
const H_TOP_REST = { x: 435, y: 212 };

// la Cl₂ fresca de la propagación 2
const CLC_START = { x: 640, y: 310 };
const CLD_START = { x: 712, y: 310 };
const CLC = { x: 465, y: 292 };
const CLD_FAR = { x: 790, y: 268 };

const C_DOT = { x: 428, y: 264 }; // el punto del radical CH3·

function mid(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  // ---- fase 1: homólisis del Cl–Cl ----
  const f1Win: [number, number] = [0.1, 0.3];
  const f1 = clamp((t - f1Win[0]) / (f1Win[1] - f1Win[0]), 0, 1);
  const showF1 = t >= f1Win[0] - 0.02 && t < 0.4;
  const hom = smoothstep(clamp((t - 0.18) / 0.12, 0, 1)); // el enlace Cl–Cl muere
  const clbTravel = smoothstep(clamp((t - 0.24) / 0.2, 0, 1));
  const ClBx = lerp(CLB.x, CLB_FAR.x, clbTravel);
  const ClBy = lerp(CLB.y, CLB_FAR.y, clbTravel);
  const hvOn = smoothstep(clamp((t - 0.04) / 0.06, 0, 1)) * (1 - smoothstep(clamp((t - 0.3) / 0.08, 0, 1)));

  // ---- fase 2: abstracción de H por Cl· ----
  const claTravel = smoothstep(clamp((t - 0.34) / 0.18, 0, 1));
  const ClAx = lerp(CLA.x, CLA_ATTACK.x, claTravel);
  const ClAy = lerp(CLA.y, CLA_ATTACK.y, claTravel);
  const f2Win: [number, number] = [0.38, 0.62];
  const f2 = clamp((t - f2Win[0]) / (f2Win[1] - f2Win[0]), 0, 1);
  const showF2 = t >= f2Win[0] - 0.02 && t < 0.72;
  // el H cambia de dueño: C → Cl, y el HCl se acomoda
  const hTravel = smoothstep(clamp((t - 0.5) / 0.14, 0, 1));
  const drift = smoothstep(clamp((t - 0.66) / 0.14, 0, 1));
  const Hx = lerp(lerp(H_TOP.x, H_TOP_ATTACK.x, hTravel), H_TOP_REST.x, drift);
  const Hy = lerp(lerp(H_TOP.y, H_TOP_ATTACK.y, hTravel), H_TOP_REST.y, drift);
  const ClAx2 = lerp(ClAx, CLA_REST.x, drift);
  const ClAy2 = lerp(ClAy, CLA_REST.y, drift);
  const cHbond = 1 - smoothstep(clamp((t - 0.5) / 0.12, 0, 1)); // C–H se rompe
  const clHbond = smoothstep(clamp((t - 0.56) / 0.1, 0, 1)); // Cl–H nace

  // ---- fase 3: CH3· + Cl2 → CH3Cl + Cl· ----
  const clcTravel = smoothstep(clamp((t - 0.62) / 0.14, 0, 1));
  const ClCx = lerp(CLC_START.x, CLC.x, clcTravel);
  const ClCy = lerp(CLC_START.y, CLC.y, clcTravel);
  const ClDx = lerp(CLD_START.x, CLD_FAR.x, smoothstep(clamp((t - 0.84) / 0.14, 0, 1)));
  const ClDy = lerp(CLD_START.y, CLD_FAR.y, smoothstep(clamp((t - 0.84) / 0.14, 0, 1)));
  const f3Win: [number, number] = [0.68, 0.92];
  const f3 = clamp((t - f3Win[0]) / (f3Win[1] - f3Win[0]), 0, 1);
  const showF3 = t >= f3Win[0] - 0.02;
  const cClbond = f3;
  const clcDbond = 1 - f3;

  // ---- puntos radicales (electrones desapareados) ----
  const clbDot = smoothstep(clamp((t - 0.24) / 0.08, 0, 1));
  const claDot = smoothstep(clamp((t - 0.24) / 0.08, 0, 1)) * (1 - smoothstep(clamp((t - 0.52) / 0.08, 0, 1)));
  const cDot = smoothstep(clamp((t - 0.56) / 0.1, 0, 1)) * (1 - f3);
  const cldDot = f3;

  // ---- geometría de los peces ----
  // F1: dos peces desde el medio del enlace Cl–Cl, uno hacia cada cloro.
  const bondMid = mid(CLA, CLB);
  const f1aTail = { x: bondMid.x - 8, y: bondMid.y + 10 };
  const f1aHead = { x: CLA.x + 16, y: CLA.y + 4 };
  const f1aP1 = { x: bondMid.x - 14, y: bondMid.y + 30 };
  const f1bTail = { x: bondMid.x + 8, y: bondMid.y - 10 };
  const f1bHead = { x: CLB.x - 16, y: CLB.y - 6 };
  const f1bP1 = { x: bondMid.x + 14, y: bondMid.y - 30 };
  // F2: pez del Cl· → H; pez del enlace C–H → el carbono.
  const f2aTail = { x: CLA_ATTACK.x - 20, y: CLA_ATTACK.y - 22 };
  const f2aHead = { x: H_TOP.x + 9, y: H_TOP.y - 13 };
  const f2aP1 = { x: 438, y: 190 };
  const f2bTail = { x: H_TOP.x + 12, y: mid(H_TOP, C).y + 4 };
  const f2bHead = { x: C_DOT.x - 6, y: C_DOT.y + 2 };
  const f2bP1 = { x: 432, y: 248 };
  // F3: pez del C· → ClC; pez del enlace ClC–ClD → ClD.
  const f3aTail = { x: C_DOT.x - 4, y: C_DOT.y - 4 };
  const f3aHead = { x: CLC.x - 22, y: CLC.y - 16 };
  const f3aP1 = { x: 444, y: 250 };
  const clcDmid = mid({ x: ClCx, y: ClCy }, { x: ClDx, y: ClDy });
  const f3bTail = { x: clcDmid.x - 4, y: clcDmid.y + 12 };
  const f3bHead = { x: CLD_FAR.x - 20, y: CLD_FAR.y + 4 };
  const f3bP1 = { x: clcDmid.x + 30, y: clcDmid.y + 40 };

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
        {/* esqueleto del metano */}
        <line x1={C.x} y1={C.y} x2={H_TOP.x} y2={H_TOP.y} stroke="var(--bond)" strokeWidth={3} opacity={cHbond} />
        <line x1={C.x} y1={C.y} x2={H2.x} y2={H2.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C.x} y1={C.y} x2={H3.x} y2={H3.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C.x} y1={C.y} x2={H4.x} y2={H4.y} stroke="var(--bond)" strokeWidth={3} />
        {/* el enlace C–Cl del producto */}
        <line x1={C.x} y1={C.y} x2={ClCx} y2={ClCy} stroke="var(--bond)" strokeWidth={3} opacity={cClbond} />

        {/* la molécula de Cl2 original */}
        <line x1={CLA.x} y1={CLA.y} x2={ClBx} y2={ClBy} stroke="var(--bond)" strokeWidth={3} opacity={1 - hom} />
        {/* el HCl formado en la propagación 1 */}
        <line x1={ClAx2} y1={ClAy2} x2={Hx} y2={Hy} stroke="var(--bond)" strokeWidth={3} opacity={clHbond} />
        {/* la Cl2 fresca de la propagación 2 */}
        <line x1={ClCx} y1={ClCy} x2={ClDx} y2={ClDy} stroke="var(--bond)" strokeWidth={3} opacity={clcDbond} />

        {/* peces de la iniciación: dos medios electrones en direcciones opuestas */}
        {showF1 && (
          <>
            <CurvedArrow static={figure} p0={f1aTail} p1={f1aP1} p2={f1aHead} progress={f1} color="var(--e-out)" half dotRadius={3.5} />
            <CurvedArrow static={figure} p0={f1bTail} p1={f1bP1} p2={f1bHead} progress={f1} color="var(--e-out)" half dotRadius={3.5} />
          </>
        )}
        {/* peces de la propagación 1 */}
        {showF2 && (
          <>
            <CurvedArrow static={figure} p0={f2aTail} p1={f2aP1} p2={f2aHead} progress={f2} color="var(--e-in)" half dotRadius={3.5} />
            <CurvedArrow static={figure} p0={f2bTail} p1={f2bP1} p2={f2bHead} progress={f2} color="var(--e-out)" half dotRadius={3.5} />
          </>
        )}
        {/* peces de la propagación 2 */}
        {showF3 && (
          <>
            <CurvedArrow static={figure} p0={f3aTail} p1={f3aP1} p2={f3aHead} progress={f3} color="var(--e-in)" half dotRadius={3.5} />
            <CurvedArrow static={figure} p0={f3bTail} p1={f3bP1} p2={f3bHead} progress={f3} color="var(--e-out)" half dotRadius={3.5} />
          </>
        )}

        {/* átomos del metano */}
        <circle cx={C.x} cy={C.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C.x} y={C.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
          C
        </text>
        {/* el punto del radical CH3·: nace con la abstracción y muere en la propagación 2 */}
        <circle cx={C_DOT.x} cy={C_DOT.y} r={3.4} fill="var(--e-out)" opacity={cDot} />

        {[H2, H3, H4].map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
            <text x={p.x} y={p.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>
              H
            </text>
          </g>
        ))}

        {/* el H abstraído (viaja con el Cl) */}
        <circle cx={Hx} cy={Hy} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
        <text x={Hx} y={Hy} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>
          H
        </text>

        {/* ClA: primero contriónico, luego radical atacante, luego HCl */}
        <circle cx={ClAx2} cy={ClAy2} r={21} fill="var(--chlorine)" stroke="var(--chlorine-stroke)" strokeWidth={2} />
        <text x={ClAx2} y={ClAy2} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          Cl
        </text>
        <circle cx={ClAx2 - 22} cy={ClAy2 - 20} r={3.4} fill="var(--e-out)" opacity={claDot} />

        {/* ClB: el radical que se aleja (queda en el pool de la cadena) */}
        <circle cx={ClBx} cy={ClBy} r={21} fill="var(--chlorine)" stroke="var(--chlorine-stroke)" strokeWidth={2} />
        <text x={ClBx} y={ClBy} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          Cl
        </text>
        <circle cx={ClBx - 24} cy={ClBy - 14} r={3.4} fill="var(--e-out)" opacity={clbDot} />

        {/* la Cl2 fresca */}
        <circle cx={ClCx} cy={ClCy} r={21} fill="var(--chlorine)" stroke="var(--chlorine-stroke)" strokeWidth={2} />
        <text x={ClCx} y={ClCy} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          Cl
        </text>
        <circle cx={ClDx} cy={ClDy} r={21} fill="var(--chlorine)" stroke="var(--chlorine-stroke)" strokeWidth={2} />
        <text x={ClDx} y={ClDy} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          Cl
        </text>
        {/* el punto del Cl· recién salido */}
        <circle cx={ClDx - 24} cy={ClDy - 14} r={3.4} fill="var(--e-out)" opacity={cldDot} />

        {/* la luz que inicia todo */}
        <text x={660} y={112} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={hvOn} fontStyle="italic">
          hν
        </text>
      </g>
    </svg>
  );
}
