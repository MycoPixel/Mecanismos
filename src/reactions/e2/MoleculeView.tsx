import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// Mismo sustrato/layout visual que SN1 y E1 (bromuro de terc-butilo), para
// que las cuatro reacciones se vean consistentes en tamaño y estilo. La
// diferencia de E2 no está en la molécula sino en la dinámica: acá no hay
// carbocatión y las tres flechas ocurren en la misma ventana temporal.
const C = { x: 450, y: 230 };
const BOND_LEN = 90;
const BR_NEAR = C.x + BOND_LEN;
const BR_FAR = 800;

const ME_OFFSETS = [
  { dx: 0, dy: -60 },
  { dx: -64, dy: 36 },
  { dx: 64, dy: 36 },
];
// el metilo con índice BETA_IDX es el que pierde un H y se convierte en =CH2;
// a diferencia de los otros dos, este se dibuja como carbono + 3 hidrógenos
// explícitos, porque uno de esos tres H se va con la base.
const BETA_IDX = 2;

const BETA_DIR_LEN = Math.hypot(ME_OFFSETS[BETA_IDX].dx, ME_OFFSETS[BETA_IDX].dy);
const BETA_UX = ME_OFFSETS[BETA_IDX].dx / BETA_DIR_LEN;
const BETA_UY = ME_OFFSETS[BETA_IDX].dy / BETA_DIR_LEN;
const BETA_PX = -BETA_UY;
const BETA_PY = BETA_UX;

const H_LEAVE_LOCAL = { dx: BETA_UX * 44, dy: BETA_UY * 44 };
const H_STAY_A_LOCAL = { dx: BETA_UX * 8 + BETA_PX * 25, dy: BETA_UY * 8 + BETA_PY * 25 };
const H_STAY_B_LOCAL = { dx: BETA_UX * 8 - BETA_PX * 25, dy: BETA_UY * 8 - BETA_PY * 25 };

// La base entra por la misma recta que C→Cβ→Hβ: en E2 el ángulo B–Hβ–Cβ
// tiene que ser casi lineal (ataque anti-periplanar al C–Br), así que
// aproximar sobre esta eje da la geometría correcta y evita tener que
// posarla a mano sobre el hidrógeno.
const APPROACH_UX = BETA_UX;
const APPROACH_UY = BETA_UY;
// Distancia centro a centro entre la base y el H cuando lo atrapa. El radio
// de la base es 17 y el del H 10, así que ~27 los deja tangentes: se ven las
// dos esferas pegadas por el enlace, sin que la base tape el hidrógeno.
const CONTACT_GAP = 27;

const mePos = ME_OFFSETS.map((o) => ({ x: C.x + o.dx * 0.55, y: C.y + o.dy }));
const betaAnchor = mePos[BETA_IDX];

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  // ---- todo ocurre en una sola ventana concertada: sin carbocatión, sin pasos separados ----
  const approachProg = smoothstep(clamp((t - 0.05) / 0.33, 0, 1)); // 0.05 → 0.38: la base se acerca
  const grabProg = smoothstep(clamp((t - 0.4) / 0.12, 0, 1)); // 0.40 → 0.52: toma el Hβ
  const retreatProg = smoothstep(clamp((t - 0.52) / 0.34, 0, 1)); // 0.52 → 0.86: se retira

  // el doble enlace se estira hacia afuera al formarse, igual que en E1, para
  // que la segunda línea del π no quede escondida bajo los círculos
  const alkeneStretch = smoothstep(clamp((t - 0.42) / 0.3, 0, 1)); // 0.42 → 0.72
  const betaC = {
    x: betaAnchor.x + BETA_UX * 22 * alkeneStretch,
    y: betaAnchor.y + BETA_UY * 22 * alkeneStretch,
  };

  const HleaveOrigin = { x: betaC.x + H_LEAVE_LOCAL.dx, y: betaC.y + H_LEAVE_LOCAL.dy };
  const HstayA = { x: betaC.x + H_STAY_A_LOCAL.dx, y: betaC.y + H_STAY_A_LOCAL.dy };
  const HstayB = { x: betaC.x + H_STAY_B_LOCAL.dx, y: betaC.y + H_STAY_B_LOCAL.dy };

  // El H se queda en su sitio (solo se corre 4 px hacia la base) y es la base
  // la que se apoya al lado. Antes la base se quedaba exactamente en la
  // posición del H y lo tapaba por completo.
  const Hfinal = {
    x: HleaveOrigin.x + APPROACH_UX * 4,
    y: HleaveOrigin.y + APPROACH_UY * 4,
  };
  const restSpot = {
    x: Hfinal.x + APPROACH_UX * CONTACT_GAP,
    y: Hfinal.y + APPROACH_UY * CONTACT_GAP,
  };
  const startSpot = {
    x: restSpot.x + APPROACH_UX * 300,
    y: restSpot.y + APPROACH_UY * 300,
  };
  const away = { x: lerp(restSpot.x, startSpot.x, 0.4), y: lerp(restSpot.y, startSpot.y, 0.4) };
  const stage1 = { x: lerp(startSpot.x, restSpot.x, approachProg), y: lerp(startSpot.y, restSpot.y, approachProg) };
  const Bx = lerp(stage1.x, away.x, retreatProg);
  const By = lerp(stage1.y, away.y, retreatProg);

  const baseVis = smoothstep(clamp((t - 0.16) / 0.14, 0, 1));
  const baseChargeOpacity = baseVis * (1 - smoothstep(clamp((t - 0.5) / 0.08, 0, 1)));

  // Pares libres de la base. El que hace el ataque va del lado que mira al Hβ,
  // justo donde arranca la primera flecha, y se apaga cuando el H lo consume.
  // Los otros dos son fijos. Ojo: LonePair toma dx/dy como vector de
  // desplazamiento desde el átomo (hace cx+dx), no como dirección normalizada.
  const ATTACK_LP_OFFSET = { x: -10, y: -18 }; // hacia el Hβ, por encima
  const attackLPOpacity = baseVis * (1 - grabProg);

  // Una vez atrapado, el H viaja con la base: se mantiene a CONTACT_GAP sobre
  // la misma recta, tomando como referencia la posición actual de la base. Si
  // el H se quedara clavado en Hfinal, al retirarse la base dejaría un enlace
  // B–H larguísimo.
  const Hbonded = {
    x: Bx - APPROACH_UX * CONTACT_GAP,
    y: By - APPROACH_UY * CONTACT_GAP,
  };
  const Hcur = {
    x: lerp(HleaveOrigin.x, Hbonded.x, grabProg),
    y: lerp(HleaveOrigin.y, Hbonded.y, grabProg),
  };
  const sigmaCHOpacity = 1 - grabProg;
  const baseHBondOpacity = grabProg;

  // el Br se va al mismo tiempo que el Hβ, no en un paso previo
  const brProg = smoothstep(clamp((t - 0.4) / 0.46, 0, 1)); // 0.40 → 0.86
  const Brx = lerp(BR_NEAR, BR_FAR, brProg);
  const Bry = C.y;
  const brBondOpacity = Math.max(0, 1 - brProg * 2.2);
  const brChargeOpacity = smoothstep(clamp((brProg - 0.5) / 0.4, 0, 1));

  const pi_bondOpacity = alkeneStretch;

  // las tres flechas comparten la MISMA ventana temporal: eso es lo que hace
  // que el mecanismo se vea concertado y no como tres pasos seguidos.
  const arrowWindow: [number, number] = [0.4, 0.56];
  const arrowProg = clamp((t - arrowWindow[0]) / (arrowWindow[1] - arrowWindow[0]), 0, 1);
  const showArrows = t >= arrowWindow[0] - 0.02 && t < 0.64;

  const dirX = betaC.x - C.x;
  const dirY = betaC.y - C.y;
  const dirLen = Math.hypot(dirX, dirY) || 1;
  const perpX = (-dirY / dirLen) * 7;
  const perpY = (dirX / dirLen) * 7;

  // La tercera flecha tiene que salir del ENLACE Cα–Br, no del átomo de
  // carbono: los dos electrones que se lleva el bromo son los del enlace σ,
  // no un par suelto del C. Por eso el origen va sobre la línea del enlace,
  // unos píxeles pasado el carbono (su círculo llega hasta C.x+20) y 14 px por
  // encima para que se lea como enlace y no como átomo. Se ancla en un punto
  // fijo —el enlace es horizontal y el Br solo se va hacia la derecha— para
  // que la cola no "resbale" por el enlace mientras el bromo se aleja.
  const cbondTail = { x: C.x + 40, y: C.y - 14 };
  const cbondHead = { x: Brx - 22, y: Bry - 20 };
  // el arco se achata/acorta con la distancia para no verse vertical cuando
  // el bromo todavía está cerca
  const cbondBow = clamp(Math.hypot(cbondHead.x - cbondTail.x, cbondHead.y - cbondTail.y) * 0.3, 14, 42);

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
      {/* enlaces */}
      <line x1={C.x} y1={C.y} x2={Brx} y2={Bry} stroke="var(--bond)" strokeWidth={3} opacity={brBondOpacity} />
      {[0, 1].map((i) => (
        <line key={i} x1={C.x} y1={C.y} x2={mePos[i].x} y2={mePos[i].y} stroke="var(--bond)" strokeWidth={3} />
      ))}
      <line x1={C.x} y1={C.y} x2={betaC.x} y2={betaC.y} stroke="var(--bond)" strokeWidth={3} />
      {/* segunda línea del doble enlace C=C, aparece al formarse el π */}
      <line
        x1={C.x + perpX}
        y1={C.y + perpY}
        x2={betaC.x + perpX}
        y2={betaC.y + perpY}
        stroke="var(--bond)"
        strokeWidth={3}
        opacity={pi_bondOpacity}
      />
      {/* los dos H que se quedan en el carbono beta, siempre unidos */}
      <line x1={betaC.x} y1={betaC.y} x2={HstayA.x} y2={HstayA.y} stroke="var(--bond)" strokeWidth={2.5} />
      <line x1={betaC.x} y1={betaC.y} x2={HstayB.x} y2={HstayB.y} stroke="var(--bond)" strokeWidth={2.5} />
      {/* el Hβ: primero unido al carbono beta, después a la base */}
      <line x1={betaC.x} y1={betaC.y} x2={Hcur.x} y2={Hcur.y} stroke="var(--bond)" strokeWidth={2.5} opacity={sigmaCHOpacity} />
      <line x1={Bx} y1={By} x2={Hcur.x} y2={Hcur.y} stroke="var(--bond)" strokeWidth={2.5} opacity={baseHBondOpacity} />

      {/* pares libres del bromo */}
      <LonePair cx={Brx} cy={Bry} dx={0} dy={-32} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={0} dy={32} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={34} dy={0} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={-34} dy={0} color="var(--e-out)" opacity={brChargeOpacity} />

      {/* las tres flechas concertadas — misma ventana temporal, nunca secuenciales */}
      {showArrows && (
        <>
          {/* Arrow 1: par libre de la base → Hβ */}
          <CurvedArrow static={figure}
            p0={{ x: Bx - 8, y: By - 14 }}
            p1={{ x: (Bx - 8 + HleaveOrigin.x + 8) / 2, y: Math.min(By - 14, HleaveOrigin.y - 10) - 36 }}
            p2={{ x: HleaveOrigin.x + 8, y: HleaveOrigin.y - 10 }}
            progress={arrowProg}
            color="var(--e-in)"
          />
          {/* Arrow 2: enlace Cβ–H → enlace Cα–Cβ (forma el π) */}
          <CurvedArrow static={figure}
            p0={{ x: (betaC.x + HleaveOrigin.x) / 2, y: (betaC.y + HleaveOrigin.y) / 2 }}
            p1={{ x: (betaC.x + C.x) / 2 + 26, y: (betaC.y + C.y) / 2 - 34 }}
            p2={{ x: (betaC.x + C.x) / 2, y: (betaC.y + C.y) / 2 - 4 }}
            progress={arrowProg}
            color="var(--e-in)"
          />
          {/* Arrow 3: enlace Cα–Br → Br (los electrones del enlace se van con el bromo) */}
          <CurvedArrow static={figure}
            p0={cbondTail}
            p1={{ x: (cbondTail.x + cbondHead.x) / 2, y: Math.min(cbondTail.y, cbondHead.y) - cbondBow }}
            p2={cbondHead}
            progress={arrowProg}
            color="var(--e-out)"
          />
        </>
      )}

      {/* átomos */}
      <circle cx={C.x} cy={C.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
      <text x={C.x} y={C.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
        C
      </text>

      {[0, 1].map((i) => (
        <g key={i}>
          <circle cx={mePos[i].x} cy={mePos[i].y} r={21} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
          <text x={mePos[i].x} y={mePos[i].y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={11}>
            CH₃
          </text>
        </g>
      ))}

      {/* carbono beta explícito, con sus 3 H por separado */}
      <circle cx={betaC.x} cy={betaC.y} r={14} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
      <text x={betaC.x} y={betaC.y} dy={4} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={11}>
        C
      </text>
      <circle cx={HstayA.x} cy={HstayA.y} r={10} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
      <text x={HstayA.x} y={HstayA.y} dy={3.5} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9}>H</text>
      <circle cx={HstayB.x} cy={HstayB.y} r={10} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
      <text x={HstayB.x} y={HstayB.y} dy={3.5} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9}>H</text>
      <circle cx={Hcur.x} cy={Hcur.y} r={10} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
      <text x={Hcur.x} y={Hcur.y} dy={3.5} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9}>H</text>

      <circle cx={Brx} cy={Bry} r={22} fill="var(--bromine)" stroke="var(--bromine-stroke)" strokeWidth={2} />
      <text x={Brx} y={Bry} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
        Br
      </text>
      <text x={Brx + 30} y={Bry - 20} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={brChargeOpacity}>
        –
      </text>

      {/* pares libres de la base: el que ataca, más los dos fijos */}
      <LonePair cx={Bx} cy={By} dx={ATTACK_LP_OFFSET.x} dy={ATTACK_LP_OFFSET.y} color="var(--e-in)" opacity={attackLPOpacity} />
      <LonePair cx={Bx} cy={By} dx={0} dy={27} color="var(--e-in)" opacity={baseVis} />
      <LonePair cx={Bx} cy={By} dx={29} dy={0} color="var(--e-in)" opacity={baseVis} />

      {/* base genérica :B, se detiene en el punto de encuentro, no entra a la molécula */}
      <circle cx={Bx} cy={By} r={17} fill="var(--base)" stroke="var(--base-stroke)" strokeWidth={2} opacity={baseVis} />
      <text x={Bx} y={By} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={12} opacity={baseVis}>
        B
      </text>
      <text x={Bx - 30} y={By + 6} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)" opacity={baseChargeOpacity}>
        –
      </text>
      </g>
    </svg>
  );
}
