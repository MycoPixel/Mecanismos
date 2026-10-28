import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep, type Point } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// Condensación aldólica (fase de adición): 2 CH3–CHO + OH⁻ → CH3–CH(OH)–CH2–CHO.
//
//   FASE 1 (tres flechas concertadas): el OH⁻ toma el hidrógeno α del primer
//   acetaldehído; el par del enlace C–H arma el π entre Cα y el carbonilo y el
//   π del carbonilo pasa al oxígeno. Queda el enolato dibujado en su forma
//   O: CH2=CH–O⁻. El H retirado queda pegado a la base, que se convierte en agua.
//
//   FASE 2 (tres flechas concertadas): el par del O⁻ rearma el C=O, el π del
//   enolato ataca el carbonilo de la SEGUNDA molécula y el π de ese carbonilo
//   cae sobre su oxígeno. Queda el alcóxido.
//
//   FASE 3 (dos flechas): el agua formada en la fase 1 — la MISMA molécula —
//   devuelve el protón al alcóxido y se va como OH⁻: la base es catalizador.
//
// Contabilidad de cargas (suma = −1 en todos los frames):
//   A(0) + B(0) + OH⁻(−1) → enolato(−1) + H2O(0) → alcóxido(−1) + H2O(0)
//   → aldol(0) + OH⁻(−1). Los "−" se turnan: OH⁻ → O1 → O5 → OH⁻ otra vez.

const C2 = { x: 300, y: 265 }; // Cα del donante: pierde el H, luego ataca
const C1 = { x: 385, y: 265 }; // carbonilo del donante
const O1 = { x: 385, y: 198 };
const H1C = { x: 442, y: 302 }; // H aldehídico del donante

const H2A = { x: 258, y: 220 }; // el hidrógeno α que se retira
const H2B = { x: 244, y: 300 };
const H2C = { x: 302, y: 325 };

const C5 = { x: 640, y: 265 }; // carbonilo del aceptor
const O5 = { x: 640, y: 198 };
const C4 = { x: 726, y: 265 }; // metilo del aceptor
const H5 = { x: 586, y: 308 };

// la base: entra arriba a la izquierda; después de la fase 1 es agua y en la
// fase 3 viaja hasta encima del alcóxido para devolver el protón.
const W_START = { x: 168, y: 140 };
const W_FINAL = { x: 600, y: 110 };
const W_H_OFF = { x: -30, y: -42 }; // el H propio de la base (siempre pegado)
const H2A_W = { x: 210, y: 108 }; // posición del H retirado como agua (fase 1)
const H2A_F = { x: 622, y: 162 }; // y de vuelta sobre el alcóxido (fase 3)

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
  // ---- fase 1: desprotonación α → enolato ----
  const f1Win: [number, number] = [0.14, 0.4];
  const f1 = clamp((t - f1Win[0]) / (f1Win[1] - f1Win[0]), 0, 1);
  const showF1 = t >= f1Win[0] - 0.02 && t < 0.5;
  // el H retirado viaja hasta la base
  const h1Travel = smoothstep(clamp((t - 0.22) / 0.2, 0, 1));
  const Hx1 = lerp(H2A.x, H2A_W.x, h1Travel);
  const Hy1 = lerp(H2A.y, H2A_W.y, h1Travel);
  const wH1Bond = smoothstep(clamp((t - 0.36) / 0.1, 0, 1)); // O_w–H se cierra

  // ---- fase 2: el enolato ataca el segundo carbonilo ----
  const f2Win: [number, number] = [0.46, 0.72];
  const f2 = clamp((t - f2Win[0]) / (f2Win[1] - f2Win[0]), 0, 1);
  const showF2 = t >= f2Win[0] - 0.02 && t < 0.8;

  // ---- fase 3: el agua protona el alcóxido ----
  const wTravel = smoothstep(clamp((t - 0.72) / 0.12, 0, 1));
  const Wx = lerp(W_START.x, W_FINAL.x, wTravel);
  const Wy = lerp(W_START.y, W_FINAL.y, wTravel);
  const h2Travel = smoothstep(clamp((t - 0.8) / 0.16, 0, 1));
  const Hx2 = lerp(H2A_W.x, H2A_F.x, h2Travel);
  const Hy2 = lerp(H2A_W.y, H2A_F.y, h2Travel);
  const f3Win: [number, number] = [0.78, 0.96];
  const f3 = clamp((t - f3Win[0]) / (f3Win[1] - f3Win[0]), 0, 1);
  const showF3 = t >= f3Win[0] - 0.02;
  // el H viaja con el agua: antes del traslado se lo dibuja en H2A_W
  const Hx = lerp(Hx1, Hx2, wTravel);
  const Hy = lerp(Hy1, Hy2, wTravel);

  // ---- estados ----
  const o1Anion = f1 * (1 - f2); // O1 toma el π del carbonilo
  const enolatePi = f1 * (1 - f2); // π nuevo Cα=C1
  const o5Anion = f2 * (1 - f3); // O5 toma el π del segundo carbonilo
  const dbC1O1 = Math.max(1 - f1, f2); // el C=O del donante va y vuelve
  const dbC5O5 = 1 - f2; // el C=O del aceptor muere en la fase 2
  const o5hBond = f3; // el O–H del producto
  const wH2aBond = wH1Bond * (1 - f3); // el agua porta su H retirado...
  const ohChargeOn = 1 - f1; // la base pierde el "−" al volverse agua
  const wChargeOn = f3; // ...y lo recupera al donarlo

  // ---- geometría de las flechas ----
  // F1: par del OH⁻ → Hα
  const a1tail = { x: W_START.x + unit(W_START, H2A).x * 36, y: W_START.y + unit(W_START, H2A).y * 36 };
  const a1head = { x: H2A.x + unit(H2A, W_START).x * 13, y: H2A.y + unit(H2A, W_START).y * 13 };
  const a1p1 = { x: (a1tail.x + a1head.x) / 2 - 22, y: (a1tail.y + a1head.y) / 2 + 8 };
  // F1: σ(Cα–H) → π(Cα=C1)
  const a2tail = { x: mid(C2, H2A).x - 12, y: mid(C2, H2A).y + 6 };
  const a2head = { x: mid(C2, C1).x + 4, y: C2.y - 18 };
  const a2p1 = { x: (a2tail.x + a2head.x) / 2 - 4, y: (a2tail.y + a2head.y) / 2 - 32 };
  // F1: π(C1=O1) → O1
  const a3tail = { x: C1.x + PI_OFF + 3, y: mid(C1, O1).y - 12 };
  const a3head = { x: O1.x + 18, y: O1.y + 9 };
  const a3p1 = { x: (a3tail.x + a3head.x) / 2 + 16, y: (a3tail.y + a3head.y) / 2 - 8 };
  // F2: par del O1⁻ → rearma C1=O1
  const a4tail = { x: O1.x + 2, y: O1.y - 34 };
  const a4head = { x: C1.x + PI_OFF + 8, y: C1.y - 40 };
  const a4p1 = { x: (a4tail.x + a4head.x) / 2 + 22, y: (a4tail.y + a4head.y) / 2 + 4 };
  // F2: π del enolato → C5
  const a5tail = { x: mid(C2, C1).x + 2, y: C2.y - 10 };
  const a5head = { x: C5.x - 30, y: C5.y - 12 };
  const a5p1 = { x: (a5tail.x + a5head.x) / 2 - 8, y: (a5tail.y + a5head.y) / 2 - 34 };
  // F2: π(C5=O5) → O5
  const a6tail = { x: C5.x + PI_OFF + 3, y: mid(C5, O5).y - 12 };
  const a6head = { x: O5.x + 18, y: O5.y + 9 };
  const a6p1 = { x: (a6tail.x + a6head.x) / 2 + 16, y: (a6tail.y + a6head.y) / 2 - 8 };
  // F3: par del O5⁻ → H devuelto (gancho amplio: el enlace O–H es corto,
  // así que el arco se infla hacia arriba-izquierda para que se lea)
  const a7tail = { x: O5.x + unit(O5, H2A_F).x * 22, y: O5.y + unit(O5, H2A_F).y * 22 };
  const a7head = { x: H2A_F.x + unit(H2A_F, O5).x * 11, y: H2A_F.y + unit(H2A_F, O5).y * 11 };
  const a7p1 = { x: (a7tail.x + a7head.x) / 2 - 24, y: (a7tail.y + a7head.y) / 2 - 18 };
  // F3: σ(O–H) del agua → O del agua (mismo truco: gancho ancho)
  const a8tail = { x: mid(W_FINAL, H2A_F).x + 6, y: mid(W_FINAL, H2A_F).y - 4 };
  const a8head = { x: W_FINAL.x + 10, y: W_FINAL.y + 14 };
  const a8p1 = { x: (a8tail.x + a8head.x) / 2 + 18, y: (a8tail.y + a8head.y) / 2 - 10 };

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
        {/* esqueleto del donante */}
        <line x1={C2.x} y1={C2.y} x2={C1.x} y2={C1.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C1.x} y1={C1.y} x2={H1C.x} y2={H1C.y} stroke="var(--bond)" strokeWidth={3} />
        {/* C1=O1 del donante: el π se va con la desprotonación y vuelve en la fase 2 */}
        <line x1={C1.x} y1={C1.y} x2={O1.x} y2={O1.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C1.x + PI_OFF} y1={C1.y} x2={O1.x + PI_OFF} y2={O1.y} stroke="var(--bond)" strokeWidth={3} opacity={dbC1O1} />
        {/* el π del enolato (Cα=C1), sólo mientras dura el enolato */}
        <line x1={C2.x} y1={C2.y - PI_OFF} x2={C1.x} y2={C1.y - PI_OFF} stroke="var(--bond)" strokeWidth={3} opacity={enolatePi} />
        {/* hidrógenos del Cα; el retirado se apaga con su viaje */}
        <line x1={C2.x} y1={C2.y} x2={H2A.x} y2={H2A.y} stroke="var(--bond)" strokeWidth={3} opacity={1 - h1Travel} />
        <line x1={C2.x} y1={C2.y} x2={H2B.x} y2={H2B.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C2.x} y1={C2.y} x2={H2C.x} y2={H2C.y} stroke="var(--bond)" strokeWidth={3} />

        {/* esqueleto del aceptor */}
        <line x1={C5.x} y1={C5.y} x2={C4.x} y2={C4.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C5.x} y1={C5.y} x2={H5.x} y2={H5.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C5.x} y1={C5.y} x2={O5.x} y2={O5.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C5.x + PI_OFF} y1={C5.y} x2={O5.x + PI_OFF} y2={O5.y} stroke="var(--bond)" strokeWidth={3} opacity={dbC5O5} />
        {/* el enlace nuevo Cα–C5: aparece con la fase 2 */}
        <line x1={C2.x} y1={C2.y} x2={C5.x} y2={C5.y} stroke="var(--bond)" strokeWidth={3} opacity={f2} />
        {/* O5–H del producto */}
        <line x1={O5.x} y1={O5.y} x2={H2A_F.x} y2={H2A_F.y} stroke="var(--bond)" strokeWidth={3} opacity={o5hBond} />

        {/* el agua / la base: O con su H propio y el H retirado de paso */}
        <line x1={Wx} y1={Wy} x2={Wx + W_H_OFF.x} y2={Wy + W_H_OFF.y} stroke="var(--bond)" strokeWidth={2.5} />
        <line x1={Wx} y1={Wy} x2={Hx1} y2={Hy1} stroke="var(--bond)" strokeWidth={2.5} opacity={wH2aBond} />

        {/* pares libres de la base / agua */}
        <LonePair cx={Wx} cy={Wy} dx={-34} dy={-16} color="var(--e-in)" opacity={1} />
        <LonePair cx={Wx} cy={Wy} dx={-30} dy={20} color="var(--e-in)" opacity={1} />
        {/* el par donante: apunta al Hα mientras ataca; tras la fase 3 la base
            renace con un tercer par */}
        <LonePair cx={W_START.x} cy={W_START.y} dx={unit(W_START, H2A).x * 34} dy={unit(W_START, H2A).y * 34} color="var(--e-in)" opacity={1 - f1} />
        <LonePair cx={Wx} cy={Wy} dx={-12} dy={-34} color="var(--e-in)" opacity={wChargeOn} />

        {/* pares libres de O1 (dos siempre; el tercero es el "−" del enolato) */}
        <LonePair cx={O1.x} cy={O1.y} dx={-34} dy={4} color="var(--e-in)" opacity={1} />
        <LonePair cx={O1.x} cy={O1.y} dx={34} dy={4} color="var(--e-in)" opacity={1} />
        <LonePair cx={O1.x} cy={O1.y} dx={2} dy={-34} color="var(--e-in)" opacity={o1Anion} />
        {/* pares libres de O5 */}
        <LonePair cx={O5.x} cy={O5.y} dx={-34} dy={4} color="var(--e-in)" opacity={1} />
        <LonePair cx={O5.x} cy={O5.y} dx={34} dy={4} color="var(--e-in)" opacity={1} />
        <LonePair cx={O5.x} cy={O5.y} dx={-2} dy={-34} color="var(--e-in)" opacity={o5Anion} />

        {/* flechas fase 1 (tres, concertadas) */}
        {showF1 && (
          <>
            <CurvedArrow static={figure} p0={a1tail} p1={a1p1} p2={a1head} progress={f1} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a2tail} p1={a2p1} p2={a2head} progress={f1} color="var(--e-out)" />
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
        {/* flechas fase 3 (dos) */}
        {showF3 && (
          <>
            <CurvedArrow static={figure} p0={a7tail} p1={a7p1} p2={a7head} progress={f3} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a8tail} p1={a8p1} p2={a8head} progress={f3} color="var(--e-out)" />
          </>
        )}

        {/* átomos del donante */}
        <circle cx={C2.x} cy={C2.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C2.x} y={C2.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
          C
        </text>
        <circle cx={C1.x} cy={C1.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C1.x} y={C1.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
          C
        </text>
        <circle cx={O1.x} cy={O1.y} r={18} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
        <text x={O1.x} y={O1.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          O
        </text>
        {/* el "−" del enolato vive en O1 */}
        <text x={O1.x + 26} y={O1.y - 20} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)" opacity={o1Anion}>
          –
        </text>

        {/* átomos del aceptor */}
        <circle cx={C5.x} cy={C5.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C5.x} y={C5.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
          C
        </text>
        <circle cx={C4.x} cy={C4.y} r={21} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C4.x} y={C4.y} dy={4} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={11}>
          CH₃
        </text>
        <circle cx={O5.x} cy={O5.y} r={18} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
        <text x={O5.x} y={O5.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          O
        </text>
        {/* el "−" del alcóxido vive en O5 */}
        <text x={O5.x + 26} y={O5.y - 20} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)" opacity={o5Anion}>
          –
        </text>

        {/* hidrógenos fijos */}
        {[H1C, H2B, H2C, H5].map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
            <text x={p.x} y={p.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>
              H
            </text>
          </g>
        ))}

        {/* el H que se transfiere: primero a la base, después al alcóxido */}
        <circle cx={Hx} cy={Hy} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
        <text x={Hx} y={Hy} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>
          H
        </text>

        {/* la base / agua */}
        <circle cx={Wx} cy={Wy} r={18} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
        <text x={Wx} y={Wy} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          O
        </text>
        <circle cx={Wx + W_H_OFF.x} cy={Wy + W_H_OFF.y} r={11} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
        <text x={Wx + W_H_OFF.x} y={Wy + W_H_OFF.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9}>
          H
        </text>
        {/* el "−" de la base: al empezar y al renacer al final */}
        <text x={W_START.x - 38} y={W_START.y + 24} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)" opacity={ohChargeOn}>
          –
        </text>
        <text x={W_FINAL.x - 40} y={W_FINAL.y + 22} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)" opacity={wChargeOn}>
          –
        </text>
      </g>
    </svg>
  );
}
