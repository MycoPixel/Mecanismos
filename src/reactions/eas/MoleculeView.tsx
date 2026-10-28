import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep, type Point } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// Nitración del benceno (SEAr): C6H6 + NO2⁺ → ion arenio → C6H5–NO2 + H3O⁺.
//
//   FASE 1 (tres flechas concertadas): el par π del anillo ataca al N del
//   nitronio; el par π del N=O "interior" pasa a su oxígeno (el nitrógeno no
//   puede exceder su octeto: para aceptar el enlace C–N tiene que soltar un π)
//   y un π del anillo se corre una posición. Queda el ion arenio: C1 es sp³
//   (con su H y el NO2), la aromaticidad está rota y el catión queda en C4,
//   el carbono para (los otros contribuyentes lo ponen en los orto).
//
//   FASE 2 (tres flechas concertadas): el agua toma el protón de C1, el par
//   del enlace C–H vuelve al anillo y corre el π siguiente: la aromaticidad
//   se restaura y queda el nitrobenceno + hidronio (el ácido se regenera).
//
// Contabilidad de cargas (suma = +1 en todos los frames):
//   benceno (0) + NO2⁺ (+1) → arenio: C4 (+1), N (+1), O (−1) → nitrobenceno
//   (N⁺ y O⁻ internos se cancelan) + H3O⁺ (+1). El "+" de C4 y el de la
//   hidronio se intercambian con opacidades complementarias.

const RC = { x: 450, y: 215 }; // centro del anillo
const R = 78;

function vertex(angleDeg: number): Point {
  const a = (angleDeg * Math.PI) / 180;
  return { x: RC.x + R * Math.cos(a), y: RC.y + R * Math.sin(a) };
}
const C1 = vertex(0);
const C2 = vertex(-60);
const C3 = vertex(-120);
const C4 = vertex(180);
const C5 = vertex(120);
const C6 = vertex(60);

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
function unit(a: Point, b: Point): Point {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

// El H de C1 es el que el electrófilo va a reemplazar: va arriba-derecha para
// dejar libre el flanco por donde entra el nitronio.
const H_C1 = { x: C1.x + 30, y: C1.y - 44 };

// Hidrógenos radiales del resto del anillo (no participan).
const RING_H = [C2, C3, C4, C5, C6].map((c) => ({
  x: RC.x + ((c.x - RC.x) / R) * (R + 50),
  y: RC.y + ((c.y - RC.y) / R) * (R + 50),
}));

// Nitronio: lineal O=N=O. El N entra desde la derecha y aterriza al flanco
// derecho-abajo de C1. Los oxígenos parten alineados con el eje de ataque y
// reacomodan hacia su lugar final mientras el nitro se forma.
const N_START = { x: 740, y: 180 };
const N_FINAL = { x: C1.x + 72, y: C1.y + 16 };
const O_UP_FINAL = { x: N_FINAL.x + 34, y: N_FINAL.y - 52 }; // doble enlace
const O_DN_FINAL = { x: N_FINAL.x + 34, y: N_FINAL.y + 52 }; // simple, con la carga

// Agua: entra por abajo a la derecha y toma el protón de C1.
const W_START = { x: 680, y: 380 };
const W_FINAL = { x: 620, y: 330 };
const W_H1_OFF = { x: 44, y: -12 };
const W_H2_OFF = { x: 12, y: 44 };
const H_NEW_OFF = { x: -22, y: -38 }; // posición final del protón transferido

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  // ---- el nitronio se acerca a C1 ----
  const nTravel = smoothstep(clamp((t - 0.02) / 0.18, 0, 1)); // 0.02 → 0.20
  const Nx = lerp(N_START.x, N_FINAL.x, nTravel);
  const Ny = lerp(N_START.y, N_FINAL.y, nTravel);

  // ---- fase 1: ataque del π al N (ventana de tres flechas) ----
  const addWin: [number, number] = [0.16, 0.42];
  const addProg = clamp((t - addWin[0]) / (addWin[1] - addWin[0]), 0, 1);
  const showAdd = t >= addWin[0] - 0.02 && t < 0.54;
  const morph = smoothstep(addProg); // los O se reacomodan con el ataque

  // ---- fase 2: desprotonación (ventana de tres flechas) ----
  const wTravel = smoothstep(clamp((t - 0.46) / 0.2, 0, 1)); // 0.46 → 0.66
  const Wx = lerp(W_START.x, W_FINAL.x, wTravel);
  const Wy = lerp(W_START.y, W_FINAL.y, wTravel);
  const hTravel = smoothstep(clamp((t - 0.68) / 0.18, 0, 1)); // 0.68 → 0.86
  const Hx = lerp(H_C1.x, W_FINAL.x + H_NEW_OFF.x, hTravel);
  const Hy = lerp(H_C1.y, W_FINAL.y + H_NEW_OFF.y, hTravel);
  const deprotWin: [number, number] = [0.6, 0.86];
  const deprotProg = clamp((t - deprotWin[0]) / (deprotWin[1] - deprotWin[0]), 0, 1);
  const showDeprot = t >= deprotWin[0] - 0.02 && t < 0.94;

  // ---- posiciones de los oxígenos del nitro ----
  // En el nitronio están alineados con el eje de aproximación; giran a sus
  // lugares finales (uno arriba con doble enlace, otro abajo con carga −).
  const axis = unit(N_START, N_FINAL);
  const oA = {
    x: lerp(Nx + axis.x * 52, O_DN_FINAL.x, morph),
    y: lerp(Ny + axis.y * 52, O_DN_FINAL.y, morph),
  };
  const oB = {
    x: lerp(Nx - axis.x * 52, O_UP_FINAL.x, morph),
    y: lerp(Ny - axis.y * 52, O_UP_FINAL.y, morph),
  };

  // ---- estados ----
  // Benceno: C1=C2, C3=C4, C5=C6. Arenio: C2=C3, C5=C6, catión en C4.
  // Producto: C1=C2, C3=C4, C5=C6 (aromático de vuelta).
  const db12 = Math.max(1 - addProg, deprotProg);
  const db23 = addProg * (1 - deprotProg);
  const db34 = Math.max(1 - addProg, deprotProg);
  const db56 = 1;

  const cnBond = addProg; // el enlace C1–N aparece con el ataque y queda
  const c1hBond = 1 - deprotProg; // el enlace C1–H se rompe al final
  const noaDouble = 1 - addProg; // el N=O "interior" pierde su π al atacar
  const oDn3rdLP = addProg; // el O que recibe el π del N gana par y carga
  const wBondH = hTravel; // el nuevo enlace O–H de la hidronio
  const wVis = smoothstep(clamp((t - 0.46) / 0.08, 0, 1));

  // cargas: el "+" de C4 (arenio) y el "+" de la hidronio se intercambian
  const c4Pos = addProg * (1 - deprotProg);
  const hydroniumPos = deprotProg;

  // ---- geometría de las flechas de la fase 1 ----
  // Flecha 1: π(C1=C2) → N. La cabeza sigue al N mientras se acerca.
  const a1tail = mid(C1i, C2i);
  const a1dir = unit(a1tail, { x: Nx, y: Ny });
  const a1head = { x: Nx + a1dir.x * 26, y: Ny + a1dir.y * 26 };
  const a1p1 = { x: (a1tail.x + a1head.x) / 2 + 10, y: (a1tail.y + a1head.y) / 2 - 30 };

  // Flecha 2: π(N=O interior) → O. Cola sobre la línea N–O, cabeza en el O.
  const a2mid = mid({ x: Nx, y: Ny }, oA);
  const oAdir = unit({ x: Nx, y: Ny }, oA);
  const a2tail = { x: a2mid.x + oAdir.x * 6, y: a2mid.y + oAdir.y * 6 };
  const a2head = { x: oA.x + oAdir.x * 24, y: oA.y + oAdir.y * 24 };
  const a2p1 = { x: (a2tail.x + a2head.x) / 2 + 26, y: (a2tail.y + a2head.y) / 2 + 4 };

  // Flecha 3: π(C3=C4) → π(C2=C3). El arco se mete al centro del anillo (por
  // afuera cruzaría el átomo C2).
  const a3tail = mid(C3i, C4i);
  const a3head = mid(C2i, C3i);
  const a3p1 = { x: (a3tail.x + a3head.x) / 2 - 11, y: (a3tail.y + a3head.y) / 2 + 19 };

  // ---- geometría de las flechas de la fase 2 ----
  // Flecha 4: par del agua → protón de C1. La cola sale del par donado del
  // agua (que apunta al H) y la cabeza queda corta del H.
  const wLpDon = {
    x: Wx + unit(W_FINAL, H_C1).x * 36,
    y: Wy + unit(W_FINAL, H_C1).y * 36,
  };
  const a4tail = wLpDon;
  const hDir = unit(H_C1, W_FINAL);
  const a4head = { x: H_C1.x + hDir.x * 13, y: H_C1.y + hDir.y * 13 };
  const a4p1 = { x: (a4tail.x + a4head.x) / 2 - 26, y: (a4tail.y + a4head.y) / 2 - 6 };

  // Flecha 5: par del enlace C1–H → π(C1=C2). Cola anclada en el punto medio
  // PRE del enlace (el H se mueve después), cabeza sobre la línea interior.
  const a5tail = mid(C1, H_C1);
  const a5head = { x: mid(C1i, C2i).x + 6, y: mid(C1i, C2i).y - 14 };
  const a5p1 = { x: (a5tail.x + a5head.x) / 2 + 4, y: (a5tail.y + a5head.y) / 2 - 24 };

  // Flecha 6: π(C2=C3) → π(C3=C4). Inversa del corrimiento de la fase 1.
  const a6tail = mid(C2i, C3i);
  const a6head = mid(C3i, C4i);
  const a6p1 = { x: (a6tail.x + a6head.x) / 2 - 11, y: (a6tail.y + a6head.y) / 2 + 19 };

  // segundas líneas del N=O: perpendiculares dinámicas
  const perpOB = unit({ x: Nx, y: Ny }, oB);
  const pOB = { x: -perpOB.y, y: perpOB.x };
  const perpOA = unit({ x: Nx, y: Ny }, oA);
  const pOA = { x: -perpOA.y, y: perpOA.x };
  const PI_OFF = 5;

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
        {/* esqueleto del anillo */}
        <line x1={C1.x} y1={C1.y} x2={C2.x} y2={C2.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C2.x} y1={C2.y} x2={C3.x} y2={C3.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C3.x} y1={C3.y} x2={C4.x} y2={C4.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C4.x} y1={C4.y} x2={C5.x} y2={C5.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C5.x} y1={C5.y} x2={C6.x} y2={C6.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C6.x} y1={C6.y} x2={C1.x} y2={C1.y} stroke="var(--bond)" strokeWidth={3} />
        {/* segundas líneas (el π del anillo va y viene) */}
        <line x1={C1i.x} y1={C1i.y} x2={C2i.x} y2={C2i.y} stroke="var(--bond)" strokeWidth={3} opacity={db12} />
        <line x1={C2i.x} y1={C2i.y} x2={C3i.x} y2={C3i.y} stroke="var(--bond)" strokeWidth={3} opacity={db23} />
        <line x1={C3i.x} y1={C3i.y} x2={C4i.x} y2={C4i.y} stroke="var(--bond)" strokeWidth={3} opacity={db34} />
        <line x1={C5i.x} y1={C5i.y} x2={C6i.x} y2={C6i.y} stroke="var(--bond)" strokeWidth={3} opacity={db56} />

        {/* enlaces del nitro */}
        <line x1={C1.x} y1={C1.y} x2={Nx} y2={Ny} stroke="var(--bond)" strokeWidth={3} opacity={cnBond} />
        <line x1={Nx} y1={Ny} x2={oA.x} y2={oA.y} stroke="var(--bond)" strokeWidth={3} />
        {/* segunda línea del N=O "interior": sólo mientras es nitronio */}
        <line
          x1={Nx + pOA.x * PI_OFF}
          y1={Ny + pOA.y * PI_OFF}
          x2={oA.x + pOA.x * PI_OFF}
          y2={oA.y + pOA.y * PI_OFF}
          stroke="var(--bond)"
          strokeWidth={3}
          opacity={noaDouble}
        />
        <line x1={Nx} y1={Ny} x2={oB.x} y2={oB.y} stroke="var(--bond)" strokeWidth={3} />
        <line
          x1={Nx + pOB.x * PI_OFF}
          y1={Ny + pOB.y * PI_OFF}
          x2={oB.x + pOB.x * PI_OFF}
          y2={oB.y + pOB.y * PI_OFF}
          stroke="var(--bond)"
          strokeWidth={3}
        />

        {/* enlaces de C1 y del agua */}
        <line x1={C1.x} y1={C1.y} x2={Hx} y2={Hy} stroke="var(--bond)" strokeWidth={3} opacity={c1hBond} />
        <line x1={Wx} y1={Wy} x2={Wx + W_H1_OFF.x} y2={Wy + W_H1_OFF.y} stroke="var(--bond)" strokeWidth={2.5} opacity={wVis} />
        <line x1={Wx} y1={Wy} x2={Wx + W_H2_OFF.x} y2={Wy + W_H2_OFF.y} stroke="var(--bond)" strokeWidth={2.5} opacity={wVis} />
        <line x1={Wx} y1={Wy} x2={Hx} y2={Hy} stroke="var(--bond)" strokeWidth={2.5} opacity={wBondH} />

        {/* hidrógenos del anillo */}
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

        {/* orbital p vacío del C4 y su "+" (sólo en el arenio) */}
        {c4Pos > 0.01 && (
          <>
            <circle cx={C4.x} cy={C4.y - 30} r={13} fill="none" stroke="var(--e-out)" strokeWidth={1.5} strokeDasharray="3,3" opacity={c4Pos * 0.9} />
            <circle cx={C4.x} cy={C4.y + 30} r={13} fill="none" stroke="var(--e-out)" strokeWidth={1.5} strokeDasharray="3,3" opacity={c4Pos * 0.9} />
          </>
        )}
        <text x={C4.x - 28} y={C4.y - 22} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={c4Pos}>
          +
        </text>

        {/* nitronio / nitro */}
        <circle cx={Nx} cy={Ny} r={16} fill="var(--nitrogen)" stroke="var(--nitrogen-stroke)" strokeWidth={2} />
        <text x={Nx} y={Ny} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={12}>
          N
        </text>
        <text x={Nx - 12} y={Ny - 34} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)">
          +
        </text>
        <circle cx={oA.x} cy={oA.y} r={18} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
        <text x={oA.x} y={oA.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          O
        </text>
        {/* el "−" del oxígeno que recibió el π del N: aparece con el ataque */}
        <text x={oA.x + 26} y={oA.y + 40} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)" opacity={oDn3rdLP}>
          –
        </text>
        <circle cx={oB.x} cy={oB.y} r={18} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
        <text x={oB.x} y={oB.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          O
        </text>
        {/* pares libres: 2 en cada O del nitronio; el interior gana el tercero
            cuando recibe el par π del N */}
        <LonePair cx={oA.x} cy={oA.y} dx={4} dy={31} color="var(--e-in)" opacity={1} />
        <LonePair cx={oA.x} cy={oA.y} dx={27} dy={16} color="var(--e-in)" opacity={1} />
        <LonePair cx={oA.x} cy={oA.y} dx={25} dy={39} color="var(--e-in)" opacity={oDn3rdLP} />
        <LonePair cx={oB.x} cy={oB.y} dx={27} dy={-16} color="var(--e-in)" opacity={1} />
        <LonePair cx={oB.x} cy={oB.y} dx={4} dy={-31} color="var(--e-in)" opacity={1} />

        {/* el H de C1 (viaja hacia el agua al final) */}
        <circle cx={Hx} cy={Hy} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
        <text x={Hx} y={Hy} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>
          H
        </text>

        {/* agua / hidronio */}
        <circle cx={Wx} cy={Wy} r={18} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} opacity={wVis} />
        <text x={Wx} y={Wy} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13} opacity={wVis}>
          O
        </text>
        {/* par donado: se apaga al volverse el enlace O–H; el otro queda */}
        <LonePair cx={Wx} cy={Wy} dx={unit(W_FINAL, H_C1).x * 36} dy={unit(W_FINAL, H_C1).y * 36} color="var(--e-in)" opacity={wVis * (1 - wBondH)} />
        <LonePair cx={Wx} cy={Wy} dx={-36} dy={10} color="var(--e-in)" opacity={wVis} />
        {/* el "+" de la hidronio aparece cuando el agua ya tiene tres H */}
        <text x={Wx - 34} y={Wy - 34} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={hydroniumPos}>
          +
        </text>
        <circle cx={Wx + W_H1_OFF.x} cy={Wy + W_H1_OFF.y} r={11} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} opacity={wVis} />
        <text x={Wx + W_H1_OFF.x} y={Wy + W_H1_OFF.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9} opacity={wVis}>
          H
        </text>
        <circle cx={Wx + W_H2_OFF.x} cy={Wy + W_H2_OFF.y} r={11} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} opacity={wVis} />
        <text x={Wx + W_H2_OFF.x} y={Wy + W_H2_OFF.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9} opacity={wVis}>
          H
        </text>

        {/* flechas de la fase 1 (tres, concertadas) */}
        {showAdd && (
          <>
            <CurvedArrow static={figure} p0={a1tail} p1={a1p1} p2={a1head} progress={addProg} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a2tail} p1={a2p1} p2={a2head} progress={addProg} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a3tail} p1={a3p1} p2={a3head} progress={addProg} color="var(--e-in)" />
          </>
        )}
        {/* flechas de la fase 2 (tres, concertadas) */}
        {showDeprot && (
          <>
            <CurvedArrow static={figure} p0={a4tail} p1={a4p1} p2={a4head} progress={deprotProg} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a5tail} p1={a5p1} p2={a5head} progress={deprotProg} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a6tail} p1={a6p1} p2={a6head} progress={deprotProg} color="var(--e-in)" />
          </>
        )}
      </g>
    </svg>
  );
}
