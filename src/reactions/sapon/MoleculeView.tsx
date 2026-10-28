import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep, type Point } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// Saponificación: hidrólisis básica del acetato de etilo.
//   CH3–CO–O–CH2CH3 + OH⁻ → acetato + etanol.
//
//   FASE 1 (dos flechas): el OH⁻ ataca el carbono del carbonilo y el π cae
//   sobre O1: intermedio tetraédrico con O1⁻ (adición).
//   FASE 2 (dos flechas): el par de O1⁻ rearma el C=O y el enlace C1–O3 se
//   rompe: sale el etóxido con su par (eliminación).
//   FASE 3 (dos flechas): el etóxido — base fuerte — roba el protón del ácido
//   recién formado: queda el carboxilato (irreversible) y el etanol.
//
// Contabilidad de cargas (suma = −1 en todos los frames):
//   éster(0) + OH⁻(−1) → tetraédrico(−1) → ácido(0) + EtO⁻(−1)
//   → carboxilato(−1) + EtOH(0). El "−" viaja: O6 → O1 → O3 → O6.

const C2 = { x: 335, y: 255 }; // CH₃ del acetato
const C1 = { x: 420, y: 255 }; // carbono del carbonilo
const O1 = { x: 420, y: 188 }; // oxígeno del carbonilo
const O3 = { x: 505, y: 255 }; // oxígeno del grupo saliente
const C4 = { x: 577, y: 293 }; // CH₂ del etilo
const C5 = { x: 649, y: 321 }; // CH₃ del etilo
const H4A = { x: 620, y: 240 };
const H4B = { x: 545, y: 350 };

// el OH⁻ atacante y sus posiciones
const O6_START = { x: 230, y: 410 };
const O6 = { x: 445, y: 325 }; // posición enlazada (abajo del carbonilo)
const O3_F = { x: 640, y: 330 }; // donde termina el etóxido al salir
const H6_OFF = { x: 36, y: 28 }; // el H del OH atacante
const H6_F = { x: 676, y: 366 }; // posición final del H sobre el O3

const PI_OFF = 6;

function mid(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}
function unit(a: Point, b: Point): Point {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  // ---- el OH⁻ se acerca al carbonilo ----
  const oTravel = smoothstep(clamp((t - 0.02) / 0.12, 0, 1));
  const O6x = lerp(O6_START.x, O6.x, oTravel);
  const O6y = lerp(O6_START.y, O6.y, oTravel);
  const O6d = { x: O6x, y: O6y };

  // ---- fase 1: adición del OH⁻ → tetraédrico ----
  const f1Win: [number, number] = [0.12, 0.4];
  const f1 = clamp((t - f1Win[0]) / (f1Win[1] - f1Win[0]), 0, 1);
  const showF1 = t >= f1Win[0] - 0.02 && t < 0.5;

  // ---- fase 2: eliminación del etóxido ----
  const f2Win: [number, number] = [0.48, 0.7];
  const f2 = clamp((t - f2Win[0]) / (f2Win[1] - f2Win[0]), 0, 1);
  const showF2 = t >= f2Win[0] - 0.02 && t < 0.8;
  // el grupo etilo sale acompañando al O3
  const etTravel = smoothstep(clamp((t - 0.56) / 0.22, 0, 1));
  const O3x = lerp(O3.x, O3_F.x, etTravel);
  const O3y = lerp(O3.y, O3_F.y, etTravel);
  const O3d = { x: O3x, y: O3y };
  const etDx = O3x - O3.x;
  const etDy = O3y - O3.y;

  // ---- fase 3: transferencia de protón EtO⁻ / ácido ----
  const f3Win: [number, number] = [0.78, 0.96];
  const f3 = clamp((t - f3Win[0]) / (f3Win[1] - f3Win[0]), 0, 1);
  const showF3 = t >= f3Win[0] - 0.02;
  const hTravel = smoothstep(clamp((t - 0.8) / 0.14, 0, 1));
  const H6x = lerp(O6.x + H6_OFF.x, H6_F.x, hTravel);
  const H6y = lerp(O6.y + H6_OFF.y, H6_F.y, hTravel);

  // ---- estados ----
  const dbC1O1 = Math.max(1 - f1, f2); // el π del carbonilo muere y renace
  const o1Anion = f1 * (1 - f2); // la carga descansa en O1 (tetraédrico)
  const c1o6Bond = f1; // el enlace C1–O6 nuevo
  const o3Charge = f2 * (1 - f3); // el "−" del etóxido
  const o6Charge = f3; // el "−" final del carboxilato
  const c1o3Bond = 1 - f2; // el C1–O3 se rompe con la eliminación
  const o6hBond = 1 - f3; // el O6 pierde su H en la fase 3
  const o3hBond = f3; // ...y el O3 lo gana: etanol

  // ---- geometría de las flechas ----
  // F1: par del OH⁻ → C1. La cola queda anclada sobre la trayectoria de
  // aproximación (punto fijo) para que el arco se lea como un ataque de
  // verdad y no como un garabato de 20 px.
  const a1tail = { x: 330, y: 372 };
  const a1head = { x: C1.x + unit(C1, O6).x * 24, y: C1.y + unit(C1, O6).y * 24 };
  const a1p1 = { x: (a1tail.x + a1head.x) / 2 - 14, y: (a1tail.y + a1head.y) / 2 + 20 };
  // F1: π(C1=O1) → O1
  const a2tail = { x: C1.x + PI_OFF + 4, y: C1.y - 30 };
  const a2head = { x: O1.x + 20, y: O1.y + 8 };
  const a2p1 = { x: (a2tail.x + a2head.x) / 2 + 18, y: (a2tail.y + a2head.y) / 2 - 2 };
  // F2: par de O1⁻ → rearma C1=O1
  const a3tail = { x: O1.x + 2, y: O1.y - 34 };
  const a3head = { x: C1.x + PI_OFF + 8, y: C1.y - 40 };
  const a3p1 = { x: (a3tail.x + a3head.x) / 2 + 22, y: (a3tail.y + a3head.y) / 2 + 4 };
  // F2: σ(C1–O3) → O3 (grupo saliente)
  const a4tail = { x: mid(C1, O3d).x - 4, y: mid(C1, O3d).y + 8 };
  const a4head = { x: O3d.x - 4, y: O3d.y + 26 };
  const a4p1 = { x: (a4tail.x + a4head.x) / 2 - 18, y: (a4tail.y + a4head.y) / 2 + 18 };
  // F3: par del O3⁻ → H del ácido. La cola sale del par libre de abajo-
  // izquierda (no del centro del átomo) para que el arco tenga longitud.
  const a5tail = { x: O3_F.x - 30, y: O3_F.y + 18 };
  const a5head = {
    x: H6_F.x - unit(a5tail, H6_F).x * 12,
    y: H6_F.y - unit(a5tail, H6_F).y * 12,
  };
  const a5p1 = { x: (a5tail.x + a5head.x) / 2 - 8, y: (a5tail.y + a5head.y) / 2 + 29 };
  // F3: σ(O6–H) → O6 (nace el carboxilato)
  const a6tail = { x: mid(O6, { x: O6.x + H6_OFF.x, y: O6.y + H6_OFF.y }).x + 8, y: mid(O6, { x: O6.x + H6_OFF.x, y: O6.y + H6_OFF.y }).y + 6 };
  const a6head = { x: O6.x - 18, y: O6.y + 16 };
  const a6p1 = { x: (a6tail.x + a6head.x) / 2 + 2, y: (a6tail.y + a6head.y) / 2 + 26 };

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
        {/* esqueleto del éster */}
        <line x1={C2.x} y1={C2.y} x2={C1.x} y2={C1.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C1.x} y1={C1.y} x2={O1.x} y2={O1.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C1.x + PI_OFF} y1={C1.y} x2={O1.x + PI_OFF} y2={O1.y} stroke="var(--bond)" strokeWidth={3} opacity={dbC1O1} />
        <line x1={C1.x} y1={C1.y} x2={O3d.x} y2={O3d.y} stroke="var(--bond)" strokeWidth={3} opacity={c1o3Bond} />
        <line x1={O3d.x} y1={O3d.y} x2={C4.x + etDx} y2={C4.y + etDy} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C4.x + etDx} y1={C4.y + etDy} x2={C5.x + etDx} y2={C5.y + etDy} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C4.x + etDx} y1={C4.y + etDy} x2={H4A.x + etDx} y2={H4A.y + etDy} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C4.x + etDx} y1={C4.y + etDy} x2={H4B.x + etDx} y2={H4B.y + etDy} stroke="var(--bond)" strokeWidth={3} />
        {/* el enlace C1–O6 del ataque */}
        <line x1={C1.x} y1={C1.y} x2={O6d.x} y2={O6d.y} stroke="var(--bond)" strokeWidth={3} opacity={c1o6Bond} />
        {/* O6–H: se rompe en la fase 3 */}
        <line x1={O6.x} y1={O6.y} x2={H6x} y2={H6y} stroke="var(--bond)" strokeWidth={2.5} opacity={o6hBond} />
        {/* O3–H: nace en la fase 3 (etanol) */}
        <line x1={O3_F.x} y1={O3_F.y} x2={H6_F.x} y2={H6_F.y} stroke="var(--bond)" strokeWidth={2.5} opacity={o3hBond} />

        {/* pares libres de O1 (dos siempre; el tercero es el "−" tetraédrico) */}
        <LonePair cx={O1.x} cy={O1.y} dx={-34} dy={4} color="var(--e-out)" opacity={1} />
        <LonePair cx={O1.x} cy={O1.y} dx={34} dy={4} color="var(--e-out)" opacity={1} />
        <LonePair cx={O1.x} cy={O1.y} dx={2} dy={-34} color="var(--e-out)" opacity={o1Anion} />
        {/* pares del O3 (viajan con el grupo saliente) */}
        <LonePair cx={O3d.x} cy={O3d.y} dx={-14} dy={-32} color="var(--e-out)" opacity={1} />
        <LonePair cx={O3d.x} cy={O3d.y} dx={30} dy={-20} color="var(--e-out)" opacity={1} />
        <LonePair cx={O3d.x} cy={O3d.y} dx={-30} dy={18} color="var(--e-out)" opacity={o3Charge} />
        {/* pares del O6: dos de OH neutro + el tercero del carboxilato final */}
        <LonePair cx={O6.x} cy={O6.y} dx={-34} dy={-4} color="var(--e-in)" opacity={c1o6Bond} />
        <LonePair cx={O6.x} cy={O6.y} dx={-22} dy={26} color="var(--e-in)" opacity={c1o6Bond} />
        <LonePair cx={O6.x} cy={O6.y} dx={16} dy={-30} color="var(--e-in)" opacity={o6Charge} />
        {/* el par donante del OH⁻ mientras viaja al carbonilo */}
        <LonePair cx={O6_START.x} cy={O6_START.y} dx={unit(O6_START, C1).x * 34} dy={unit(O6_START, C1).y * 34} color="var(--e-in)" opacity={1 - f1} />

        {/* flechas fase 1 (dos: adición) */}
        {showF1 && (
          <>
            <CurvedArrow static={figure} p0={a1tail} p1={a1p1} p2={a1head} progress={f1} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a2tail} p1={a2p1} p2={a2head} progress={f1} color="var(--e-out)" />
          </>
        )}
        {/* flechas fase 2 (dos: eliminación) */}
        {showF2 && (
          <>
            <CurvedArrow static={figure} p0={a3tail} p1={a3p1} p2={a3head} progress={f2} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a4tail} p1={a4p1} p2={a4head} progress={f2} color="var(--e-out)" />
          </>
        )}
        {/* flechas fase 3 (dos: ácido–base) */}
        {showF3 && (
          <>
            <CurvedArrow static={figure} p0={a5tail} p1={a5p1} p2={a5head} progress={f3} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a6tail} p1={a6p1} p2={a6head} progress={f3} color="var(--e-out)" />
          </>
        )}

        {/* átomos del éster */}
        <circle cx={C2.x} cy={C2.y} r={21} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C2.x} y={C2.y} dy={4} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={11}>
          CH₃
        </text>
        <circle cx={C1.x} cy={C1.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C1.x} y={C1.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
          C
        </text>
        <circle cx={O1.x} cy={O1.y} r={18} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
        <text x={O1.x} y={O1.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          O
        </text>
        {/* el "−" del tetraédrico vive en O1 */}
        <text x={O1.x + 26} y={O1.y - 20} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)" opacity={o1Anion}>
          –
        </text>
        <circle cx={O3d.x} cy={O3d.y} r={18} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
        <text x={O3d.x} y={O3d.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          O
        </text>
        {/* el "−" del etóxido */}
        <text x={O3d.x + 24} y={O3d.y - 20} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={o3Charge}>
          –
        </text>
        <circle cx={C4.x + etDx} cy={C4.y + etDy} r={18} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C4.x + etDx} y={C4.y + etDy} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={14}>
          C
        </text>
        <circle cx={C5.x + etDx} cy={C5.y + etDy} r={21} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C5.x + etDx} y={C5.y + etDy} dy={4} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={11}>
          CH₃
        </text>

        {/* hidrógenos del CH₂ del etilo (viajan con el grupo) */}
        {[H4A, H4B].map((p, i) => (
          <g key={i}>
            <circle cx={p.x + etDx} cy={p.y + etDy} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
            <text x={p.x + etDx} y={p.y + etDy} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>
              H
            </text>
          </g>
        ))}

        {/* el H del O6 que viaja al O3 en la fase 3 */}
        <circle cx={H6x} cy={H6y} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} opacity={c1o6Bond} />
        <text x={H6x} y={H6y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10} opacity={c1o6Bond}>
          H
        </text>

        {/* el OH⁻ atacante */}
        <circle cx={O6d.x} cy={O6d.y} r={18} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
        <text x={O6d.x} y={O6d.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          O
        </text>
        <circle cx={O6d.x + H6_OFF.x} cy={O6d.y + H6_OFF.y} r={11} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} opacity={1 - f3} />
        <text x={O6d.x + H6_OFF.x} y={O6d.y + H6_OFF.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9} opacity={1 - f3}>
          H
        </text>
        {/* el "−": en el OH⁻ al principio, en el O6 (carboxilato) al final */}
        <text x={O6_START.x - 38} y={O6_START.y + 22} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)" opacity={1 - f1}>
          –
        </text>
        <text x={O6.x - 40} y={O6.y + 22} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)" opacity={o6Charge}>
          –
        </text>
      </g>
    </svg>
  );
}
