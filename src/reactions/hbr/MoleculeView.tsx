import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// Adición electrófila de HBr al propeno: CH3–CH=CH2 + HBr → 2-bromopropano.
//
//   H–Br se acerca al extremo del alqueno, la π ataca al H, el enlace H–Br se
//   rompe heterolíticamente y queda Br⁻; el H se suma al C1 (el que ya tenía
//   más hidrógenos) y el carbocatión queda en C2, el más sustituido: esa es la
//   regla de Markovnikov, y no es una regla arbitraria sino la consecuencia de
//   que el carbocatión secundario es más estable que el primario. En el segundo
//   paso el Br⁻ ataca el orbital p vacío, igual que el nucleófilo de SN1.
//
// Contabilidad de cargas (suma = 0 en todos los frames):
//   alqueno (0) + HBr (0) → carbocatión (+1) + Br⁻ (−1) → producto (0).
//   El "+" de C2 y el "−" del Br aparecen juntos (heterólisis) y se apagan
//   juntos (el par del Br⁻ se vuelve el enlace C2–Br): opacidades gemelas.
//
// El doble enlace son DOS líneas coexistiendo a opacidad completa mientras
// existe; sólo la segunda (el π) se desvanece, al ritmo exacto en que el H se
// suma y el carbocatión aparece.

const C1 = { x: 450, y: 250 }; // carbono izquierdo: recibe el H
const C2 = { x: 550, y: 250 }; // carbono derecho: queda como carbocatión
const PI_OFF = 6; // segunda línea del C=C (arriba)
const C3 = { x: 626, y: 306 }; // metilo

// hidrógenos fijos
const H1 = { x: C1.x - 8, y: C1.y - 55 }; // arriba de C1
const H2 = { x: C1.x - 52, y: C1.y + 28 }; // abajo-izquierda de C1
const H3 = { x: C2.x + 38, y: C2.y - 50 }; // arriba-derecha de C2

// el H del HBr: viaja desde arriba-izquierda hasta su lugar de enlace en C1
const H_START = { x: 295, y: 155 };
const H_FINAL = { x: C1.x - 46, y: C1.y - 34 };
// el Br lo sigue colgado del otro lado del enlace H–Br y después se aleja
const BR_OFF = { x: -55, y: -40 };
const BR_START = { x: H_START.x + BR_OFF.x, y: H_START.y + BR_OFF.y };
const BR_FAR = { x: 150, y: 80 };

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  // ---- el H–Br se acerca al alqueno ----
  const travel = smoothstep(clamp((t - 0.02) / 0.18, 0, 1)); // 0.02 → 0.20
  const Hx = lerp(H_START.x, H_FINAL.x, travel);
  const Hy = lerp(H_START.y, H_FINAL.y, travel);
  // El Br acompaña al H (misma molécula) y recién cuando el enlace se rompe
  // sigue solo hacia arriba-izquierda.
  const brLeave = smoothstep(clamp((t - 0.24) / 0.26, 0, 1)); // 0.24 → 0.50
  const Brx = lerp(BR_START.x, BR_FAR.x, brLeave);
  const Bry = lerp(BR_START.y, BR_FAR.y, brLeave);

  // ---- fase 1: protonación (π ataca al H; H–Br → Br) ----
  const addWin: [number, number] = [0.14, 0.38];
  const addProg = clamp((t - addWin[0]) / (addWin[1] - addWin[0]), 0, 1);
  const showAdd = t >= addWin[0] - 0.02 && t < 0.52;

  // ---- fase 2: el Br⁻ ataca el carbocatión ----
  const brTravel = smoothstep(clamp((t - 0.52) / 0.22, 0, 1)); // 0.52 → 0.74
  const BR_ATTACK = { x: C2.x - 52, y: C2.y - 34 };
  const Brx2 = lerp(BR_FAR.x, BR_ATTACK.x, brTravel);
  const Bry2 = lerp(BR_FAR.y, BR_ATTACK.y, brTravel);
  const atkWin: [number, number] = [0.6, 0.86];
  const atkProg = clamp((t - atkWin[0]) / (atkWin[1] - atkWin[0]), 0, 1);
  const showAtk = t >= atkWin[0] - 0.02 && t < 0.94;

  // ---- estados ----
  const piBreak = addProg; // el π del C=C se gasta en el ataque al H
  const hbondBreak = addProg; // el H–Br se rompe heterolíticamente
  const c1hBond = addProg; // el nuevo enlace C1–H
  const c2brBond = atkProg; // el nuevo enlace C2–Br

  // carbocatión y Br⁻: nacen juntos en la heterólisis y mueren juntos cuando
  // el par del Br⁻ se convierte en el enlace C2–Br (mismo par, mismo ritmo).
  const ionized = addProg * (1 - atkProg);
  const cationOn = ionized;
  const brChargeOn = ionized;
  const br4thLP = ionized;

  // ---- geometría de las flechas ----
  // Flecha 1: π(C1=C2) → H. La cola va SOBRE el enlace doble (los electrones
  // son del enlace, no de un átomo), entre las dos líneas; la cabeza sigue al
  // H mientras se acerca y queda fija a 12 px de su posición final.
  const a1tail = { x: (C1.x + C2.x) / 2 + 6, y: C1.y - 8 };
  const hdx = H_START.x - H_FINAL.x;
  const hdy = H_START.y - H_FINAL.y;
  const hlen = Math.hypot(hdx, hdy) || 1;
  const a1head = { x: H_FINAL.x + (hdx / hlen) * 12, y: H_FINAL.y + (hdy / hlen) * 12 };
  const a1p1 = { x: (a1tail.x + a1head.x) / 2 - 12, y: (a1tail.y + a1head.y) / 2 - 34 };

  // Flecha 2: enlace H–Br → Br. La cola va sobre el enlace (anclada en la
  // geometría PRE, cuando H y Br todavía viajan juntos) y la cabeza queda
  // corto del Br que ya se aleja solo.
  const bondMid = { x: (H_FINAL.x + BR_FAR.x) / 2, y: (H_FINAL.y + BR_FAR.y) / 2 };
  const a2tail = { x: bondMid.x + 10, y: bondMid.y + 14 };
  const a2head = { x: BR_FAR.x + 22, y: BR_FAR.y + 6 };
  const a2p1 = { x: (a2tail.x + a2head.x) / 2 + 4, y: (a2tail.y + a2head.y) / 2 - 30 };

  // Flecha 3: par del Br⁻ → C2. La cola sigue al Br mientras viaja; la cabeza
  // queda fija a 26 px de C2 sobre el eje del futuro enlace.
  const a3tail = { x: Brx2 + 30, y: Bry2 + 22 };
  const adx = BR_ATTACK.x - C2.x;
  const ady = BR_ATTACK.y - C2.y;
  const alen = Math.hypot(adx, ady) || 1;
  const a3head = { x: C2.x + (adx / alen) * 26, y: C2.y + (ady / alen) * 26 };
  const a3p1 = { x: (a3tail.x + a3head.x) / 2 - 24, y: (a3tail.y + a3head.y) / 2 - 10 };

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
        {/* enlaces del esqueleto */}
        <line x1={C1.x} y1={C1.y} x2={C2.x} y2={C2.y} stroke="var(--bond)" strokeWidth={3} />
        {/* segunda línea del C=C: coexiste a opacidad completa mientras existe;
            se desvanece al ritmo del ataque (sus dos electrones son los que
            forman el enlace C1–H) */}
        <line x1={C1.x} y1={C1.y - PI_OFF} x2={C2.x} y2={C2.y - PI_OFF} stroke="var(--bond)" strokeWidth={3} opacity={1 - piBreak} />
        <line x1={C2.x} y1={C2.y} x2={C3.x} y2={C3.y} stroke="var(--bond)" strokeWidth={3} />
        {/* hidrógenos del alqueno */}
        <line x1={C1.x} y1={C1.y} x2={H1.x} y2={H1.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C1.x} y1={C1.y} x2={H2.x} y2={H2.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C2.x} y1={C2.y} x2={H3.x} y2={H3.y} stroke="var(--bond)" strokeWidth={3} />
        {/* el nuevo enlace C1–H: aparece cuando la flecha aterriza */}
        <line x1={C1.x} y1={C1.y} x2={H_FINAL.x} y2={H_FINAL.y} stroke="var(--bond)" strokeWidth={3} opacity={c1hBond} />
        {/* el H–Br: se apaga mientras el Br se vuelve ion */}
        <line x1={Hx} y1={Hy} x2={Brx} y2={Bry} stroke="var(--bond)" strokeWidth={3} opacity={1 - hbondBreak} />
        {/* el enlace C2–Br del producto */}
        <line x1={C2.x} y1={C2.y} x2={Brx2} y2={Bry2} stroke="var(--bond)" strokeWidth={3} opacity={c2brBond} />

        {/* pares libres del Br (3 como HBr; el cuarto es el par del enlace
            roto, aparece con la heterólisis y se apaga al formar el C–Br) */}
        <LonePair cx={Brx2} cy={Bry2} dx={0} dy={-32} color="var(--e-out)" opacity={1} />
        <LonePair cx={Brx2} cy={Bry2} dx={0} dy={32} color="var(--e-out)" opacity={1} />
        <LonePair cx={Brx2} cy={Bry2} dx={-34} dy={0} color="var(--e-out)" opacity={1} />
        <LonePair cx={Brx2} cy={Bry2} dx={34} dy={0} color="var(--e-out)" opacity={br4thLP} />

        {/* orbital p vacío del carbocatión (el hueco que el Br⁻ va a llenar) */}
        {cationOn > 0.01 && (
          <>
            <circle cx={C2.x} cy={C2.y - 30} r={13} fill="none" stroke="var(--e-out)" strokeWidth={1.5} strokeDasharray="3,3" opacity={cationOn * 0.9} />
            <circle cx={C2.x} cy={C2.y + 30} r={13} fill="none" stroke="var(--e-out)" strokeWidth={1.5} strokeDasharray="3,3" opacity={cationOn * 0.9} />
          </>
        )}

        {/* flechas */}
        {showAdd && (
          <>
            {/* la π del alqueno toma el protón */}
            <CurvedArrow static={figure} p0={a1tail} p1={a1p1} p2={a1head} progress={addProg} color="var(--e-in)" />
            {/* el par del H–Br se va con el Br */}
            <CurvedArrow static={figure} p0={a2tail} p1={a2p1} p2={a2head} progress={addProg} color="var(--e-out)" />
          </>
        )}
        {showAtk && (
          <CurvedArrow static={figure} p0={a3tail} p1={a3p1} p2={a3head} progress={atkProg} color="var(--e-in)" />
        )}

        {/* átomos */}
        <circle cx={C1.x} cy={C1.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C1.x} y={C1.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
          C
        </text>
        {/* el "+" del carbocatión: nace con la heterólisis y muere con el ataque */}
        <text x={C2.x + 26} y={C2.y - 26} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={cationOn}>
          +
        </text>
        <circle cx={C2.x} cy={C2.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C2.x} y={C2.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
          C
        </text>

        <circle cx={C3.x} cy={C3.y} r={21} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
        <text x={C3.x} y={C3.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={11}>
          CH₃
        </text>

        {[H1, H2, H3].map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
            <text x={p.x} y={p.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>
              H
            </text>
          </g>
        ))}

        {/* el H que se transfiere */}
        <circle cx={Hx} cy={Hy} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
        <text x={Hx} y={Hy} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>
          H
        </text>

        {/* el Br: mismo átomo todo el tiempo; primero contraión del HBr, después
            nucleófilo del segundo paso */}
        <circle cx={Brx2} cy={Bry2} r={22} fill="var(--bromine)" stroke="var(--bromine-stroke)" strokeWidth={2} />
        <text x={Brx2} y={Bry2} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          Br
        </text>
        <text x={Brx2 + 30} y={Bry2 - 20} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={brChargeOn}>
          –
        </text>
      </g>
    </svg>
  );
}
