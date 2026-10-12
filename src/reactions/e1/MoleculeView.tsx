import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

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
// explícitos (no como un solo círculo "CH3"), porque uno de esos tres H se va
// con la base y el resultado debe verse como =CH2, nunca como un CH4 suelto.
const BETA_IDX = 2;

const BETA_DIR_LEN = Math.hypot(ME_OFFSETS[BETA_IDX].dx, ME_OFFSETS[BETA_IDX].dy);
const BETA_UX = ME_OFFSETS[BETA_IDX].dx / BETA_DIR_LEN; // dirección hacia afuera, desde C
const BETA_UY = ME_OFFSETS[BETA_IDX].dy / BETA_DIR_LEN;
const BETA_PX = -BETA_UY; // perpendicular a esa dirección
const BETA_PY = BETA_UX;

// posiciones de los 3 H sobre el carbono beta, relativas a ese carbono:
// uno apuntando bien hacia afuera (el que se va) y dos a los costados (se quedan)
const H_LEAVE_LOCAL = { dx: BETA_UX * 44, dy: BETA_UY * 44 };
const H_STAY_A_LOCAL = { dx: BETA_UX * 8 + BETA_PX * 25, dy: BETA_UY * 8 + BETA_PY * 25 };
const H_STAY_B_LOCAL = { dx: BETA_UX * 8 - BETA_PX * 25, dy: BETA_UY * 8 - BETA_PY * 25 };

// la base entra desde una esquina vacía del lienzo, pero se detiene bastante
// antes de llegar a la molécula: es el H el que recorre parte del camino hacia ella.
const BASE_FAR = { x: 850, y: 400 };

function spreadOf(t: number): number {
  if (t <= 0.42) return 0.55 + 0.45 * smoothstep(t / 0.42);
  if (t < 0.62) return 1.0;
  return 1.0 - 0.45 * smoothstep((t - 0.62) / 0.38);
}

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  // ---- fase 1: ionización (idéntica a SN1) ----
  const brProg = smoothstep(clamp(t / 0.42, 0, 1));
  const Brx = lerp(BR_NEAR, BR_FAR, brProg);
  const Bry = C.y;

  const spread = spreadOf(t);
  const mePos = ME_OFFSETS.map((o) => ({
    x: C.x + o.dx * spread * 0.55,
    y: C.y + o.dy,
  }));

  // El enlace se desvanece con la opacidad, sin un corte brusco por distancia:
  // el guardia `Brx-C.x <= BOND_LEN+8` se disparaba en t≈0.04, mucho antes de
  // que la opacidad empezara a bajar, y dejaba sin efecto el desvanecido
  // gradual. Ahora el enlace se apaga entre t=0 y t≈0.20, que es justo cuando
  // ocurre la ionización descrita en el paso 2, y la cola de la flecha puede
  // apoyarse en un enlace que todavía se ve.
  const brBondOpacity = Math.max(0, 1 - brProg * 2.2);
  const brChargeOpacity = smoothstep((brProg - 0.55) / 0.4);

  const cationOn = smoothstep((t - 0.26) / 0.14) * (1 - smoothstep((t - 0.7) / 0.14));

  // La ventana de la flecha termina justo cuando el enlace se desvanece
  // (brBondOpacity llega a 0 en t≈0.197), para que el origen de la flecha
  // nunca quede apuntando a un enlace que ya no está. Antes llegaba a 0.30,
  // con el enlace ya borrado y la flecha todavía dibujándose.
  const a1Window: [number, number] = [0.03, 0.19];
  const a1prog = clamp((t - a1Window[0]) / (a1Window[1] - a1Window[0]), 0, 1);
  const showArrow1 = t >= a1Window[0] && t < 0.2;

  // La flecha tiene que salir del ENLACE Cα–Br, no del átomo de carbono: los
  // dos electrones que se lleva el bromo son los del enlace σ. El origen va
  // sobre la línea del enlace, unos píxeles pasado el carbono (su círculo
  // llega hasta C.x+20) y 14 px por encima para que se lea como enlace y no
  // como átomo. Se ancla en un punto fijo —el enlace es horizontal y el Br
  // solo se va hacia la derecha— para que la cola no resbale por el enlace.
  const cbondTail = { x: C.x + 40, y: C.y - 14 };
  const cbondHead = { x: Brx - 22, y: Bry - 20 };
  // el arco se achata/acorta con la distancia para no verse vertical cuando
  // el bromo todavía está cerca
  const cbondBow = clamp(Math.hypot(cbondHead.x - cbondTail.x, cbondHead.y - cbondTail.y) * 0.3, 14, 42);

  // ---- fase 2: eliminación (propia de E1) ----
  const betaAnchor = mePos[BETA_IDX]; // posición sin estirar, referencia estable

  // el metilo beta se estira hacia afuera al formarse el alqueno, para que el doble
  // enlace tenga espacio visible entre los átomos (si no, la segunda línea queda
  // escondida bajo los círculos, que están muy cerca uno del otro)
  const alkeneStretch = smoothstep(clamp((t - 0.74) / 0.22, 0, 1));
  const betaC = {
    x: betaAnchor.x + BETA_UX * 22 * alkeneStretch,
    y: betaAnchor.y + BETA_UY * 22 * alkeneStretch,
  };

  const HleaveOrigin = { x: betaC.x + H_LEAVE_LOCAL.dx, y: betaC.y + H_LEAVE_LOCAL.dy };
  const HstayA = { x: betaC.x + H_STAY_A_LOCAL.dx, y: betaC.y + H_STAY_A_LOCAL.dy };
  const HstayB = { x: betaC.x + H_STAY_B_LOCAL.dx, y: betaC.y + H_STAY_B_LOCAL.dy };

  // La base se acerca hasta quedar AL LADO del H, no encima. El H mide r=10 y
  // la base r=17, así que con los centros a GRAB_GAP < 27 el borro de la base
  // se lo come entero. 29 los deja tangentes: se ven las dos esferas pegadas
  // por el enlace, como el final de E2 (CONTACT_GAP = 17 + 10 = 27).
  const GRAB_GAP = 29;
  const toBaseX = BASE_FAR.x - HleaveOrigin.x;
  const toBaseY = BASE_FAR.y - HleaveOrigin.y;
  const toBaseLen = Math.hypot(toBaseX, toBaseY) || 1;
  const ux = toBaseX / toBaseLen;
  const uy = toBaseY / toBaseLen;
  const contact = { x: HleaveOrigin.x + ux * GRAB_GAP, y: HleaveOrigin.y + uy * GRAB_GAP };
  const away = { x: lerp(contact.x, BASE_FAR.x, 0.45), y: lerp(contact.y, BASE_FAR.y, 0.45) };

  const approachProg = smoothstep(clamp((t - 0.62) / 0.23, 0, 1)); // 0.62 → 0.85: acercarse hasta tocar el H
  const grabProg = smoothstep(clamp((t - 0.85) / 0.05, 0, 1)); // 0.85 → 0.90: lo agarra (ventana corta)
  const retreatProg = smoothstep(clamp((t - 0.9) / 0.1, 0, 1)); // 0.90 → 1.0: se retira ya con el H

  const stage1 = { x: lerp(BASE_FAR.x, contact.x, approachProg), y: lerp(BASE_FAR.y, contact.y, approachProg) };
  const Bx = lerp(stage1.x, away.x, retreatProg);
  const By = lerp(stage1.y, away.y, retreatProg);

  const baseVis = smoothstep((t - 0.5) / 0.12);
  const baseChargeOpacity = baseVis * (1 - smoothstep((t - 0.86) / 0.1));

  // Pares libres de la base. El que hace el ataque va del lado que mira al Hβ,
  // justo donde arranca la flecha base→Hβ, y se apaga cuando el H lo consume
  // (al formar el enlace B–H ese par ya no es libre). Los otros dos son fijos.
  // Ojo: LonePair toma dx/dy como vector de desplazamiento desde el átomo
  // (hace cx+dx), no como dirección normalizada.
  const ATTACK_LP_OFFSET = { x: -10, y: -18 }; // hacia el Hβ, por encima
  const attackLPOpacity = baseVis * (1 - grabProg);

  // El H no se mueve mientras la base se acerca; recién cuando esta llega
  // (grabProg) se despega del carbono y viaja con ella. El offset lo mantiene a
  // GRAB_GAP del centro de la base, no pegado a su borde: si se pegara al borde,
  // los círculos se solaparían y el H quedaría tapado al alejarse la base.
  const Hcur = {
    x: lerp(HleaveOrigin.x, Bx - ux * GRAB_GAP, grabProg),
    y: lerp(HleaveOrigin.y, By - uy * GRAB_GAP, grabProg),
  };
  const sigmaCHOpacity = 1 - grabProg;
  const baseHBondOpacity = grabProg;

  const pi_bondOpacity = alkeneStretch;

  // única flecha del paso de eliminación: sale del enlace C–H (el que se rompe) y
  // termina formando el nuevo enlace π entre C y el carbono beta — NO sale de la base.
  const elimWindow: [number, number] = [0.78, 0.9];
  const elimProg = clamp((t - elimWindow[0]) / (elimWindow[1] - elimWindow[0]), 0, 1);
  const showElimArrow = t >= elimWindow[0] && t < 0.96;

  // La OTRA flecha de la eliminación: el par libre de la base ataca al Hβ. Sin
  // esta, E1 mostraba solo el C–H → π y la base no hacía nada visible, aunque
  // el paso sea justamente "la base retira un hidrógeno". Comparte la ventana
  // con la del enlace porque las dos van juntas.
  // La cabeza apunta a la posición ORIGINAL del H sobre el carbono, no a Hcur:
  // si siguiera al H en su viaje hacia la base, la flecha se encogería hasta
  // desaparecer justo cuando el H queda unido a la base. La cola usa stage1 (la
  // base antes de retirarse) y no Bx: si siguiera a la base mientras se aleja
  // con el H, la flecha se estiraría a lo largo de todo el resto del paso.
  const baseAttackTail = { x: stage1.x - 8, y: stage1.y - 14 };
  const baseAttackHead = { x: HleaveOrigin.x + 8, y: HleaveOrigin.y - 10 };
  const showBaseArrow = t >= elimWindow[0] && t < 0.96;

  // perpendicular al eje C–betaC, para la segunda línea del doble enlace
  const dirX = betaC.x - C.x;
  const dirY = betaC.y - C.y;
  const dirLen = Math.hypot(dirX, dirY) || 1;
  const perpX = (-dirY / dirLen) * 7;
  const perpY = (dirX / dirLen) * 7;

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
      {/* el H que se va: primero unido al carbono beta, después a la base */}
      <line x1={betaC.x} y1={betaC.y} x2={Hcur.x} y2={Hcur.y} stroke="var(--bond)" strokeWidth={2.5} opacity={sigmaCHOpacity} />
      <line x1={Bx} y1={By} x2={Hcur.x} y2={Hcur.y} stroke="var(--bond)" strokeWidth={2.5} opacity={baseHBondOpacity} />

      {/* pares libres del bromo */}
      <LonePair cx={Brx} cy={Bry} dx={0} dy={-32} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={0} dy={32} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={34} dy={0} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={-34} dy={0} color="var(--e-out)" opacity={brChargeOpacity} />

      {/* orbital p vacío del carbocatión (al frente) */}
      {cationOn > 0.01 && (
        <>
          <circle cx={C.x} cy={C.y - 30} r={13} fill="none" stroke="var(--e-out)" strokeWidth={1.5} strokeDasharray="3,3" opacity={cationOn * 0.9} />
          <circle cx={C.x} cy={C.y + 30} r={13} fill="none" stroke="var(--e-out)" strokeWidth={1.5} strokeDasharray="3,3" opacity={cationOn * 0.9} />
        </>
      )}

      {/* flechas */}
      {showArrow1 && (
        <CurvedArrow static={figure}
          p0={cbondTail}
          p1={{ x: (cbondTail.x + cbondHead.x) / 2, y: Math.min(cbondTail.y, cbondHead.y) - cbondBow }}
          p2={cbondHead}
          progress={a1prog}
          color="var(--e-out)"
        />
      )}
      {showElimArrow && (
        <CurvedArrow static={figure}
          p0={{ x: (betaC.x + HleaveOrigin.x) / 2, y: (betaC.y + HleaveOrigin.y) / 2 }}
          p1={{ x: (betaC.x + C.x) / 2 + 26, y: (betaC.y + C.y) / 2 - 34 }}
          p2={{ x: (betaC.x + C.x) / 2, y: (betaC.y + C.y) / 2 - 4 }}
          progress={elimProg}
          color="var(--e-in)"
        />
      )}

      {showBaseArrow && (
        <CurvedArrow static={figure}
          p0={baseAttackTail}
          p1={{
            x: (baseAttackTail.x + baseAttackHead.x) / 2,
            y: Math.min(baseAttackTail.y, baseAttackHead.y) - 30,
          }}
          p2={baseAttackHead}
          progress={elimProg}
          color="var(--e-in)"
        />
      )}

      {/* átomos */}
      <circle cx={C.x} cy={C.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
      <text x={C.x} y={C.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
        C
      </text>
      <text x={C.x + 26} y={C.y - 26} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={cationOn}>
        +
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
