import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// Halogenación de un alqueno con Br₂ vía ion bromonio: CH3–CH=CH2 + Br₂ →
// 1,2-dibromopropano (adición ANTI).
//
//   FASE 1 (dos flechas concertadas): la π ataca al Br más cercano y el
//   enlace Br–Br se rompe hacia el otro Br. El mismo par π queda compartido
//   entre los DOS carbonos y el Br: se cierra el anillo de tres miembros del
//   ion bromonio. No hay carbocatión libre que pueda reacomodarse.
//
//   FASE 2 (dos flechas concertadas): el Br⁻ generado ataca un carbono por la
//   cara de ATRÁS (anti al puente) y el enlace C1–Br del puente se rompe hacia
//   el Br⁺: el anillo se abre y queda el dibromuro con los dos Br en caras
//   opuestas.
//
// Contabilidad de cargas (suma = 0 en todos los frames):
//   alqueno (0) + Br₂ (0) → ion bromonio (+1) + Br⁻ (−1) → dibromuro (0).
//   El "+" del Br puente y el "−" del Br⁻ nacen juntos y mueren juntos.

const C1 = { x: 430, y: 250 }; // carbono izquierdo: lo ataca el Br⁻ (anti)
const C2 = { x: 530, y: 250 }; // carbono derecho: queda con el Br del puente
const PI_OFF = 6;
const C3 = { x: 606, y: 306 }; // metilo

// hidrógenos fijos
const H1 = { x: C1.x - 8, y: C1.y - 55 };
const H2 = { x: C1.x - 56, y: C1.y - 6 };
const H3 = { x: C2.x + 38, y: C2.y - 50 };

// el Br que hace de puente: cae justo encima del punto medio del C=C
const BR_A_START = { x: 470, y: 95 };
const BR_A_FINAL = { x: (C1.x + C2.x) / 2, y: 162 };
// el Br que se desprende: se aleja a la derecha y abajo
const BR_B_START = { x: 555, y: 120 };
const BR_B_FAR = { x: 665, y: 210 };
// ...y después ataca C1 por abajo-izquierda, la cara opuesta al puente
const BR_B_ATTACK = { x: C1.x - 58, y: C1.y + 71 };

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  // ---- el Br₂ se acerca: el Br_a baja hacia el punto medio del C=C ----
  const aTravel = smoothstep(clamp((t - 0.02) / 0.18, 0, 1)); // 0.02 → 0.20
  const Ax = lerp(BR_A_START.x, BR_A_FINAL.x, aTravel);
  const Ay = lerp(BR_A_START.y, BR_A_FINAL.y, aTravel);
  // el Br_b viaja junto a él (misma molécula) y después se aleja solo
  const bLeave = smoothstep(clamp((t - 0.22) / 0.24, 0, 1)); // 0.22 → 0.46
  const Bx = lerp(BR_B_START.x, BR_B_FAR.x, bLeave);
  const By = lerp(BR_B_START.y, BR_B_FAR.y, bLeave);

  // ---- fase 1: formación del ion bromonio ----
  const addWin: [number, number] = [0.14, 0.4];
  const addProg = clamp((t - addWin[0]) / (addWin[1] - addWin[0]), 0, 1);
  const showAdd = t >= addWin[0] - 0.02 && t < 0.54;

  // ---- fase 2: ataque anti del Br⁻ ----
  const bTravel = smoothstep(clamp((t - 0.5) / 0.22, 0, 1)); // 0.50 → 0.72
  const Bx2 = lerp(BR_B_FAR.x, BR_B_ATTACK.x, bTravel);
  const By2 = lerp(BR_B_FAR.y, BR_B_ATTACK.y, bTravel);
  const atkWin: [number, number] = [0.6, 0.86];
  const atkProg = clamp((t - atkWin[0]) / (atkWin[1] - atkWin[0]), 0, 1);
  const showAtk = t >= atkWin[0] - 0.02 && t < 0.94;

  // ---- estados ----
  const piBreak = addProg; // el π se gasta en el puente
  const brbrBreak = addProg; // el enlace Br–Br se rompe heterolíticamente
  const bridgeC1 = addProg * (1 - atkProg); // C1–Br del puente: se cierra y se abre
  const bridgeC2 = addProg; // C2–Br del puente: se cierra y queda
  const c1brBond = atkProg; // el nuevo enlace C1–Br_b

  // cargas: "+" en el Br puente y "−" en el Br⁻, gemelas (suman cero)
  const ionized = addProg * (1 - atkProg);
  const brAPos = ionized;
  const brBNeg = ionized;
  // el cuarto par del Br_b (el del enlace Br–Br roto) aparece con la heterólisis
  // y se apaga cuando ese par se convierte en el enlace C1–Br
  const brB4thLP = addProg * (1 - atkProg);
  // el tercer par del Br_a (el que le sobraba como Br₂) se apaga al puentear
  const brA3rdLP = 1 - addProg;

  // ---- geometría de las flechas ----
  // Flecha 1: π(C1=C2) → Br_a.
  const a1tail = { x: (C1.x + C2.x) / 2 + 8, y: C1.y - 10 };
  const a1head = { x: BR_A_FINAL.x - 12, y: BR_A_FINAL.y + 24 };
  const a1p1 = { x: (a1tail.x + a1head.x) / 2 - 14, y: (a1tail.y + a1head.y) / 2 - 10 };

  // Flecha 1b: par solitario de Br_a → C2 (retrodonación para cerrar el puente)
  const a1btail = { x: BR_A_FINAL.x + 16, y: BR_A_FINAL.y + 14 };
  const a1bhead = { x: C2.x - 6, y: C2.y - 20 };
  const a1bp1 = { x: (a1btail.x + a1bhead.x) / 2 + 20, y: (a1btail.y + a1bhead.y) / 2 };

  // Flecha 2: enlace Br_a–Br_b → Br_b. Cola anclada en la geometría PRE del
  // enlace, cabeza corto del Br_b que ya se aleja.
  const preMid = { x: (BR_A_FINAL.x + BR_B_START.x) / 2, y: (BR_A_FINAL.y + BR_B_START.y) / 2 };
  const a2tail = { x: preMid.x - 7, y: preMid.y - 11 };
  const a2head = { x: BR_B_FAR.x + 25, y: BR_B_FAR.y + 8 };
  const a2p1 = { x: (a2tail.x + a2head.x) / 2, y: (a2tail.y + a2head.y) / 2 - 30 };

  // Flecha 3: par del Br⁻ → C1, por abajo (anti al puente). La cola sigue al
  // par (a 10 px del Br, del lado de C1) mientras viaja; la cabeza queda fija
  // a 26 px de C1 sobre el eje del futuro enlace.
  const adx = BR_B_ATTACK.x - C1.x;
  const ady = BR_B_ATTACK.y - C1.y;
  const alen = Math.hypot(adx, ady) || 1;
  const aux = adx / alen;
  const auy = ady / alen;
  const a3tail = { x: Bx2 + aux * 10, y: By2 + auy * 10 };
  const a3head = { x: C1.x + aux * 26, y: C1.y + auy * 26 };
  const a3p1 = { x: (a3tail.x + a3head.x) / 2 - 6, y: (a3tail.y + a3head.y) / 2 - 34 };

  // Flecha 4: el enlace C1–Br del puente vuelve al Br⁺ y lo neutraliza. Cola
  // junto al C1 (de donde se desprende el puente), cabeza debajo del Br_a.
  const bdx = BR_A_FINAL.x - C1.x;
  const bdy = BR_A_FINAL.y - C1.y;
  const blen = Math.hypot(bdx, bdy) || 1;
  const a4tail = { x: C1.x + (bdx / blen) * 14, y: C1.y + (bdy / blen) * 14 };
  const a4head = { x: BR_A_FINAL.x - 24, y: BR_A_FINAL.y + 24 };
  const a4p1 = { x: (a4tail.x + a4head.x) / 2 - 15, y: (a4tail.y + a4head.y) / 2 - 6 };

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
        {/* enlaces del esqueleto */}
        <line x1={C1.x} y1={C1.y} x2={C2.x} y2={C2.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C1.x} y1={C1.y - PI_OFF} x2={C2.x} y2={C2.y - PI_OFF} stroke="var(--bond)" strokeWidth={3} opacity={1 - piBreak} />
        <line x1={C2.x} y1={C2.y} x2={C3.x} y2={C3.y} stroke="var(--bond)" strokeWidth={3} />
        {/* hidrógenos */}
        <line x1={C1.x} y1={C1.y} x2={H1.x} y2={H1.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C1.x} y1={C1.y} x2={H2.x} y2={H2.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C2.x} y1={C2.y} x2={H3.x} y2={H3.y} stroke="var(--bond)" strokeWidth={3} />
        {/* el Br–Br: se apaga mientras se forma el puente */}
        <line x1={Ax} y1={Ay} x2={Bx} y2={By} stroke="var(--bond)" strokeWidth={3} opacity={1 - brbrBreak} />
        {/* el puente: dos enlaces nuevos hacia el Br_a */}
        <line x1={C1.x} y1={C1.y} x2={Ax} y2={Ay} stroke="var(--bond)" strokeWidth={3} opacity={bridgeC1} />
        <line x1={C2.x} y1={C2.y} x2={Ax} y2={Ay} stroke="var(--bond)" strokeWidth={3} opacity={bridgeC2} />
        {/* el enlace C1–Br_b del producto */}
        <line x1={C1.x} y1={C1.y} x2={Bx2} y2={By2} stroke="var(--bond)" strokeWidth={3} opacity={c1brBond} />

        {/* pares libres del Br puente: 2 mientras puentea (el tercero se apagó
            al compartirse en el puente de tres centros) */}
        <LonePair cx={Ax} cy={Ay} dx={-28} dy={26} color="var(--e-out)" opacity={1} />
        <LonePair cx={Ax} cy={Ay} dx={28} dy={26} color="var(--e-out)" opacity={1} />
        <LonePair cx={Ax} cy={Ay} dx={0} dy={-34} color="var(--e-out)" opacity={brA3rdLP} />

        {/* pares libres del Br que se desprende: 3 como Br₂, el cuarto (el del
            enlace roto) aparece con la heterólisis y se apaga al enlazarse */}
        <LonePair cx={Bx2} cy={By2} dx={0} dy={-32} color="var(--e-out)" opacity={1} />
        <LonePair cx={Bx2} cy={By2} dx={0} dy={32} color="var(--e-out)" opacity={1} />
        <LonePair cx={Bx2} cy={By2} dx={34} dy={0} color="var(--e-out)" opacity={1} />
        <LonePair cx={Bx2} cy={By2} dx={-34} dy={0} color="var(--e-out)" opacity={brB4thLP} />

        {/* flechas */}
        {showAdd && (
          <>
            {/* la π del alqueno ataca al Br más cercano */}
            <CurvedArrow static={figure} p0={a1tail} p1={a1p1} p2={a1head} progress={addProg} color="var(--e-in)" />
            {/* el par libre del Br ataca al carbono vecino cerrando el anillo */}
            <CurvedArrow static={figure} p0={a1btail} p1={a1bp1} p2={a1bhead} progress={addProg} color="var(--e-in)" />
            {/* el enlace Br–Br se rompe hacia el Br que se aleja */}
            <CurvedArrow static={figure} p0={a2tail} p1={a2p1} p2={a2head} progress={addProg} color="var(--e-out)" />
          </>
        )}
        {showAtk && (
          <>
            {/* el Br⁻ ataca por la cara opuesta al puente */}
            <CurvedArrow static={figure} p0={a3tail} p1={a3p1} p2={a3head} progress={atkProg} color="var(--e-in)" />
            {/* el puente se abre: el par del C1–Br vuelve al Br⁺ */}
            <CurvedArrow static={figure} p0={a4tail} p1={a4p1} p2={a4head} progress={atkProg} color="var(--e-out)" />
          </>
        )}

        {/* átomos */}
        <circle cx={C1.x} cy={C1.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C1.x} y={C1.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
          C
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

        {/* el "+" del Br puente, arriba a la izquierda: los dos enlaces del
            puente salen hacia abajo y el Br–Br salía a la derecha */}
        <text x={BR_A_FINAL.x - 6} y={BR_A_FINAL.y - 34} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={brAPos}>
          +
        </text>
        <circle cx={Ax} cy={Ay} r={22} fill="var(--bromine)" stroke="var(--bromine-stroke)" strokeWidth={2} />
        <text x={Ax} y={Ay} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          Br
        </text>

        <circle cx={Bx2} cy={By2} r={22} fill="var(--bromine)" stroke="var(--bromine-stroke)" strokeWidth={2} />
        <text x={Bx2} y={By2} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
          Br
        </text>
        <text x={Bx2 + 30} y={By2 - 20} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={brBNeg}>
          –
        </text>
      </g>
    </svg>
  );
}
