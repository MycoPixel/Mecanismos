import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// E1cb con 4-bromobutan-2-ona:  CH3–CO–CH2–CH2–Br  →  CH3–CO–CH=CH2
//
//   C1(CH3) – C2(=O) – C3(H ácido) – C4(H2) – Br
//                    ↑ este H    ↑ este Br
//
// El H que se va NO es un β-H cualquiera: es el del carbono α al carbonilo, así
// que es bastante ácido (pKa ≈ 20) y el anión que deja está estabilizado por
// resonancia con el C=O. Por eso la base lo quita PRIMERO (rápido y reversible)
// y sólo después sale el Br⁻, que es un paso lento. Ese orden invertido —protón
// primero, grupo saliente después— es exactamente lo que significa E1cb.
//
// Ojo con la geometría: los dos enlaces C–C salen de C3 en 180º (cadena
// horizontal), así que los dos H de C3 van para abajo. Cuando uno se va, C3 pasa
// de sp3 a sp2 y el H que queda baja al eje vertical, que es lo que le toca con
// los dos C abiertos en línea.
const C1 = { x: 250, y: 230 }; // CH3
const C2 = { x: 370, y: 230 }; // carbonilo de la cetona
const O2 = { x: 370, y: 130 };
const C3 = { x: 490, y: 230 }; // carbono α: el que pierde el H
const C4 = { x: 610, y: 230 }; // carbono β: el que pierde al Br
const BR_NEAR = 700;
const BR_FAR = 810;

const H_LEAVE_LOCAL = { dx: 34, dy: 40 };
const H_STAY_FROM_LOCAL = { dx: -34, dy: 40 }; // sp3: abajo a la izquierda
const H_STAY_TO_LOCAL = { dx: 0, dy: 62 }; // sp2: abajo, en el eje

// La base entra por la prolongación de la recta C3→H, igual que en E1/E2: así el
// H queda entre el carbono y la base y se sigue viendo. GRAB_GAP es la
// distancia centro a centro con la base encima; r_base 17 + r_H 10 = 27, así que
// 29 los deja tangentes.
const H_DIR_LEN = Math.hypot(H_LEAVE_LOCAL.dx, H_LEAVE_LOCAL.dy);
const H_UX = H_LEAVE_LOCAL.dx / H_DIR_LEN;
const H_UY = H_LEAVE_LOCAL.dy / H_DIR_LEN;
const GRAB_GAP = 29;
const BASE_FAR_OFFSET = 130; // tan lejos del H como entra la base

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  // ---- fase 1: desprotonación → enolato ----
  const flatten = smoothstep(clamp((t - 0.5) / 0.16, 0, 1)); // 0.50 → 0.66
  const hStayL = {
    dx: lerp(H_STAY_FROM_LOCAL.dx, H_STAY_TO_LOCAL.dx, flatten),
    dy: lerp(H_STAY_FROM_LOCAL.dy, H_STAY_TO_LOCAL.dy, flatten),
  };

  const hLeaveOrigin = { x: C3.x + H_LEAVE_LOCAL.dx, y: C3.y + H_LEAVE_LOCAL.dy };
  const hStay = { x: C3.x + hStayL.dx, y: C3.y + hStayL.dy };

  const contact = { x: hLeaveOrigin.x + H_UX * GRAB_GAP, y: hLeaveOrigin.y + H_UY * GRAB_GAP };
  const baseFar = {
    x: hLeaveOrigin.x + H_UX * BASE_FAR_OFFSET,
    y: hLeaveOrigin.y + H_UY * BASE_FAR_OFFSET,
  };
  const away = { x: lerp(contact.x, baseFar.x, 0.45), y: lerp(contact.y, baseFar.y, 0.45) };

  const approachProg = smoothstep(clamp((t - 0.1) / 0.3, 0, 1)); // 0.10 → 0.40
  const grabProg = smoothstep(clamp((t - 0.4) / 0.06, 0, 1)); // 0.40 → 0.46
  const retreatProg = smoothstep(clamp((t - 0.46) / 0.12, 0, 1)); // 0.46 → 0.58

  const stage1 = {
    x: lerp(baseFar.x, contact.x, approachProg),
    y: lerp(baseFar.y, contact.y, approachProg),
  };
  // Igual que en E1/E2: la cola de la flecha 1 usa stage1, no la posición final
  // de la base, así no se estira cuando la base ya se está retirando.
  const Bx = lerp(stage1.x, away.x, retreatProg);
  const By = lerp(stage1.y, away.y, retreatProg);

  const baseVis = smoothstep(clamp((t - 0.02) / 0.1, 0, 1));
  const baseChargeOpacity = baseVis * (1 - smoothstep(clamp((t - 0.42) / 0.06, 0, 1)));

  // Una vez atrapado, el H viaja con la base: se mantiene a GRAB_GAP sobre la
  // misma recta tomando la posición ACTUAL de la base como referencia. Si se
  // quedara clavado en su sitio, al retirarse la base dejaría un enlace larguísimo.
  const hBonded = { x: Bx - H_UX * GRAB_GAP, y: By - H_UY * GRAB_GAP };
  const hCur = {
    x: lerp(hLeaveOrigin.x, hBonded.x, grabProg),
    y: lerp(hLeaveOrigin.y, hBonded.y, grabProg),
  };
  const sigmaCHOpacity = 1 - grabProg;

  // El enolato aparece en t≈0.46, cuando la base ya se llevó el H.
  // La carga se dibuja en la forma C⁻ —par libre en el carbono α— porque es la
  // que justifica la flecha que expulsa al bromo. La forma O⁻ NO se superpone (se
  // describe en el texto del paso 3): dibujar las dos a la vez daría dos cargas
  // negativas en la misma molécula.
  const enolateFadeIn = smoothstep(clamp((t - 0.46) / 0.1, 0, 1));

  // ---- fase 2: el enolato expulsa al Br⁻ ----
  // C4 se estira hacia afuera al formarse el π, como el C=C del alqueno en E1 y
  // E2, para que la segunda línea del doble enlace no quede bajo los círculos.
  const piForm = smoothstep(clamp((t - 0.76) / 0.2, 0, 1)); // 0.76 → 0.96
  const C4pos = { x: C4.x + 22 * piForm, y: C4.y };

  // El par libre del carbono α ES el π que va a formarse, así que tiene que
  // desvanecerse exactamente al mismo ritmo que aparece la segunda línea del
  // doble enlace (1 - piForm). Si se apagara antes, habría un tramo con el π a
  // medio dibujar y los dos electrones que lo forman ya desaparecidos.
  const enolateCharge = enolateFadeIn * (1 - piForm);

  const brProg = smoothstep(clamp((t - 0.74) / 0.22, 0, 1)); // 0.74 → 0.96
  const Brx = lerp(BR_NEAR, BR_FAR, brProg);
  const Bry = C4.y;
  const brBondOpacity = Math.max(0, 1 - brProg * 2.2);
  const brChargeOpacity = smoothstep(clamp((brProg - 0.5) / 0.4, 0, 1));

  // ---- flechas ----
  // 1) desprotonación: par libre de la base → H ácido. La base está más allá del
  //    H en la recta C3→H, así que la cola sale de su par superior izquierdo y la
  //    flecha entra al H por arriba. El arco se calcula como perpendicular real al
  //    tramo para que no se aplane cuando la base todavía está lejos.
  const a1tail = { x: Bx - 14, y: By - 16 };
  const a1head = { x: hLeaveOrigin.x - 4, y: hLeaveOrigin.y - 12 };
  const a1dx = a1head.x - a1tail.x;
  const a1dy = a1head.y - a1tail.y;
  const a1len = Math.hypot(a1dx, a1dy) || 1;
  const a1bow = clamp(a1len * 0.7, 18, 34);
  const a1p1 = {
    x: (a1tail.x + a1head.x) / 2 + (-a1dy / a1len) * a1bow,
    y: (a1tail.y + a1head.y) / 2 + (a1dx / a1len) * a1bow,
  };
  const deprotWindow: [number, number] = [0.14, 0.4];
  const deprotProg = clamp((t - deprotWindow[0]) / (deprotWindow[1] - deprotWindow[0]), 0, 1);
  const showDeprotArrow = t >= deprotWindow[0] && t < 0.58;

  // 1b) Los DOS electrones del enlace Cα–H se quedan en el carbono α: por eso
  //     queda con carga negativa. Esta flecha es la que muestra de dónde sale el
  //     par libre del enolato; sin ella la desprotonación parece que el H se
  //     evaporó y que el par apareció de la nada.
  //     La cola va SOBRE el enlace (no sobre el átomo de H): los electrones que
  //     viajan son los del enlace σ. La perpendicular se deriva de H_UX/H_UY, que
  //     ya son la dirección de ese enlace, así que el desplazamiento de 14 px se
  //     mantiene pegado al enlace aunque el H se mueva.
  const chTail = {
    x: (C3.x + hLeaveOrigin.x) / 2 - H_UY * 14,
    y: (C3.y + hLeaveOrigin.y) / 2 + H_UX * 14,
  };
  const chHead = { x: C3.x, y: C3.y - 30 }; // justo debajo del par libre
  const chDx = chHead.x - chTail.x;
  const chDy = chHead.y - chTail.y;
  const chLen = Math.hypot(chDx, chDy) || 1;
  // El arco tiene que pasar por la derecha del carbono α. Con un arco chico
  // rozaba el círculo del átomo (2 px de clearance, se veía la flecha pegada al
  // C); 38 px lo deja a 8 px del borde y todavía a 17 px de la otra flecha.
  const chBow = clamp(chLen * 0.64, 30, 40);
  const chP1 = {
    x: (chTail.x + chHead.x) / 2 + (-chDy / chLen) * chBow,
    y: (chTail.y + chHead.y) / 2 + (chDx / chLen) * chBow,
  };

  // 2) el par del carbono α entra al enlace Cα–Cβ para formar el π. Arranca
  //    exactamente en el par libre (que está arriba del C3) y termina en el enlace.
  const piTail = { x: C3.x, y: C3.y - 38 };
  const piHead = { x: (C3.x + C4pos.x) / 2 + 6, y: (C3.y + C4pos.y) / 2 - 8 };
  const piP1 = { x: (piTail.x + piHead.x) / 2 + 4, y: (piTail.y + piHead.y) / 2 - 34 };
  // 3) el enlace Cα–Br sale con el bromo
  const elimWindow: [number, number] = [0.74, 0.9];
  const elimProg = clamp((t - elimWindow[0]) / (elimWindow[1] - elimWindow[0]), 0, 1);
  const showElimArrow = t >= elimWindow[0] && t < 0.96;

  // La tercera flecha tiene que salir del ENLACE Cα–Br, no del átomo de carbono:
  // los dos electrones que se lleva el bromo son los del enlace σ, no un par
  // suelto del C. El origen va sobre la línea del enlace, unos píxeles pasado el
  // carbono (su círculo llega hasta C4pos.x+21) y 14 px por encima para que se
  // lea como enlace y no como átomo. Se ancla en un punto fijo —el enlace es
  // horizontal y el Br sólo se va hacia la derecha— para que la cola no "resbale"
  // por el enlace mientras el bromo se aleja.
  const cbrTail = { x: C4pos.x + 40, y: C4pos.y - 14 };
  const cbrHead = { x: Brx - 22, y: Bry - 20 };
  const cbrBow = clamp(Math.hypot(cbrHead.x - cbrTail.x, cbrHead.y - cbrTail.y) * 0.3, 14, 42);

  // perpendicular del enlace C3–C4 (horizontal) para la segunda línea del π
  const piPerpY = 7;

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
      {/* enlaces del esqueleto */}
      <line x1={C1.x} y1={C1.y} x2={C2.x} y2={C2.y} stroke="var(--bond)" strokeWidth={3} />
      <line x1={C2.x} y1={C2.y} x2={C3.x} y2={C3.y} stroke="var(--bond)" strokeWidth={3} />
      <line x1={C3.x} y1={C3.y} x2={C4pos.x} y2={C4pos.y} stroke="var(--bond)" strokeWidth={3} />
      {/* segunda línea del C=C, sólo aparece cuando se forma el π */}
      <line
        x1={C3.x}
        y1={C3.y + piPerpY}
        x2={C4pos.x}
        y2={C4pos.y + piPerpY}
        stroke="var(--bond)"
        strokeWidth={3}
        opacity={piForm}
      />
      {/* carbonilo de la cetona: las dos líneas coexisten SIEMPRE en opacidad
          completa. Si se cruzaran con opacidades complementarias nunca se vería
          el doble enlace, y la cetona se leería como un alcohol. */}
      <line x1={C2.x} y1={C2.y - 20} x2={O2.x} y2={O2.y + 20} stroke="var(--bond)" strokeWidth={3} />
      <line x1={C2.x + 7} y1={C2.y - 20} x2={O2.x + 7} y2={O2.y + 20} stroke="var(--bond)" strokeWidth={3} />
      {/* enlace Cα–Br: se desvanece cuando el bromo se va */}
      <line x1={C4pos.x} y1={C4pos.y} x2={Brx} y2={Bry} stroke="var(--bond)" strokeWidth={3} opacity={brBondOpacity} />
      {/* el H ácido: primero unido al carbono α, después a la base */}
      <line x1={C3.x} y1={C3.y} x2={hCur.x} y2={hCur.y} stroke="var(--bond)" strokeWidth={2.5} opacity={sigmaCHOpacity} />
      <line x1={Bx} y1={By} x2={hCur.x} y2={hCur.y} stroke="var(--bond)" strokeWidth={2.5} opacity={grabProg} />
      {/* el H que se queda en el carbono α, siempre unido */}
      <line x1={C3.x} y1={C3.y} x2={hStay.x} y2={hStay.y} stroke="var(--bond)" strokeWidth={2.5} />

      {/* pares libres */}
      {/* Oxígeno de carbonilo neutro: 2 pares (6 e⁻ − 2 del doble enlace = 4).
          El enlace baja hacia el C, así que los pares van arriba y a los lados. */}
      <LonePair cx={O2.x} cy={O2.y} dx={-26} dy={-15} color="var(--e-in)" opacity={1} />
      <LonePair cx={O2.x} cy={O2.y} dx={26} dy={-15} color="var(--e-in)" opacity={1} />
      {/* Enolato: par libre + carga negativa explícita en el carbono α. El par
          solo no alcanza —un par suelto sobre un carbono de tres enlaces se
          puede leer como un carbeno neutro—, y en un E1cb la carga del
          intermediario es justamente lo que hay que ver. Va arriba a la
          izquierda, junto al par y lejos del enlace C2–C3 (que está en y=230)
          y del H que se va; no hay hueco para una carga sobre ese enlace. */}
      <LonePair cx={C3.x} cy={C3.y} dx={0} dy={-34} color="var(--e-in)" opacity={enolateCharge} />
      <text
        x={C3.x - 26}
        y={C3.y - 26}
        fontFamily="JetBrains Mono"
        fontWeight={600}
        fontSize={16}
        fill="var(--e-in)"
        opacity={enolateCharge}
      >
        –
      </text>
      {/* bromo: 3 pares mientras está unido, 4 cuando sale como Br⁻ */}
      <LonePair cx={Brx} cy={Bry} dx={0} dy={-32} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={0} dy={32} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={34} dy={0} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={-34} dy={0} color="var(--e-out)" opacity={brChargeOpacity} />
      {/* base: el que ataca (arriba a la izquierda, mirando al H) + los dos fijos.
          Ojo: LonePair toma dx/dy como desplazamiento desde el átomo (hace cx+dx),
          no como dirección normalizada. */}
      <LonePair cx={Bx} cy={By} dx={-14} dy={-16} color="var(--e-in)" opacity={baseVis * (1 - grabProg)} />
      <LonePair cx={Bx} cy={By} dx={0} dy={27} color="var(--e-in)" opacity={baseVis} />
      <LonePair cx={Bx} cy={By} dx={29} dy={0} color="var(--e-in)" opacity={baseVis} />

      {/* flechas */}
      {showDeprotArrow && (
        <>
          <CurvedArrow static={figure} p0={a1tail} p1={a1p1} p2={a1head} progress={deprotProg} color="var(--e-in)" />
          {/* enlace Cα–H → carbono α: los dos electrones se quedan ahí y nace el enolato */}
          <CurvedArrow static={figure} p0={chTail} p1={chP1} p2={chHead} progress={deprotProg} color="var(--e-in)" />
        </>
      )}
      {showElimArrow && (
        <>
          {/* par del carbono α → enlace Cα–Cβ (se forma el π) */}
          <CurvedArrow static={figure} p0={piTail} p1={piP1} p2={piHead} progress={elimProg} color="var(--e-in)" />
          {/* enlace Cα–Br → Br (los dos electrones del enlace se van con el bromo) */}
          <CurvedArrow static={figure}
            p0={cbrTail}
            p1={{
              x: (cbrTail.x + cbrHead.x) / 2,
              y: Math.min(cbrTail.y, cbrHead.y) - cbrBow,
            }}
            p2={cbrHead}
            progress={elimProg}
            color="var(--e-out)"
          />
        </>
      )}

      {/* átomos */}
      {/* metilo y CH2 terminal: como en SN1/E1/E2, los grupos cuyos H no participan
          se dibujan como etiqueta en vez de H por separado. El C4 lleva sus dos H
          dibujados dentro porque es el =CH2 del producto final. */}
      <circle cx={C1.x} cy={C1.y} r={21} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
      <text x={C1.x} y={C1.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={11}>
        CH₃
      </text>

      <circle cx={C4pos.x} cy={C4pos.y} r={21} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
      <text x={C4pos.x} y={C4pos.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={11}>
        CH₂
      </text>

      <circle cx={C2.x} cy={C2.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
      <text x={C2.x} y={C2.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
        C
      </text>

      {/* carbono α explícito, porque pierde un H y gana un par libre */}
      <circle cx={C3.x} cy={C3.y} r={14} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
      <text x={C3.x} y={C3.y} dy={4} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={11}>
        C
      </text>

      <circle cx={O2.x} cy={O2.y} r={19} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
      <text x={O2.x} y={O2.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={14}>
        O
      </text>

      <circle cx={hCur.x} cy={hCur.y} r={10} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
      <text x={hCur.x} y={hCur.y} dy={3.5} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9}>
        H
      </text>
      <circle cx={hStay.x} cy={hStay.y} r={10} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
      <text x={hStay.x} y={hStay.y} dy={3.5} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9}>
        H
      </text>

      {/* El Br⁻ se va pero NO desaparece: es un producto, como en SN1, SN2, E1 y
          E2. Sólo se atenúa un poco al alejarse. */}
      <circle cx={Brx} cy={Bry} r={22} fill="var(--bromine)" stroke="var(--bromine-stroke)" strokeWidth={2} opacity={1 - brProg * 0.12} />
      <text x={Brx} y={Bry} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13} opacity={1 - brProg * 0.12}>
        Br
      </text>
      <text x={Brx + 30} y={Bry - 20} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-out)" opacity={brChargeOpacity}>
        –
      </text>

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