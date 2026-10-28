import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep, type Point } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// SNAr por adición–eliminación: p-bromonitrobenceno + HO⁻ → fenol + Br⁻.
//
//   C1 ──── Br                    C1 ──── OH        Br⁻
//  /  \      anillo aromático    /  \   (aromaticidad restaurada)
//  ... NO2 en para (C4)          ... NO2 en para
//
// Estructura de la animación (misma disciplina de contabilidad que Grignard):
//
// FASE A (adición, 3 flechas concertadas):
//   1) par libre del O⁻ del hidróxido → C1 (el carbono que lleva el Br)
//   2) π(C1=C2) → π(C2=C3)   (el par se corre un eslabón)
//   3) π(C3=C4) → par libre en C4 (el carbono del NO2)
//   Resultado: C1 queda sp³ (Br y OH a la vez), aromaticidad rota, y la carga
//   negativa queda EN EL CARBONO DEL NO2: ese es el contribuyente de resonancia
//   que justifica todo el mecanismo (paso "por qué importa el nitro").
//
// FASE B (eliminación, 3 flechas concertadas, las de vuelta):
//   1) par de C4 → π(C3=C4)   2) π(C2=C3) → π(C1=C2)   3) C1–Br → Br⁻
//   La aromaticidad vuelve y el Br se va con el par del enlace.
//
// Contabilidad de cargas (suma = −1 en todos los frames):
//   HO⁻ (−1) → anión de Meisenheimer: C4 (−1) y el O del fenol neutro (0)
//   → productos: Br⁻ (−1) y el anillo neutro (0). Las dos cargas que se
//   intercambian (O↔C4 y C4↔Br) usan opacidades complementarias que suman 1.
//
// Geometría: hexágono regular centrado en RC con radio R. La segunda línea de
// cada enlace doble se obtiene escalando los dos vértices hacia el centro
// (factor INNER): paralela al enlace, acortada, y siempre adentro.

const RC = { x: 450, y: 200 }; // centro del anillo
const R = 78;

function vertex(angleDeg: number): Point {
  const a = (angleDeg * Math.PI) / 180;
  return { x: RC.x + R * Math.cos(a), y: RC.y + R * Math.sin(a) };
}

// C1 a la derecha (lleva el Br), C4 a la izquierda (lleva el NO2).
const C1 = vertex(0);
const C2 = vertex(-60);
const C3 = vertex(-120);
const C4 = vertex(180);
const C5 = vertex(120);
const C6 = vertex(60);

// Vértices escalados hacia el centro: extremos de las líneas interiores de
// los enlaces dobles.
const INNER = 0.86;
function inner(p: Point): Point {
  return { x: RC.x + (p.x - RC.x) * INNER, y: RC.y + (p.y - RC.y) * INNER };
}
const C1i = inner(C1);
const C2i = inner(C2);
const C3i = inner(C3);
const C4i = inner(C4);
const C5i = inner(C5);
const C6i = inner(C6);

function mid(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

// Grupo nitro sobre C4 (estático toda la animación): N en el eje horizontal,
// un O arriba con doble enlace y un O abajo con enlace simple y carga "−".
const N = { x: C4.x - 78, y: C4.y };
const O_UP = { x: N.x - 46, y: N.y - 52 };
const O_DN = { x: N.x - 46, y: N.y + 52 };

// Offset perpendicular para la segunda línea del N=O.
const NO_DIR = { x: O_UP.x - N.x, y: O_UP.y - N.y };
const NO_LEN = Math.hypot(NO_DIR.x, NO_DIR.y);
const NO_PERP = { x: -NO_DIR.y / NO_LEN, y: NO_DIR.x / NO_LEN };
const PI_OFF = 5;

// Br del sustrato, a la derecha de C1. Al eliminarse viaja más a la derecha.
const BR_BONDED = { x: C1.x + 80, y: C1.y };
const BR_FAR = { x: BR_BONDED.x + 132, y: C1.y + 10 };

// Hidróxido: entra desde abajo a la derecha y termina unido a C1 por abajo.
// C1 tiene enlaces hacia C2 (arriba-izquierda), C6 (abajo-izquierda) y Br
// (derecha): el hueco libre es abajo-derecha. El enlace C–O queda LARGO
// (~110 px, como el C–Me de Grignard): es lo que deja aire para que la flecha
// de ataque siga siendo legible cuando el O ya llegó — si el O terminara a 60
// px de C1, la cola (el par donado, a mitad de camino) quedaría casi pegada a
// la cabeza y la flecha se esfumaba justo cuando se completa.
const O_START = { x: 640, y: 370 };
const O_FINAL = { x: C1.x + 60, y: C1.y + 92 };
const H_OFF = { x: 46, y: -4 };

// Pares libres del O del hidróxido. El donado apunta hacia C1 y es la cola
// de la flecha 1; los otros dos sobreviven al ataque (el O pasa de tres pares
// y carga − a dos pares y neutro: el par donado SE CONVIERTE en el enlace C–O).
const O_LP_DON = { x: -26, y: -37 };
const O_LP_A = { x: 2, y: 44 };
const O_LP_B = { x: -40, y: 10 };

// Par libre y carga del C4 en el intermediario (abajo-izquierda, el lado libre:
// arriba-izquierda está el O de arriba del nitro y a la derecha el anillo).
const C4_LP = { x: -34, y: 28 };
const C4_CHARGE = { x: -22, y: 52 };

// Pares libres estáticos.
const O_UP_LP = [
  { x: -34, y: -24 },
  { x: -8, y: -44 },
];
const O_DN_LP = [
  { x: -36, y: 22 },
  { x: -10, y: 42 },
  { x: 22, y: 34 },
];
const BR_LP = [
  { x: 0, y: -32 },
  { x: 0, y: 32 },
  { x: 34, y: 0 },
];

// Hidrógenos del anillo en C2, C3, C5 y C6 (C1 lleva Br y C4 lleva el NO2).
const RING_H = [C2, C3, C5, C6].map((c) => ({
  x: RC.x + ((c.x - RC.x) / R) * (R + 50),
  y: RC.y + ((c.y - RC.y) / R) * (R + 50),
}));

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  // ---- el hidróxido se acerca a C1 ----
  const travel = smoothstep(clamp((t - 0.02) / 0.2, 0, 1)); // 0.02 → 0.22
  const Ox = lerp(O_START.x, O_FINAL.x, travel);
  const Oy = lerp(O_START.y, O_FINAL.y, travel);
  const Hx = Ox + H_OFF.x;
  const Hy = Oy + H_OFF.y;

  // ---- fase A: adición (ventana de las tres flechas) ----
  const addWin: [number, number] = [0.16, 0.4];
  const addProg = clamp((t - addWin[0]) / (addWin[1] - addWin[0]), 0, 1);
  const showAdd = t >= addWin[0] - 0.02 && t < 0.5;

  // ---- fase B: eliminación (ventana de las tres flechas de vuelta) ----
  const elimWin: [number, number] = [0.6, 0.86];
  const elimProg = clamp((t - elimWin[0]) / (elimWin[1] - elimWin[0]), 0, 1);
  const showElim = t >= elimWin[0] - 0.02 && t < 0.94;

  // ---- opacidades de los enlaces dobles del anillo ----
  // Benceno: C1=C2, C3=C4, C5=C6. Tras la adición: C2=C3, C5=C6 y anión en C4.
  // Tras la eliminación: de nuevo C1=C2, C3=C4, C5=C6 (aromaticidad restaurada).
  const db12 = Math.max(1 - addProg, elimProg);
  const db23 = addProg * (1 - elimProg);
  const db34 = Math.max(1 - addProg, elimProg);
  const db56 = 1;

  // El enlace C–Br se mantiene hasta la eliminación, y ahí se rompe.
  const cbrBond = 1 - elimProg;
  // El enlace C–O aparece con la adición y ya no se va nunca.
  const coBond = addProg;

  // ---- contabilidad de cargas: siempre hay exactamente un "−" visible ----
  const ohCharge = 1 - addProg; // en el O del hidróxido
  const c4Charge = addProg * (1 - elimProg); // en el C4 (intermediario)
  const brCharge = elimProg; // en el Br que sale

  // El par donado del O se convierte en el enlace C–O; el cuarto par del Br
  // aparece exactamente cuando el enlace C–Br se rompe (es el mismo par).
  const oDonOpacity = 1 - addProg;
  const br4thOpacity = elimProg;

  // Br viaja hacia afuera durante la eliminación.
  const Brx = lerp(BR_BONDED.x, BR_FAR.x, smoothstep(elimProg));
  const Bry = lerp(BR_BONDED.y, BR_FAR.y, smoothstep(elimProg));

  // ---- geometría de las flechas de la fase A ----
  // Flecha 1: par del O⁻ → C1. La cola sigue al par mientras el O se acerca;
  // la cabeza queda fija a 26 px de C1 sobre el eje del futuro enlace (afuera
  // del átomo, como en Grignard), para que la flecha no resbale sobre el
  // carbono cuando el O aterriza.
  const a1tail = { x: Ox + O_LP_DON.x, y: Oy + O_LP_DON.y };
  const coLen = Math.hypot(O_FINAL.x - C1.x, O_FINAL.y - C1.y);
  const coUx = (O_FINAL.x - C1.x) / coLen;
  const coUy = (O_FINAL.y - C1.y) / coLen;
  const a1head = { x: C1.x + coUx * 26, y: C1.y + coUy * 26 };
  const a1dx = a1head.x - a1tail.x;
  const a1dy = a1head.y - a1tail.y;
  const a1len = Math.hypot(a1dx, a1dy) || 1;
  const a1bow = clamp(a1len * 0.3, 18, 38);
  // Arqueada hacia la derecha (el lado libre: a la izquierda está el anillo).
  const a1p1 = {
    x: a1tail.x + a1dx / 2 - (a1dy / a1len) * a1bow,
    y: a1tail.y + a1dy / 2 + (a1dx / a1len) * a1bow,
  };

  // Flecha 2: π(C1=C2) → π(C2=C3). Cola sobre la línea interior C1–C2, cabeza
  // sobre la línea interior C2–C3. El arco se mete hacia el CENTRO del anillo:
  // por afuera pasaría justo sobre el átomo C2, que está exactamente entre
  // las dos cabezas.
  const a2tail = mid(C1i, C2i);
  const a2head = mid(C2i, C3i);
  const a2p1 = { x: (a2tail.x + a2head.x) / 2 - 11, y: (a2tail.y + a2head.y) / 2 + 19 };

  // Flecha 3: π(C3=C4) → C4. Cola sobre la línea interior C3–C4, cabeza en el
  // lado de abajo-izquierda de C4, donde va a aparecer el par libre. El arco
  // pasa por el hueco que hay debajo de C4, entre el C5 y el nitro.
  const a3tail = mid(C3i, C4i);
  const a3head = { x: C4.x + C4_LP.x * 0.72, y: C4.y + C4_LP.y * 0.72 };
  const a3p1 = { x: (a3tail.x + a3head.x) / 2 - 44, y: (a3tail.y + a3head.y) / 2 + 36 };

  // ---- geometría de las flechas de la fase B ----
  // Flecha 4: par de C4 → π(C3=C4). El camino inverso de la flecha 3.
  const a4tail = { x: C4.x + C4_LP.x, y: C4.y + C4_LP.y };
  const a4head = { x: mid(C3i, C4i).x - 8, y: mid(C3i, C4i).y + 12 };
  const a4p1 = { x: (a4tail.x + a4head.x) / 2 - 35, y: (a4tail.y + a4head.y) / 2 + 44 };

  // Flecha 5: π(C2=C3) → π(C1=C2). Inversa de la flecha 2.
  const a5tail = mid(C2i, C3i);
  const a5head = mid(C1i, C2i);
  const a5p1 = { x: (a5tail.x + a5head.x) / 2 - 11, y: (a5tail.y + a5head.y) / 2 + 19 };

  // Flecha 6: enlace C–Br → Br. La cola va sobre el enlace (anclada en la
  // geometría del inicio de la ventana, como en Grignard) y la cabeza queda
  // corto del Br que ya se está alejando.
  const bondMid = mid(C1, BR_BONDED);
  const a6tail = { x: bondMid.x + 8, y: bondMid.y - 14 };
  const a6head = { x: BR_BONDED.x + 92, y: BR_BONDED.y + 2 };
  const a6p1 = { x: (a6tail.x + a6head.x) / 2 + 6, y: (a6tail.y + a6head.y) / 2 - 26 };

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
        {/* esqueleto del anillo: seis enlaces simples */}
        <line x1={C1.x} y1={C1.y} x2={C2.x} y2={C2.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C2.x} y1={C2.y} x2={C3.x} y2={C3.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C3.x} y1={C3.y} x2={C4.x} y2={C4.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C4.x} y1={C4.y} x2={C5.x} y2={C5.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C5.x} y1={C5.y} x2={C6.x} y2={C6.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C6.x} y1={C6.y} x2={C1.x} y2={C1.y} stroke="var(--bond)" strokeWidth={3} />
        {/* segundas líneas de los enlaces dobles: coexisten a opacidad completa
            mientras el doble enlace existe, sin cruces de opacidad */}
        <line x1={C1i.x} y1={C1i.y} x2={C2i.x} y2={C2i.y} stroke="var(--bond)" strokeWidth={3} opacity={db12} />
        <line x1={C2i.x} y1={C2i.y} x2={C3i.x} y2={C3i.y} stroke="var(--bond)" strokeWidth={3} opacity={db23} />
        <line x1={C3i.x} y1={C3i.y} x2={C4i.x} y2={C4i.y} stroke="var(--bond)" strokeWidth={3} opacity={db34} />
        <line x1={C5i.x} y1={C5i.y} x2={C6i.x} y2={C6i.y} stroke="var(--bond)" strokeWidth={3} opacity={db56} />

        {/* sustituyentes fijos del anillo */}
        <line x1={C1.x} y1={C1.y} x2={BR_BONDED.x} y2={BR_BONDED.y} stroke="var(--bond)" strokeWidth={3} opacity={cbrBond} />
        <line x1={C4.x} y1={C4.y} x2={N.x} y2={N.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={N.x} y1={N.y} x2={O_UP.x} y2={O_UP.y} stroke="var(--bond)" strokeWidth={3} />
        {/* segunda línea del N=O */}
        <line
          x1={N.x + NO_PERP.x * PI_OFF}
          y1={N.y + NO_PERP.y * PI_OFF}
          x2={O_UP.x + NO_PERP.x * PI_OFF}
          y2={O_UP.y + NO_PERP.y * PI_OFF}
          stroke="var(--bond)"
          strokeWidth={3}
        />
        <line x1={N.x} y1={N.y} x2={O_DN.x} y2={O_DN.y} stroke="var(--bond)" strokeWidth={3} />
        {/* enlace C1–O del hidróxido: aparece con la adición y queda para siempre */}
        <line x1={C1.x} y1={C1.y} x2={Ox} y2={Oy} stroke="var(--bond)" strokeWidth={3} opacity={coBond} />
        {/* enlace O–H del fenol: viaja con el oxígeno */}
        <line x1={Ox} y1={Oy} x2={Hx} y2={Hy} stroke="var(--bond)" strokeWidth={2.5} />

        {/* hidrógenos del anillo (no participan) */}
        {RING_H.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
            <text x={p.x} y={p.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>
              H
            </text>
          </g>
        ))}

        {/* átomos del anillo */}
        {[C1, C2, C3, C4, C5, C6].map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={19} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
            <text x={p.x} y={p.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={13}>
              C
            </text>
          </g>
        ))}

        {/* grupo nitro */}
        <circle cx={N.x} cy={N.y} r={16} fill="var(--nitrogen)" stroke="var(--nitrogen-stroke)" strokeWidth={2} />
        <text x={N.x} y={N.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={12}>
          N
        </text>
        <circle cx={O_UP.x} cy={O_UP.y} r={18} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
        <text x={O_UP.x} y={O_UP.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          O
        </text>
        <circle cx={O_DN.x} cy={O_DN.y} r={18} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
        <text x={O_DN.x} y={O_DN.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          O
        </text>
        {/* cargas fijas del nitro: + en el N y − en el O del enlace simple,
            siempre visibles, se cancelan entre sí */}
        <text x={N.x + 22} y={N.y - 22} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)">
          +
        </text>
        <text x={O_DN.x - 34} y={O_DN.y + 40} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)">
          –
        </text>
        {O_UP_LP.map((o, i) => (
          <LonePair key={i} cx={O_UP.x} cy={O_UP.y} dx={o.x} dy={o.y} color="var(--e-in)" opacity={1} />
        ))}
        {O_DN_LP.map((o, i) => (
          <LonePair key={i} cx={O_DN.x} cy={O_DN.y} dx={o.x} dy={o.y} color="var(--e-in)" opacity={1} />
        ))}

        {/* hidróxido / fenol */}
        <circle cx={Ox} cy={Oy} r={18} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
        <text x={Ox} y={Oy} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          O
        </text>
        {/* la carga del hidróxido se apaga al atacar: el par donado se volvió
            el enlace C–O, no desapareció */}
        <text
          x={Ox + 42}
          y={Oy + 36}
          fontFamily="JetBrains Mono"
          fontWeight={600}
          fontSize={16}
          fill="var(--e-in)"
          opacity={ohCharge}
        >
          –
        </text>
        <circle cx={Hx} cy={Hy} r={11} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
        <text x={Hx} y={Hy} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>
          H
        </text>
        <LonePair cx={Ox} cy={Oy} dx={O_LP_DON.x} dy={O_LP_DON.y} color="var(--e-in)" opacity={oDonOpacity} />
        <LonePair cx={Ox} cy={Oy} dx={O_LP_A.x} dy={O_LP_A.y} color="var(--e-in)" opacity={1} />
        <LonePair cx={Ox} cy={Oy} dx={O_LP_B.x} dy={O_LP_B.y} color="var(--e-in)" opacity={1} />

        {/* par libre y carga del anión en C4: aparecen con la adición y se
            apagan con la eliminación (el par VUELVE al anillo) */}
        <LonePair cx={C4.x} cy={C4.y} dx={C4_LP.x} dy={C4_LP.y} color="var(--e-in)" opacity={c4Charge} />
        <text
          x={C4.x + C4_CHARGE.x}
          y={C4.y + C4_CHARGE.y}
          fontFamily="JetBrains Mono"
          fontWeight={600}
          fontSize={16}
          fill="var(--e-in)"
          opacity={c4Charge}
        >
          –
        </text>

        {/* bromo: 3 pares como sustituyente; el cuarto (el del enlace C–Br)
            aparece exactamente cuando el enlace se rompe */}
        <circle cx={Brx} cy={Bry} r={22} fill="var(--bromine)" stroke="var(--bromine-stroke)" strokeWidth={2} />
        <text x={Brx} y={Bry} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          Br
        </text>
        <text
          x={Brx + 30}
          y={Bry + 28}
          fontFamily="JetBrains Mono"
          fontWeight={600}
          fontSize={16}
          fill="var(--e-out)"
          opacity={brCharge}
        >
          –
        </text>
        {BR_LP.map((o, i) => (
          <LonePair key={i} cx={Brx} cy={Bry} dx={o.x} dy={o.y} color="var(--e-out)" opacity={1} />
        ))}
        <LonePair cx={Brx} cy={Bry} dx={-34} dy={0} color="var(--e-out)" opacity={br4thOpacity} />

        {/* flechas de la adición (tres, concertadas) */}
        {showAdd && (
          <>
            <CurvedArrow static={figure} p0={a1tail} p1={a1p1} p2={a1head} progress={addProg} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a2tail} p1={a2p1} p2={a2head} progress={addProg} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a3tail} p1={a3p1} p2={a3head} progress={addProg} color="var(--e-in)" />
          </>
        )}
        {/* flechas de la eliminación (tres, concertadas) */}
        {showElim && (
          <>
            <CurvedArrow static={figure} p0={a4tail} p1={a4p1} p2={a4head} progress={elimProg} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a5tail} p1={a5p1} p2={a5head} progress={elimProg} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a6tail} p1={a6p1} p2={a6head} progress={elimProg} color="var(--e-out)" />
          </>
        )}
      </g>
    </svg>
  );
}
