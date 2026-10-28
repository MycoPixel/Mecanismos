import { CurvedArrow } from '../../engine/CurvedArrow';
import { clamp, lerp, smoothstep, type Point } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// Cicloadición [4+2] de Diels–Alder: butadieno + etileno → ciclohexeno.
//
//   Un solo paso CONCERTADO: tres flechas, tres pares π moviéndose a la vez en
//   un estado de transición cíclico de 6 electrones. No hay intermedio, no hay
//   carga: el dieno aporta 4 electrones (sus dos extremos cierran los σ nuevos)
//   y el dienófilo aporta 2 (su π termina siendo el π del ciclohexeno).
//
//   Antes de reaccionar el dieno tiene que girar de s-trans a s-cis: los dos
//   extremos C1 y C4 tienen que mirar hacia el mismo lado para alcanzar al
//   dienófilo. La animación muestra esa rotación y después la aproximación.
//
// Contabilidad de cargas: todo neutro en todos los frames — esta reacción no
// tiene nucleófilo ni electrófilo, es un reciclaje completo de tres pares π.

// el dieno: s-trans al empezar, s-cis al reaccionar (C2 y C3 fijos)
const C2 = { x: 300, y: 280 };
const C3 = { x: 390, y: 280 };
const C1_TRANS = { x: 225, y: 245 };
const C4_TRANS = { x: 465, y: 245 };
const C1_CIS = { x: 270, y: 215 };
const C4_CIS = { x: 420, y: 215 };

// el dienófilo: baja desde arriba hasta cerrar el anillo
const C5_START = { x: 390, y: 20 };
const C6_START = { x: 300, y: 20 };
const C5 = { x: 390, y: 150 };
const C6 = { x: 300, y: 150 };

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
/** Punto desplazado perpendicular a a→b (para la segunda línea del π). */
function perp(a: Point, b: Point, off: number): (p: Point) => Point {
  const u = unit(a, b);
  return (p: Point) => ({ x: p.x - u.y * off, y: p.y + u.x * off });
}

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  // ---- rotación s-trans → s-cis del dieno ----
  const rot = smoothstep(clamp((t - 0.02) / 0.24, 0, 1));
  const C1 = { x: lerp(C1_TRANS.x, C1_CIS.x, rot), y: lerp(C1_TRANS.y, C1_CIS.y, rot) };
  const C4 = { x: lerp(C4_TRANS.x, C4_CIS.x, rot), y: lerp(C4_TRANS.y, C4_CIS.y, rot) };

  // ---- el dienófilo baja ----
  const dTravel = smoothstep(clamp((t - 0.1) / 0.28, 0, 1));
  const C5x = lerp(C5_START.x, C5.x, dTravel);
  const C5y = lerp(C5_START.y, C5.y, dTravel);
  const C6x = lerp(C6_START.x, C6.x, dTravel);
  const C6y = lerp(C6_START.y, C6.y, dTravel);
  const C5d = { x: C5x, y: C5y };
  const C6d = { x: C6x, y: C6y };

  // ---- fase concertada: tres flechas a la vez ----
  const fWin: [number, number] = [0.34, 0.68];
  const f = clamp((t - fWin[0]) / (fWin[1] - fWin[0]), 0, 1);
  const showF = t >= fWin[0] - 0.02 && t < 0.78;

  // ---- estados de los enlaces ----
  const db12 = 1 - f; // π(C1=C2) se gasta en el σ C1–C6
  const db34 = 1 - f; // π(C3=C4) se gasta en el σ C4–C5
  const db56 = 1 - f; // π del dienófilo termina siendo el π del anillo
  const db23 = f; // el π nuevo del ciclohexeno
  const s16 = f; // σ nuevo izquierda
  const s45 = f; // σ nuevo derecha

  // segundas líneas π (perpendiculares dinámicas para los enlaces que rotan)
  const o12 = perp(C1, C2, PI_OFF);
  const o34 = perp(C3, C4, PI_OFF);
  const p12a = o12(C1);
  const p12b = o12(C2);
  const p34a = o34(C3);
  const p34b = o34(C4);

  // ---- geometría de las flechas (todas sobre las posiciones finales) ----
  // A1: π(C1=C2) → σ C1–C6. Cola sobre el π izquierdo, cabeza al medio de C1–C6.
  const a1tail = { x: p12a.x, y: p12a.y - 2 };
  const a1head = { x: mid(C1, C6).x - 8, y: mid(C1, C6).y + 6 };
  const a1p1 = { x: (a1tail.x + a1head.x) / 2 - 26, y: (a1tail.y + a1head.y) / 2 + 2 };
  // A2: π(C5=C6) → π(C2=C3). Cola sobre el π del dienófilo, cabeza sobre el futuro π.
  const a2tail = { x: mid(C5d, C6d).x + 8, y: mid(C5d, C6d).y - PI_OFF };
  const a2head = { x: mid(C2, C3).x, y: C2.y - PI_OFF - 2 };
  const a2p1 = { x: (a2tail.x + a2head.x) / 2 + 12, y: (a2tail.y + a2head.y) / 2 - 2 };
  // A3: π(C3=C4) → σ C4–C5.
  const a3tail = { x: p34b.x, y: p34b.y + 2 };
  const a3head = { x: mid(C4, C5d).x + 8, y: mid(C4, C5d).y + 6 };
  const a3p1 = { x: (a3tail.x + a3head.x) / 2 + 26, y: (a3tail.y + a3head.y) / 2 + 2 };

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
        {/* esqueleto del dieno */}
        <line x1={C1.x} y1={C1.y} x2={C2.x} y2={C2.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={p12a.x} y1={p12a.y} x2={p12b.x} y2={p12b.y} stroke="var(--bond)" strokeWidth={3} opacity={db12} />
        <line x1={C2.x} y1={C2.y} x2={C3.x} y2={C3.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C3.x} y1={C3.y} x2={C4.x} y2={C4.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={p34a.x} y1={p34a.y} x2={p34b.x} y2={p34b.y} stroke="var(--bond)" strokeWidth={3} opacity={db34} />

        {/* esqueleto del dienófilo (viaja con la animación) */}
        <line x1={C5d.x} y1={C5d.y} x2={C6d.x} y2={C6d.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C5d.x} y1={C5d.y - PI_OFF} x2={C6d.x} y2={C6d.y - PI_OFF} stroke="var(--bond)" strokeWidth={3} opacity={db56} />

        {/* enlaces nuevos C1–C6 y C4–C5 */}
        <line x1={C1.x} y1={C1.y} x2={C6d.x} y2={C6d.y} stroke="var(--bond)" strokeWidth={3} opacity={s16} />
        <line x1={C4.x} y1={C4.y} x2={C5d.x} y2={C5d.y} stroke="var(--bond)" strokeWidth={3} opacity={s45} />
        {/* el π nuevo del ciclohexeno (C2=C3) */}
        <line x1={C2.x} y1={C2.y - PI_OFF} x2={C3.x} y2={C3.y - PI_OFF} stroke="var(--bond)" strokeWidth={3} opacity={db23} />

        {/* flechas concertadas (tres a la vez, un solo estado de transición) */}
        {showF && (
          <>
            <CurvedArrow static={figure} p0={a1tail} p1={a1p1} p2={a1head} progress={f} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a2tail} p1={a2p1} p2={a2head} progress={f} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a3tail} p1={a3p1} p2={a3head} progress={f} color="var(--e-in)" />
          </>
        )}

        {/* átomos del dieno */}
        {[C1, C2, C3, C4].map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={19} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
            <text x={p.x} y={p.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={13}>
              C
            </text>
          </g>
        ))}

        {/* átomos del dienófilo */}
        <circle cx={C5d.x} cy={C5d.y} r={19} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C5d.x} y={C5d.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={13}>
          C
        </text>
        <circle cx={C6d.x} cy={C6d.y} r={19} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C6d.x} y={C6d.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={13}>
          C
        </text>
      </g>
    </svg>
  );
}
