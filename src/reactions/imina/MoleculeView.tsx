import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// Formación de una imina: acetaldehído + metilamina, catalizada por ácido.
//
//   CH3–CHO + CH3–NH2  →  (tetraédrico O⁻/N⁺)  →  carbinolamina  →
//   →  (–H2O, ion iminio)  →  CH3–CH=N–CH3
//
// Es la adición–eliminación clásica sobre C=O: el N ataca, los protones se
// reacomodan (O⁻ toma el H del N⁺), el OH se protona para convertirse en el
// buen grupo saliente H2O, y el par libre del N cierra el π del C=N mientras
// el agua sale. El H⁺ se regenera: la base de la desprotonación es agua que
// queda como H3O⁺, exactamente el catalizador que entró a protonar.
//
// Contabilidad de cargas (suma = 0 en todos los frames):
//   aldehído (0) + amina (0) → tetraédrico (+1/−1) → carbinolamina (0)
//   → ion iminio (+1) + H2O (0) → imina (0) + H3O⁺ (+1).
//
// Todos los átomos viajan con su dueño: los sustituyentes del N cuelgan de la
// posición ACTUAL del N, y el agua que sale arrastra a sus dos H.

const C1 = { x: 500, y: 265 }; // carbono del carbonilo
const O1 = { x: 500, y: 180 }; // oxígeno (carbonilo → carbinol → agua que sale)
const CM = { x: 404, y: 322 }; // CH3 del aldehído
const HC = { x: 562, y: 320 }; // H del carbonilo

const PI_OFF = -9; // segunda línea del C=O (a la izquierda)
const PI_INSET = 8;

const N_START = { x: 810, y: 240 };
const N_FINAL = { x: 618, y: 258 };

// sustituyentes del N, RELATIVOS a su posición actual (viajan con él)
const HN1_OFF = { x: 30, y: -46 }; // queda en la molécula hasta la desprotonación
const HN2_OFF = { x: -38, y: -40 }; // el que salta al O en el paso 2
const CH3N_OFF = { x: 58, y: 46 };

const H2_FINAL = { x: 536, y: 148 }; // HN2 aterriza al lado del O

// hidronio que protona el OH (entra arriba a la izquierda)
const OA_START = { x: 250, y: 70 };
const OA = { x: 322, y: 108 };
const HA1_OFF = { x: -34, y: -30 };
const HA2_OFF = { x: 36, y: -26 };
const HA3_OFF = { x: 38, y: 20 }; // el H que se dona
const HAC_FINAL = { x: 468, y: 148 }; // aterriza al otro lado del O

const W_EXIT = { x: 300, y: 390 }; // el agua sale abajo a la izquierda

// base que desprotona (entra arriba a la derecha): es agua que se vuelve H3O⁺
const B = { x: 716, y: 140 };
const BH1_OFF = { x: -12, y: -40 };
const BH2_OFF = { x: 42, y: 4 };
const H1_FINAL = { x: 686, y: 112 }; // HN1 viaja hasta la base

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  // ---- fase 0: la amina se acerca ----
  const nTravel = smoothstep(clamp((t - 0.04) / 0.26, 0, 1)); // 0.04 → 0.30
  const Nx = lerp(N_START.x, N_FINAL.x, nTravel);
  const Ny = lerp(N_START.y, N_FINAL.y, nTravel);
  const HN1 = { x: Nx + HN1_OFF.x, y: Ny + HN1_OFF.y };
  const CH3N = { x: Nx + CH3N_OFF.x, y: Ny + CH3N_OFF.y };

  // ---- fase 1: ataque nucleofílico (N → C; π → O) ----
  const addWin: [number, number] = [0.12, 0.32];
  const addProg = clamp((t - addWin[0]) / (addWin[1] - addWin[0]), 0, 1);
  const showAdd = t >= addWin[0] - 0.02 && t < 0.38;

  // ---- fase 2: O⁻ toma el H del N⁺ ----
  const h2Travel = smoothstep(clamp((t - 0.4) / 0.14, 0, 1)); // 0.40 → 0.54
  const HN2 = {
    x: lerp(N_FINAL.x + HN2_OFF.x, H2_FINAL.x, h2Travel),
    y: lerp(N_FINAL.y + HN2_OFF.y, H2_FINAL.y, h2Travel),
  };
  const h2Prog = clamp((t - 0.4) / 0.16, 0, 1); // flecha un poco más larga
  const showH2 = t >= 0.38 && t < 0.62;

  // ---- fase 3a: el hidronio protona el OH ----
  // entra recién DESPUÉS de t=0.58: el figureT del paso 2 (0.57) tiene que
  // mostrar la carbinolamina limpia, sin el fantasma del catalizador entrando
  const hydIn = smoothstep(clamp((t - 0.585) / 0.055, 0, 1)); // entra 0.585 → 0.64
  const OAx = lerp(OA_START.x, OA.x, hydIn);
  const OAy = lerp(OA_START.y, OA.y, hydIn);
  const hAcid = smoothstep(clamp((t - 0.6) / 0.08, 0, 1)); // el H viaja 0.60 → 0.68
  const HAC = {
    x: lerp(OAx + HA3_OFF.x, HAC_FINAL.x, hAcid),
    y: lerp(OAy + HA3_OFF.y, HAC_FINAL.y, hAcid),
  };
  const protProg = clamp((t - 0.6) / 0.12, 0, 1);
  const showProt = t >= 0.58 && t < 0.76;

  // ---- fase 3b: el agua sale, se forma el C=N ----
  const elimWin: [number, number] = [0.72, 0.86];
  const elimProg = clamp((t - elimWin[0]) / (elimWin[1] - elimWin[0]), 0, 1);
  const showElim = t >= elimWin[0] - 0.02 && t < 0.92;
  // el agua se aleja recién al final del paso: el figureT 0.86 tiene que
  // mostrarla aún cerca (saliendo), no ya en su esquina
  const wExit = smoothstep(clamp((t - 0.84) / 0.06, 0, 1)); // 0.84 → 0.90
  const Wdx = lerp(0, W_EXIT.x - O1.x, wExit);
  const Wdy = lerp(0, W_EXIT.y - O1.y, wExit);
  const ONow = { x: O1.x + Wdx, y: O1.y + Wdy };

  // ---- fase 4: desprotonación (la base se lleva el H del N⁺) ----
  // t=0.9 es el estado "ion iminio + agua" limpio: la base entra JUSTO después
  const bIn = smoothstep(clamp((t - 0.9) / 0.03, 0, 1));
  const h1Travel = smoothstep(clamp((t - 0.91) / 0.07, 0, 1)); // 0.91 → 0.98
  const HN1final = { x: lerp(HN1.x, H1_FINAL.x, h1Travel), y: lerp(HN1.y, H1_FINAL.y, h1Travel) };
  const deprotWin: [number, number] = [0.91, 0.98];
  const deprotProg = clamp((t - deprotWin[0]) / (deprotWin[1] - deprotWin[0]), 0, 1);
  const showDeprot = t >= deprotWin[0] - 0.02 && t < 1.0;

  // ---- estados de carga y pares ----
  const oMinus = addProg * (1 - h2Prog); // O⁻ del tetraédrico
  const nPlus = Math.min(1, addProg * (1 - h2Prog) + elimProg * (1 - deprotProg));
  const nLpReact = 1 - addProg; // par libre de la amina entrando
  const nLpCarb = h2Prog * (1 - elimProg); // par libre de la carbinolamina
  const nLpImine = deprotProg; // par libre de la imina producto
  const cNpi = elimProg; // segunda línea del C=N
  const cOmain = 1 - elimProg; // el enlace C–O muere cuando el agua sale

  // ---- geometría de las flechas ----
  // a1: par libre del N → C1 (cola en el par, cabeza a 26 px del carbono)
  const a1tail = { x: N_FINAL.x - 44, y: N_FINAL.y + 12 };
  const a1head = { x: C1.x + 26, y: C1.y + 2 };
  const a1p1 = { x: (a1tail.x + a1head.x) / 2 - 10, y: (a1tail.y + a1head.y) / 2 - 36 };

  // a2: π(C=O) → O (cola sobre el enlace, cabeza a 18 px del oxígeno)
  const a2tail = { x: C1.x - 12, y: (C1.y + O1.y) / 2 };
  const a2head = { x: O1.x, y: O1.y + 18 };
  const a2p1 = { x: a2tail.x - 30, y: (a2tail.y + a2head.y) / 2 };

  // a3: σ(N–H2) → O (el par del enlace se va con el oxígeno)
  const a3tail = { x: (N_FINAL.x + H2_FINAL.x) / 2 - 6, y: (N_FINAL.y + HN2_OFF.y + H2_FINAL.y) / 2 };
  const a3head = { x: O1.x + 16, y: O1.y + 10 };
  const a3p1 = { x: (a3tail.x + a3head.x) / 2 - 18, y: (a3tail.y + a3head.y) / 2 - 24 };

  // a4: par libre del O → H del hidronio
  const a4tail = { x: O1.x - 40, y: O1.y + 4 };
  const a4head = { x: HAC_FINAL.x - 4, y: HAC_FINAL.y + 12 };
  const a4p1 = { x: (a4tail.x + a4head.x) / 2 - 20, y: (a4tail.y + a4head.y) / 2 + 8 };

  // a5: σ(O_acid–H) → O_acid (el hidronio recupera su par)
  const a5tail = { x: (OAx + HA3_OFF.x + OAx) / 2 + 6, y: (OAy + HA3_OFF.y + OAy) / 2 + 4 };
  const a5head = { x: OAx + 24, y: OAy + 12 };
  const a5p1 = { x: (a5tail.x + a5head.x) / 2 + 10, y: (a5tail.y + a5head.y) / 2 - 16 };

  // a6: par libre del N → C1 (se arma el π del C=N); arco por abajo
  const a6tail = { x: N_FINAL.x - 28, y: N_FINAL.y + 32 };
  const a6head = { x: C1.x + 26, y: C1.y + 8 };
  const a6p1 = { x: (a6tail.x + a6head.x) / 2 - 6, y: (a6tail.y + a6head.y) / 2 + 30 };

  // a7: σ(C–O) → O (el agua se lleva el par); la cabeza sigue al O que se va
  const a7tail = { x: C1.x + 11, y: (C1.y + O1.y) / 2 + 6 };
  const a7head = { x: ONow.x + 22, y: ONow.y - 6 };
  const a7p1 = { x: (a7tail.x + a7head.x) / 2 + 24, y: (a7tail.y + a7head.y) / 2 - 14 };

  // a8: par libre de la base → H1 del N⁺
  const a8tail = { x: B.x - 36, y: B.y + 22 };
  const a8head = { x: H1_FINAL.x - 2, y: H1_FINAL.y + 12 };
  const a8p1 = { x: (a8tail.x + a8head.x) / 2 + 16, y: (a8tail.y + a8head.y) / 2 };

  // a9: σ(N–H1) → N (el protón se va, el par vuelve al N)
  const a9tail = { x: N_FINAL.x + 24, y: N_FINAL.y - 32 };
  const a9head = { x: N_FINAL.x + 12, y: N_FINAL.y - 18 };
  const a9p1 = { x: N_FINAL.x + 34, y: N_FINAL.y - 46 };

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
        {/* ---- enlaces del esqueleto del aldehído ---- */}
        <line x1={C1.x} y1={C1.y} x2={CM.x} y2={CM.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={C1.x} y1={C1.y} x2={HC.x} y2={HC.y} stroke="var(--bond)" strokeWidth={3} />
        {/* C=O: dos líneas mientras el carbonilo existe; el π se gasta en el
            ataque (a2) y la principal muere cuando el agua sale (a7) */}
        <line x1={C1.x} y1={C1.y} x2={ONow.x} y2={ONow.y} stroke="var(--bond)" strokeWidth={3} opacity={cOmain} />
        <line
          x1={C1.x + PI_OFF + PI_INSET} y1={C1.y + PI_INSET} x2={C1.x + PI_OFF + PI_INSET} y2={O1.y - PI_INSET}
          stroke="var(--bond)" strokeWidth={3} opacity={1 - addProg}
        />
        {/* C1–N: aparece con la llegada del N; segunda línea = π del C=N */}
        <line x1={C1.x} y1={C1.y} x2={Nx} y2={Ny} stroke="var(--bond)" strokeWidth={3} opacity={nTravel} />
        <line
          x1={C1.x} y1={C1.y - 6} x2={N_FINAL.x} y2={N_FINAL.y - 6}
          stroke="var(--bond)" strokeWidth={3} opacity={cNpi}
        />
        {/* enlaces del N (los sustituyentes siguen a su N) */}
        <line x1={Nx} y1={Ny} x2={CH3N.x} y2={CH3N.y} stroke="var(--bond)" strokeWidth={3} />
        <line x1={Nx} y1={Ny} x2={HN1.x} y2={HN1.y} stroke="var(--bond)" strokeWidth={3} opacity={1 - h1Travel} />
        <line x1={Nx} y1={Ny} x2={HN2.x} y2={HN2.y} stroke="var(--bond)" strokeWidth={3} opacity={1 - h2Travel} />
        {/* el O–H nacido en el paso 2 y el O–H nacido en la protonación */}
        <line x1={O1.x} y1={O1.y} x2={H2_FINAL.x} y2={H2_FINAL.y} stroke="var(--bond)" strokeWidth={3} opacity={h2Prog} />
        <line x1={O1.x} y1={O1.y} x2={HAC_FINAL.x} y2={HAC_FINAL.y} stroke="var(--bond)" strokeWidth={3} opacity={hAcid} />

        {/* ---- hidronio (catalizador) ---- */}
        <g opacity={hydIn}>
          <line x1={OAx} y1={OAy} x2={OAx + HA1_OFF.x} y2={OAy + HA1_OFF.y} stroke="var(--bond)" strokeWidth={3} />
          <line x1={OAx} y1={OAy} x2={OAx + HA2_OFF.x} y2={OAy + HA2_OFF.y} stroke="var(--bond)" strokeWidth={3} />
          <line x1={OAx} y1={OAy} x2={HAC.x} y2={HAC.y} stroke="var(--bond)" strokeWidth={3} opacity={1 - hAcid} />
          <LonePair cx={OAx} cy={OAy} dx={-40} dy={4} color="var(--e-in)" opacity={1} />
          <LonePair cx={OAx} cy={OAy} dx={-4} dy={42} color="var(--e-in)" opacity={protProg} />
          <circle cx={OAx} cy={OAy} r={20} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
          <text x={OAx} y={OAy} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={14}>O</text>
          {[HA1_OFF, HA2_OFF].map((o, i) => (
            <g key={i}>
              <circle cx={OAx + o.x} cy={OAy + o.y} r={11} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
              <text x={OAx + o.x} y={OAy + o.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>H</text>
            </g>
          ))}
        </g>
        {/* el H que viaja del hidronio al O del alcohol */}
        <circle cx={HAC.x} cy={HAC.y} r={11} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} opacity={hydIn} />
        <text x={HAC.x} y={HAC.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10} opacity={hydIn}>H</text>

        {/* ---- base que desprotona (agua → H3O⁺, el catalizador regenerado) ---- */}
        <g opacity={bIn}>
          <line x1={B.x} y1={B.y} x2={B.x + BH1_OFF.x} y2={B.y + BH1_OFF.y} stroke="var(--bond)" strokeWidth={3} />
          <line x1={B.x} y1={B.y} x2={B.x + BH2_OFF.x} y2={B.y + BH2_OFF.y} stroke="var(--bond)" strokeWidth={3} />
          <line x1={B.x} y1={B.y} x2={HN1final.x} y2={HN1final.y} stroke="var(--bond)" strokeWidth={3} opacity={h1Travel} />
          <LonePair cx={B.x} cy={B.y} dx={-36} dy={22} color="var(--e-in)" opacity={1 - h1Travel} />
          <LonePair cx={B.x} cy={B.y} dx={-40} dy={-4} color="var(--e-in)" opacity={1} />
          <circle cx={B.x} cy={B.y} r={20} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
          <text x={B.x} y={B.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={14}>O</text>
          {[BH1_OFF, BH2_OFF].map((o, i) => (
            <g key={i}>
              <circle cx={B.x + o.x} cy={B.y + o.y} r={11} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
              <text x={B.x + o.x} y={B.y + o.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>H</text>
            </g>
          ))}
          <text x={B.x + 38} y={B.y - 26} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={h1Travel}>+</text>
        </g>

        {/* ---- pares libres del oxígeno ---- */}
        <LonePair cx={ONow.x} cy={ONow.y} dx={-34} dy={8} color="var(--e-in)" opacity={1} />
        <LonePair cx={ONow.x} cy={ONow.y} dx={34} dy={8} color="var(--e-in)" opacity={1} />
        <LonePair cx={ONow.x} cy={ONow.y} dx={0} dy={-44} color="var(--e-in)" opacity={oMinus} />

        {/* ---- pares libres del N (tres etapas, tres posiciones) ---- */}
        <LonePair cx={Nx} cy={Ny} dx={-40} dy={14} color="var(--e-in)" opacity={nLpReact} />
        <LonePair cx={N_FINAL.x} cy={N_FINAL.y} dx={-16} dy={38} color="var(--e-in)" opacity={nLpCarb} />
        <LonePair cx={N_FINAL.x} cy={N_FINAL.y} dx={32} dy={-34} color="var(--e-in)" opacity={nLpImine} />

        {/* ---- flechas ---- */}
        {showAdd && (
          <>
            <CurvedArrow static={figure} p0={a1tail} p1={a1p1} p2={a1head} progress={addProg} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a2tail} p1={a2p1} p2={a2head} progress={addProg} color="var(--e-out)" />
          </>
        )}
        {showH2 && (
          <CurvedArrow static={figure} p0={a3tail} p1={a3p1} p2={a3head} progress={h2Prog} color="var(--e-in)" />
        )}
        {showProt && (
          <>
            <CurvedArrow static={figure} p0={a4tail} p1={a4p1} p2={a4head} progress={protProg} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a5tail} p1={a5p1} p2={a5head} progress={protProg} color="var(--e-out)" />
          </>
        )}
        {showElim && (
          <>
            <CurvedArrow static={figure} p0={a6tail} p1={a6p1} p2={a6head} progress={elimProg} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a7tail} p1={a7p1} p2={a7head} progress={elimProg} color="var(--e-out)" />
          </>
        )}
        {showDeprot && (
          <>
            <CurvedArrow static={figure} p0={a8tail} p1={a8p1} p2={a8head} progress={deprotProg} color="var(--e-in)" />
            <CurvedArrow static={figure} p0={a9tail} p1={a9p1} p2={a9head} progress={deprotProg} color="var(--e-out)" />
          </>
        )}

        {/* ---- átomos ---- */}
        <circle cx={C1.x} cy={C1.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={C1.x} y={C1.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>C</text>

        <circle cx={CM.x} cy={CM.y} r={21} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={CM.x} y={CM.y} dy={4} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={11}>CH₃</text>

        <circle cx={HC.x} cy={HC.y} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
        <text x={HC.x} y={HC.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>H</text>

        <circle cx={ONow.x} cy={ONow.y} r={20} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
        <text x={ONow.x} y={ONow.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={14}>O</text>
        <text x={ONow.x - 30} y={ONow.y - 22} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={oMinus}>–</text>

        <circle cx={Nx} cy={Ny} r={21} fill="var(--nitrogen)" stroke="var(--nitrogen-stroke)" strokeWidth={2} />
        <text x={Nx} y={Ny} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={14}>N</text>
        <text x={N_FINAL.x + 26} y={N_FINAL.y + 36} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={nPlus}>+</text>

        <circle cx={CH3N.x} cy={CH3N.y} r={21} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
        <text x={CH3N.x} y={CH3N.y} dy={4} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={11}>CH₃</text>

        {/* H del N: HN1 viaja a la base en el último paso; HN2 salta al O */}
        <circle cx={HN1final.x} cy={HN1final.y} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
        <text x={HN1final.x} y={HN1final.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>H</text>
        <circle cx={HN2.x} cy={HN2.y} r={12} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
        <text x={HN2.x} y={HN2.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={10}>H</text>
      </g>
    </svg>
  );
}
