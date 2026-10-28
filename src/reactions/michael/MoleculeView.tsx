import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep, type Point } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// Adición de Michael (1,4): enolato de acetona + metil vinil cetona (enona)
// → 2,6-heptanodiona.
//
//   FASE 1 (tres flechas concertadas): el par del Cα del enolato ataca el Cβ
//   de la enona — NO el carbonilo; el π del C=C corre una posición (C4=C5 →
//   C5=C6) y el π del C=O cae sobre el oxígeno. La carga − viaja del donante
//   hasta el oxígeno de la enona: queda el enolato del producto.
//
//   FASE 2 (tres flechas concertadas): el O⁻ rearma el C=O, el π(C5=C6)
//   toma el protón del agua — protonación EN CARBONO, en el Cα — y el par del
//   O–H del agua se queda el agua, que sale como OH⁻.
//
// Contabilidad de cargas (suma = −1 en todos los frames):
//   enolato(−1) + enona(0) → enolato del producto(−1) → diona(0) + OH⁻(−1).

const C2 = { x: 200, y: 270 }; // CH₃ del enolato
const C1 = { x: 285, y: 270 }; // carbonilo del enolato
const O1 = { x: 285, y: 203 };
const C3 = { x: 370, y: 270 }; // Cα nucleofílico del enolato
const H3A = { x: 338, y: 318 };
const H3B = { x: 322, y: 225 };

const C4 = { x: 555, y: 270 }; // Cβ de la enona: aquí cae el ataque
const C5 = { x: 640, y: 270 }; // Cα de la enona: aquí cae el protón
const C6 = { x: 725, y: 270 }; // carbonilo de la enona
const O6 = { x: 725, y: 203 };
const C7 = { x: 812, y: 270 }; // CH₃ de la enona
const H4A = { x: 530, y: 205 };
const H4B = { x: 528, y: 330 };
const H5 = { x: 622, y: 332 };

// el agua que protona en carbono: aparece arriba a la derecha
const W = { x: 770, y: 120 };
const W_H_OFF = { x: -35, y: 32 }; // H donado (viaja al C5)
const W_H2_OFF = { x: 34, y: 28 }; // H que se queda
const H_F = { x: 645, y: 212 }; // posición final del protón sobre el C5

const PI_OFF = 6;

function mid(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  // ---- fase 1: ataque conjugado 1,4 ----
  const f1Win: [number, number] = [0.14, 0.44];
  const f1 = clamp((t - f1Win[0]) / (f1Win[1] - f1Win[0]), 0, 1);
  const showF1 = t >= f1Win[0] - 0.02 && t < 0.56;

  // ---- fase 2: protonación en carbono ----
  const f2Win: [number, number] = [0.58, 0.84];
  const f2 = clamp((t - f2Win[0]) / (f2Win[1] - f2Win[0]), 0, 1);
  const showF2 = t >= f2Win[0] - 0.02;
  const wVis = smoothstep(clamp((t - 0.5) / 0.1, 0, 1)); // el agua entra en escena
  const hTravel = smoothstep(clamp((t - 0.66) / 0.2, 0, 1));
  const Hx = lerp(W.x + W_H_OFF.x, H_F.x, hTravel);
  const Hy = lerp(W.y + W_H_OFF.y, H_F.y, hTravel);

  // ---- estados ----
  const c3c4Bond = f1; // el enlace nuevo Cα–Cβ
  const db45 = 1 - f1; // π(C4=C5) se corre
  const db56 = f1 * (1 - f2); // ...y reaparece como π(C5=C6)
  const db6O6 = Math.max(1 - f1, f2); // el C=O de la enona muere y renace
  const o6Anion = f1 * (1 - f2); // la carga descansa en el oxígeno
  const c3ChargeOn = 1 - f1; // la carga parte del Cα del enolato
  const c5hBond = f2; // el C–H que el C5 roba al agua
  const wBondH = wVis * (1 - f2); // el O–H del agua mientras tiene el protón
  const wChargeOn = f2; // el agua se va como OH⁻

  // ---- geometría de las flechas ----
  // F1: par del Cα⁻ → Cβ
  const a1tail = { x: C3.x + 34, y: C3.y };
  const a1head = { x: C4.x - 26, y: C4.y };
  const a1p1 = { x: (a1tail.x + a1head.x) / 2, y: (a1tail.y + a1head.y) / 2 - 38 };
  // F1: π(C4=C5) → π(C5=C6): los electrones del alqueno corren una posición
  const a2tail = { x: mid(C4, C5).x, y: C4.y - PI_OFF };
  const a2head = { x: mid(C5, C6).x, y: C5.y - PI_OFF };
  const a2p1 = { x: (a2tail.x + a2head.x) / 2 - 12, y: (a2tail.y + a2head.y) / 2 - 30 };
  // F1: π(C6=O6) → O6
  const a3tail = { x: C6.x + PI_OFF + 3, y: mid(C6, O6).y - 12 };
  const a3head = { x: O6.x + 18, y: O6.y + 9 };
  const a3p1 = { x: (a3tail.x + a3head.x) / 2 + 16, y: (a3tail.y + a3head.y) / 2 - 8 };
  // F2: par del O6⁻ → rearma C6=O6
  const a4tail = { x: O6.x + 2, y: O6.y - 34 };
  const a4head = { x: C6.x + PI_OFF + 8, y: C6.y - 40 };
  const a4p1 = { x: (a4tail.x + a4head.x) / 2 + 22, y: (a4tail.y + a4head.y) / 2 + 4 };
  // F2: π(C5=C6) → H (protonación en carbono)
  const a5tail = { x: mid(C5, C6).x, y: C5.y - PI_OFF };
  const a5head = { x: H_F.x + 13, y: H_F.y + 9 };
  const a5p1 = { x: (a5tail.x + a5head.x) / 2 + 30, y: (a5tail.y + a5head.y) / 2 - 6 };
  // F2: σ(O–H) del agua → O
  const a6tail = { x: mid(W, H_F).x - 10, y: mid(W, H_F).y + 8 };
  const a6head = { x: W.x - 22, y: W.y + 16 };
  const a6p1 = { x: (a6tail.x + a6head.x) / 2 - 20, y: (a6tail.y + a6head.y) / 2 + 10 };

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
        {/* esqueleto del enolato */}
        <line x1={C2.x} y1={C2.y} x2={C1.x} y2={C1.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C1.x} y1={C1.y} x2={C3.x} y2={C3.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C1.x} y1={C1.y} x2={O1.x} y2={O1.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C1.x + PI_OFF} y1={C1.y} x2={O1.x + PI_OFF} y2={O1.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C3.x} y1={C3.y} x2={H3A.x} y2={H3A.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C3.x} y1={C3.y} x2={H3B.x} y2={H3B.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C3.x} y1={C3.y} x2={C4.x} y2={C4.y} stroke="var(--bond)" strokeWidth={3} opacity={c3c4Bond} />

        {/* esqueleto de la enona */}
        <line x1={C4.x} y1={C4.y} x2={C5.x} y2={C5.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C4.x} y1={C4.y - PI_OFF} x2={C5.x} y2={C5.y - PI_OFF} stroke="var(--bond)" strokeWidth={3} opacity={db45} />
        <line x1={C5.x} y1={C5.y} x2={C6.x} y2={C6.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C5.x} y1={C5.y - PI_OFF} x2={C6.x} y2={C6.y - PI_OFF} stroke="var(--bond)" strokeWidth={3} opacity={db56} />
        <line x1={C6.x} y1={C6.y} x2={C7.x} y2={C7.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C6.x} y1={C6.y} x2={O6.x} y2={O6.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C6.x + PI_OFF} y1={C6.y} x2={O6.x + PI_OFF} y2={O6.y} stroke="var(--bond)" strokeWidth={3} opacity={db6O6} />
        {/* el enlace C5–H que nace de la protonación en carbono */}
        <line x1={C5.x} y1={C5.y} x2={H_F.x} y2={H_F.y} stroke="var(--bond)" strokeWidth={3} opacity={c5hBond} />

        {/* pares libres del enolato (el par del Cα es el donante) */}
        <LonePair cx={C3.x} cy={C3.y} dx={34} dy={0} color="var(--e-in)" opacity={1} />
        {/* pares de O1 (carbonilo del enolato: siempre neutro acá) */}
        <LonePair cx={O1.x} cy={O1.y} dx={-34} dy={4} color="var(--e-in)" opacity={1} />
        <LonePair cx={O1.x} cy={O1.y} dx={34} dy={4} color="var(--e-in)" opacity={1} />
        {/* pares de O6: dos siempre; el tercero es el "−" del enolato del producto */}
        <LonePair cx={O6.x} cy={O6.y} dx={-34} dy={4} color="var(--e-in)" opacity={1} />
        <LonePair cx={O6.x} cy={O6.y} dx={34} dy={4} color="var(--e-in)" opacity={1} />
        <LonePair cx={O6.x} cy={O6.y} dx={2} dy={-34} color="var(--e-in)" opacity={o6Anion} />

        {/* el agua protonante */}
        <line x1={W.x} y1={W.y} x2={W.x + W_H2_OFF.x} y2={W.y + W_H2_OFF.y} stroke="var(--bond)" strokeWidth={2.5} opacity={wVis} />
        <line x1={W.x} y1={W.y} x2={Hx} y2={Hy} stroke="var(--bond)" strokeWidth={2.5} opacity={wBondH} />
        <LonePair cx={W.x} cy={W.y} dx={-30} dy={-18} color="var(--e-in)" opacity={wVis} />
        <LonePair cx={W.x} cy={W.y} dx={-4} dy={-34} color="var(--e-in)" opacity={wVis} />
        <LonePair cx={W.x} cy={W.y} dx={30} dy={-16} color="var(--e-in)" opacity={wChargeOn} />

        {/* flechas fase 1 (tres, concertadas) */}
        {showF1 && (
          <>
            <CurvedArrow static={figure} p0={a1tail} p1={a1p1} p2={a1head} progress={f1} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a2tail} p1={a2p1} p2={a2head} progress={f1} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a3tail} p1={a3p1} p2={a3head} progress={f1} color="var(--e-out)" />
          </>
        )}
        {/* flechas fase 2 (tres, concertadas) */}
        {showF2 && (
          <>
            <CurvedArrow static={figure} p0={a4tail} p1={a4p1} p2={a4head} progress={f2} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a5tail} p1={a5p1} p2={a5head} progress={f2} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a6tail} p1={a6p1} p2={a6head} progress={f2} color="var(--e-out)" />
          </>
        )}

        {/* átomos del enolato */}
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
        <circle cx={C3.x} cy={C3.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C3.x} y={C3.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
          C
        </text>
        {/* el "−" del enolato: parte en el Cα y viaja hasta el O6 */}
        <text x={C3.x + 22} y={C3.y - 24} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)" opacity={c3ChargeOn}>
          –
        </text>
        <text x={O6.x + 26} y={O6.y - 20} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)" opacity={o6Anion}>
          –
        </text>

        {/* átomos de la enona */}
        <circle cx={C4.x} cy={C4.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C4.x} y={C4.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
          C
        </text>
        <circle cx={C5.x} cy={C5.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C5.x} y={C5.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
          C
        </text>
        <circle cx={C6.x} cy={C6.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C6.x} y={C6.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
          C
        </text>
        <circle cx={C7.x} cy={C7.y} r={21} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C7.x} y={C7.y} dy={4} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={11}>
          CH₃
        </text>
        <circle cx={O6.x} cy={O6.y} r={18} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
        <text x={O6.x} y={O6.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          O
        </text>

        {/* hidrógenos */}
        {[H3A, H3B, H4A, H4B, H5].map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
            <text x={p.x} y={p.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>
              H
            </text>
          </g>
        ))}

        {/* el protón que viaja del agua al C5 */}
        <circle cx={Hx} cy={Hy} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} opacity={wVis} />
        <text x={Hx} y={Hy} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10} opacity={wVis}>
          H
        </text>

        {/* el agua */}
        <circle cx={W.x} cy={W.y} r={18} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} opacity={wVis} />
        <text x={W.x} y={W.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13} opacity={wVis}>
          O
        </text>
        <circle cx={W.x + W_H2_OFF.x} cy={W.y + W_H2_OFF.y} r={11} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} opacity={wVis} />
        <text x={W.x + W_H2_OFF.x} y={W.y + W_H2_OFF.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9} opacity={wVis}>
          H
        </text>
        {/* el "−" del OH⁻ cuando el agua ya donó */}
        <text x={W.x + 38} y={W.y + 18} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)" opacity={wChargeOn}>
          –
        </text>
      </g>
    </svg>
  );
}
