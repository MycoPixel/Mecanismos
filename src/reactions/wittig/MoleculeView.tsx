import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// Reacción de Wittig: ylido de fósforo + aldehído → alqueno + Ph3P=O.
//
//   CH3–CHO + Ph3P=CH2  →  (betaína O⁻/P⁺)  →  oxafosfetano  →
//   →  CH3–CH=CH2 + Ph3P=O
//
// Mecanismo clásico de libro en tres tiempos: (1) el carbanión del ylido ataca
// el carbonilo y el π se retira al oxígeno — betaína, zwitterion O⁻/P⁺;
// (2) el O⁻ cierra el anillo de cuatro miembros atacando al P⁺ — oxafosfetano;
// (3) el anillo se fragmenta en un solo paso concertado: se rompen C–O y P–C
// y nacen a la vez el C=C del alqueno y el P=O del óxido de fosfina. Ese
// enlace P=O, uno de los más fuertes de la química orgánica, es la fuerza
// motriz de toda la reacción. (La visión moderna dibuja el paso 1+2 como un
// [2+2] concertado; la betaína queda como el límite polar del mismo movimiento.)
//
// Contabilidad de cargas (suma = 0 en todos los frames):
//   ylido (+1/−1) + aldehído (0) → betaína (+1/−1) → oxafosfetano (+1 en P,
//   por simplificación del Ph3) → alqueno (0) + Ph3P=O (0).
//
// Ph3 se dibuja como etiqueta colgada del P: tres fenilos completos harían la
// escena ilegible, y el mecanismo no cambia un átomo por ellos.

const C1 = { x: 480, y: 265 }; // carbono del carbonilo → del alqueno
const O1 = { x: 480, y: 180 }; // oxígeno: carbonilo → O⁻ → anillo → P=O
const CM = { x: 384, y: 322 }; // CH3 del aldehído
const HC = { x: 542, y: 320 }; // H del carbonilo

const PI_OFF = -9; // segunda línea del C=O (izquierda)

// el ylido viaja como par rígido: P cuelga del C del ylido
const CH2_START = { x: 700, y: 305 };
const CH2_ATTACK = { x: 588, y: 288 };
const P_OFF = { x: 102, y: -72 }; // P relativo al C del ylido
const HA_OFF = { x: -20, y: -46 }; // H del C del ylido (arriba)
const HB_OFF = { x: -6, y: 46 }; // H del C del ylido (abajo)
const PH3_OFF = { x: 58, y: -46 }; // etiqueta Ph3 relativa al P (estado ylido)
const PH3_FINAL_OFF = { x: -4, y: 56 }; // tras la fragmentación, al lado opuesto del O

// el O viaja: carbonilo → betaína (quieto) → anillo → P=O
const O_RING = { x: 610, y: 158 };
const P_FINAL = { x: 780, y: 180 };
const O_PDO = { x: 838, y: 131 }; // O final, doble enlace con P

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  // ---- fase 0: el ylido se acerca (par rígido CH2/P) ----
  const yTravel = smoothstep(clamp((t - 0.04) / 0.26, 0, 1)); // 0.04 → 0.30
  const CH2 = {
    x: lerp(CH2_START.x, CH2_ATTACK.x, yTravel),
    y: lerp(CH2_START.y, CH2_ATTACK.y, yTravel),
  };
  const P0 = { x: CH2.x + P_OFF.x, y: CH2.y + P_OFF.y }; // P mientras está unido al CH2

  // ---- fase 1: ataque del carbanión (C⁻ → C1; π → O) ----
  const addWin: [number, number] = [0.12, 0.32];
  const addProg = clamp((t - addWin[0]) / (addWin[1] - addWin[0]), 0, 1);
  const showAdd = t >= addWin[0] - 0.02 && t < 0.38;

  // ---- fase 2: ciclación (O⁻ → P⁺): oxafosfetano ----
  const oCyc = smoothstep(clamp((t - 0.4) / 0.18, 0, 1)); // el O viaja 0.40 → 0.58
  const ORing = { x: lerp(O1.x, O_RING.x, oCyc), y: lerp(O1.y, O_RING.y, oCyc) };
  const cycWin: [number, number] = [0.4, 0.58];
  const cycProg = clamp((t - cycWin[0]) / (cycWin[1] - cycWin[0]), 0, 1);
  const showCyc = t >= cycWin[0] - 0.02 && t < 0.66;

  // ---- fase 3: fragmentación concertada del anillo ----
  const fragWin: [number, number] = [0.66, 0.84];
  const fragProg = clamp((t - fragWin[0]) / (fragWin[1] - fragWin[0]), 0, 1);
  const showFrag = t >= fragWin[0] - 0.02 && t < 0.92;
  // el P se despega y gira hacia su óxido; el O lo acompaña hasta el P=O
  const P = {
    x: lerp(P0.x, P_FINAL.x, fragProg),
    y: lerp(P0.y, P_FINAL.y, fragProg),
  };
  const O = {
    x: lerp(ORing.x, O_PDO.x, fragProg),
    y: lerp(ORing.y, O_PDO.y, fragProg),
  };
  // la etiqueta Ph3 acompaña al P y termina del lado opuesto al O del P=O
  const PH3 = {
    x: lerp(P0.x + PH3_OFF.x, P_FINAL.x + PH3_FINAL_OFF.x, fragProg),
    y: lerp(P0.y + PH3_OFF.y, P_FINAL.y + PH3_FINAL_OFF.y, fragProg),
  };
  const ph3dx = PH3.x - P.x;
  const ph3dy = PH3.y - P.y;
  const ph3len = Math.hypot(ph3dx, ph3dy) || 1;
  const ph3ux = ph3dx / ph3len;
  const ph3uy = ph3dy / ph3len;

  // ---- estados de carga y pares ----
  const yMinus = 1 - addProg; // carbanión del ylido (se gasta en el ataque)
  const oMinus = addProg * (1 - oCyc); // O⁻ de la betaína (muere al cerrar el anillo)
  const pPlus = 1 - fragProg; // el P⁺ acompaña todo el camino hasta la fragmentación
  const cOpi = 1 - addProg; // π del C=O original
  const c1o = 1 - fragProg; // el enlace C–O muere con la fragmentación
  const pCh2 = 1 - fragProg; // el enlace P–CH2 también
  const c1ch2 = addProg; // σ C1–CH2, nacida en el ataque
  const c1ch2pi = fragProg; // π del alqueno, nacida en la fragmentación
  const oP = oCyc; // enlace O–P: nace en la ciclación y sobrevive como P=O
  const oPpi = fragProg; // la segunda línea del P=O

  // ---- geometría de las flechas ----
  // a1: par libre del C del ylido → C1
  const a1tail = { x: CH2_ATTACK.x - 44, y: CH2_ATTACK.y - 14 };
  const a1head = { x: C1.x + 24, y: C1.y + 6 };
  const a1p1 = { x: (a1tail.x + a1head.x) / 2 - 8, y: (a1tail.y + a1head.y) / 2 - 34 };

  // a2: π(C=O) → O
  const a2tail = { x: C1.x - 12, y: (C1.y + O1.y) / 2 };
  const a2head = { x: O1.x, y: O1.y + 18 };
  const a2p1 = { x: a2tail.x - 30, y: (a2tail.y + a2head.y) / 2 };

  // a3: par libre del O⁻ → P⁺ (cierre del anillo de cuatro miembros)
  const a3tail = { x: O_RING.x + 38, y: O_RING.y - 16 };
  const a3head = { x: P_FINAL.x - 24, y: P_FINAL.y + 12 };
  const a3p1 = { x: (a3tail.x + a3head.x) / 2 + 14, y: (a3tail.y + a3head.y) / 2 - 20 };

  // a4: σ(C1–O) → P=O (el par del C–O arma el π del óxido de fosfina)
  const a4tail = { x: (C1.x + O_RING.x) / 2, y: (C1.y + O_RING.y) / 2 };
  const a4head = { x: (P_FINAL.x + O_PDO.x) / 2 - 8, y: (P_FINAL.y + O_PDO.y) / 2 - 6 };
  const a4p1 = { x: (a4tail.x + a4head.x) / 2 - 10, y: (a4tail.y + a4head.y) / 2 - 26 };

  // a5: σ(P–CH2) → C1=C (el par del P–C arma el π del alqueno), arco por abajo
  // cola fija sobre el enlace P–CH2 del anillo (P0 final = CH2_ATTACK + P_OFF)
  const a5tail = { x: (CH2_ATTACK.x + P_OFF.x + CH2_ATTACK.x) / 2 + 8, y: (CH2_ATTACK.y + P_OFF.y + CH2_ATTACK.y) / 2 + 12 };
  const a5head = { x: (C1.x + CH2_ATTACK.x) / 2, y: (C1.y + CH2_ATTACK.y) / 2 - 14 };
  const a5p1 = { x: (a5tail.x + a5head.x) / 2 + 8, y: (a5tail.y + a5head.y) / 2 + 30 };

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
        {/* ---- esqueleto del aldehído / alqueno ---- */}
        <line x1={C1.x} y1={C1.y} x2={CM.x} y2={CM.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C1.x} y1={C1.y} x2={HC.x} y2={HC.y} stroke="var(--bond)" strokeWidth={3} />
        {/* C=O: π se gasta en el ataque; σ(C–O) muere con la fragmentación */}
        <line x1={C1.x} y1={C1.y} x2={O.x} y2={O.y} stroke="var(--bond)" strokeWidth={3} opacity={c1o} />
        <line
          x1={C1.x + PI_OFF} y1={C1.y + 8} x2={C1.x + PI_OFF} y2={O1.y - 8}
          stroke="var(--bond)" strokeWidth={3} opacity={cOpi}
        />
        {/* C1–CH2: σ nace en el ataque, π en la fragmentación (el alqueno) */}
        <line x1={C1.x} y1={C1.y} x2={CH2.x} y2={CH2.y} stroke="var(--bond)" strokeWidth={3} opacity={c1ch2} />
        <line
          x1={C1.x + 1} y1={C1.y - 6} x2={CH2_ATTACK.x + 1} y2={CH2_ATTACK.y - 6}
          stroke="var(--bond)" strokeWidth={3} opacity={c1ch2pi}
        />
        {/* P–CH2: el enlace del ylido, muere en la fragmentación */}
        <line x1={P.x} y1={P.y} x2={CH2.x} y2={CH2.y} stroke="var(--bond)" strokeWidth={3} opacity={pCh2} />
        {/* O–P: nace en la ciclación; segunda línea = π del P=O */}
        <line x1={O.x} y1={O.y} x2={P.x} y2={P.y} stroke="var(--bond)" strokeWidth={3} opacity={oP} />
        <line
          x1={O.x - 4} y1={O.y + 3} x2={P.x - 4} y2={P.y + 3}
          stroke="var(--bond)" strokeWidth={3} opacity={oPpi}
        />
        {/* H del ylido (viajan con su carbono) */}
        <line x1={CH2.x} y1={CH2.y} x2={CH2.x + HA_OFF.x} y2={CH2.y + HA_OFF.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={CH2.x} y1={CH2.y} x2={CH2.x + HB_OFF.x} y2={CH2.y + HB_OFF.y} stroke="var(--bond)" strokeWidth={3} />
        {/* etiqueta Ph3 colgada del P (el conector sigue a la etiqueta) */}
        <line
          x1={P.x + ph3ux * 16} y1={P.y + ph3uy * 16}
          x2={PH3.x - ph3ux * 14} y2={PH3.y - ph3uy * 14}
          stroke="var(--bond)" strokeWidth={2}
        />

        {/* ---- pares libres del O (2 + el tercero sólo en la betaína) ---- */}
        <LonePair cx={O.x} cy={O.y} dx={-40} dy={-6} color="var(--e-in)" opacity={1} />
        <LonePair cx={O.x} cy={O.y} dx={40} dy={-6} color="var(--e-in)" opacity={1} />
        <LonePair cx={O.x} cy={O.y} dx={0} dy={-44} color="var(--e-in)" opacity={oMinus} />
        {/* par del carbanión del ylido */}
        <LonePair cx={CH2.x} cy={CH2.y} dx={-38} dy={-16} color="var(--e-in)" opacity={yMinus} />

        {/* ---- flechas ---- */}
        {showAdd && (
          <>
            <CurvedArrow static={figure} p0={a1tail} p1={a1p1} p2={a1head} progress={addProg} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a2tail} p1={a2p1} p2={a2head} progress={addProg} color="var(--e-out)" />
          </>
        )}
        {showCyc && (
          <CurvedArrow static={figure} p0={a3tail} p1={a3p1} p2={a3head} progress={cycProg} color="var(--e-in)" />
        )}
        {showFrag && (
          <>
            <CurvedArrow static={figure} p0={a4tail} p1={a4p1} p2={a4head} progress={fragProg} color="var(--e-out)" />
            <CurvedArrow static={figure} p0={a5tail} p1={a5p1} p2={a5head} progress={fragProg} color="var(--e-in)" />
          </>
        )}

        {/* ---- átomos ---- */}
        <circle cx={C1.x} cy={C1.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C1.x} y={C1.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>C</text>

        <circle cx={CM.x} cy={CM.y} r={21} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={CM.x} y={CM.y} dy={4} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={11}>CH₃</text>

        <circle cx={HC.x} cy={HC.y} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
        <text x={HC.x} y={HC.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>H</text>

        <circle cx={O.x} cy={O.y} r={20} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
        <text x={O.x} y={O.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={14}>O</text>
        <text x={O.x - 38} y={O.y - 26} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={oMinus}>–</text>

        <circle cx={CH2.x} cy={CH2.y} r={19} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={CH2.x} y={CH2.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={11}>CH₂</text>
        <text x={CH2.x - 30} y={CH2.y - 32} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={yMinus}>–</text>

        <circle cx={P.x} cy={P.y} r={22} fill="var(--base)" stroke="var(--base-stroke)" strokeWidth={2} />
        <text x={P.x} y={P.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={14}>P</text>
        <text x={P.x + 22} y={P.y - 26} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={pPlus}>+</text>
        <text x={PH3.x} y={PH3.y} textAnchor="middle" fill="var(--text-muted)" fontFamily="Inter" fontWeight={600} fontSize={12}>Ph₃</text>

        {[HA_OFF, HB_OFF].map((o, i) => (
          <g key={i}>
            <circle cx={CH2.x + o.x} cy={CH2.y + o.y} r={11} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
            <text x={CH2.x + o.x} y={CH2.y + o.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>H</text>
          </g>
        ))}
      </g>
    </svg>
  );
}
