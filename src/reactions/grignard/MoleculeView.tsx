import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// Acetona + CH3MgBr → alcóxido de magnesio → (H2O) → tert-butanol.
//
//   C(CH3)2 = O            C(CH3)3 – O⁻            C(CH3)3 – OH
//         ↑ el CH3 del Grignard entra por el flanco     ↑ el agua dona el H
//
// Tres cosas que conviene tener presentes al tocar este archivo:
//
// 1) El enlace C–Mg está muy polarizado (C δ−, Mg δ+), así que el reactivo se
//    dibuja en la forma iónica: el carbono con par libre y carga "−", y MgBr⁺
//    como contraión. Esa carga se consume al formarse el enlace C–C y la
//    carga negativa reaparece en el oxígeno del alcóxido. El "−" viaja del
//    carbono al oxígeno; el "+" del Mg se queda todo el tiempo y termina
//    emparejando al hidróxido del trabajo final. La suma de cargas da 0 en
//    todos los frames.
//
// 2) El doble enlace del carbonilo son DOS líneas que coexisten en opacidad
//    completa mientras existe. Sólo desaparece la segunda línea (el π), que es
//    la que aporta el tercer par libre al oxígeno. Cruzar las dos líneas con
//    opacidades complementarias haría que el carbonilo se leyera como un
//    alcohol durante toda la animación.
//
// 3) <LonePair> toma dx/dy como vector de desplazamiento desde el átomo (hace
//    cx + dx), NO como una dirección normalizada.
const C = { x: 450, y: 240 }; // carbono del carbonilo
const O = { x: 450, y: 130 }; // oxígeno: carbonilo al inicio, alcóxido después
const A = { x: 350, y: 310 }; // CH3 abajo a la izquierda
const B = { x: 550, y: 310 }; // CH3 abajo a la derecha

// El CH3 del Grignard entra por el flanco superior izquierdo, perpendicular al
// C=O. Entra por ahí y no "por arriba" porque arriba está el oxígeno.
const ME_FINAL = { x: 355, y: 170 };
// Arranca 155 px más atrás, sobre la prolongation del eje C→Me, para que el
// acercamiento se lea como una trayectoria y no como un salto.
const ME_START = { x: ME_FINAL.x - 125, y: ME_FINAL.y - 92 };
const MG_OFF = { x: -80, y: 48 }; // el Mg cuelga abajo a la izquierda del CH3
const BR_OFF = { x: -70, y: 42 }; // y el Br más abajo a la izquierda

// El agua entra desde la derecha, por el único lado del oxígeno que está libre
// (abajo está el enlace C–O). En su posición "pre" el H todavía no está unido al
// alcóxido: a 111 px, contra los ~46 px de un enlace O–H.
//
// SON DOS HIDRÓGENOS, no tres, y eso es lo que cierra la contabilidad de cargas:
// un agua con tres H sería hidronio (H3O⁺, con carga), y entonces el MgBr⁺
// quedaría sin contraión al final, con la reacción cerrando en +1. Con H2O el
// saldo da cero en todos los frames:
//
//   alcóxido O⁻ (−1) + MgBr⁺ (+1) + H2O (0) → alcohol (0) + HO⁻ (−1) + Mg⁺ (+1)
//
// Al donarse un H, el agua deja de ser agua y pasa a ser hidróxido: por eso el
// tercer par libre aparece en el mismo instante en que se rompe el O–H, y la
// carga "−" aparece junto con él.
const W_HT_PRE = { x: 560, y: 145 }; // el H que se transfiere
const W_O_PRE = { x: 640, y: 157 }; // oxígeno del agua
const W_HA_PRE = { x: 676, y: 86 }; // el H que se queda
const W_SHIFT = { x: -64, y: -10 }; // desplazamiento hasta la posición final
const W_APPROACH = 150; // desde dónde entra el agua
// Pares libres del agua: dos los tiene desde que entra (H2O neutra), y el
// tercero es el par que deja el enlace O–H al romperse.
const W_O_LP = [
  { x: 38, y: 2 },
  { x: 4, y: 44 },
  { x: -30, y: 34 },
];

// Pares libres del oxígeno. Los dos primeros son los del carbonilo neutro y
// sobreviven a la adición; el tercero es el par π que la adición le deja al
// oxígeno, y es el que ataca al H del agua.
const O_LP = [
  { x: -30, y: -34 },
  { x: 30, y: -34 },
  { x: 38, y: -8 },
];
// El par libre del carbono del Grignard, arriba a la derecha: mira hacia el
// carbonilo y está en su lado opuesto al Mg, que es de donde "le sacan" los
// electrones.
const ME_LP = { x: 26, y: -20 };

const C_ME_LEN = Math.hypot(ME_FINAL.x - C.x, ME_FINAL.y - C.y);
const C_ME_UX = (ME_FINAL.x - C.x) / C_ME_LEN;
const C_ME_UY = (ME_FINAL.y - C.y) / C_ME_LEN;

// Doble línea del C=O: es vertical, así que la perpendicular es horizontal.
const PI_OFFSET = 7;

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  // ---- el reactivo de Grignard llega al flanco del carbonilo ----
  const travel = smoothstep(clamp((t - 0.02) / 0.18, 0, 1)); // 0.02 → 0.20
  const Mx = lerp(ME_START.x, ME_FINAL.x, travel);
  const My = lerp(ME_START.y, ME_FINAL.y, travel);
  // El Mg y el Br viajan con el CH3: son un solo reactivo hasta que el enlace
  // C–Mg se homoliza, y recién entonces quedan como contraión MgBr⁺.
  const Mgx = Mx + MG_OFF.x;
  const Mgy = My + MG_OFF.y;
  const Brx = Mgx + BR_OFF.x;
  const Bry = Mgy + BR_OFF.y;

  // ---- fase 1: adición nucleofílica ----
  const bondForm = smoothstep(clamp((t - 0.2) / 0.18, 0, 1)); // 0.20 → 0.38
  const piBreak = bondForm; // el π se va al oxígeno como tercer par libre
  // El par libre y la carga del carbanión se consumen al formarse el C–C.
  const carbanion = 1 - bondForm;
  // El enlace C–Mg se rompe antes de que el carbono ataque: de ahí salen el
  // CH3⁻ que ataca y el MgBr⁺ que queda de contraión.
  const cmBond = 1 - smoothstep(clamp((t - 0.06) / 0.12, 0, 1)); // 0.06 → 0.18

  const addWin: [number, number] = [0.16, 0.4];
  const addProg = clamp((t - addWin[0]) / (addWin[1] - addWin[0]), 0, 1);
  const showAdd = t >= addWin[0] - 0.02 && t < 0.5;

  // ---- fase 2: protón-magnetismo (trabajo ácido) ----
  const proton = smoothstep(clamp((t - 0.66) / 0.22, 0, 1)); // 0.66 → 0.88
  const ohForm = smoothstep(clamp((t - 0.7) / 0.18, 0, 1)); // 0.70 → 0.88
  const waterVis = smoothstep(clamp((t - 0.46) / 0.08, 0, 1));

  const workWin: [number, number] = [0.66, 0.84];
  const workProg = clamp((t - workWin[0]) / (workWin[1] - workWin[0]), 0, 1);
  const showWork = t >= workWin[0] - 0.02 && t < 0.92;

  // El agua entra desde la derecha y, ya en la ventana de flechas, avanza los
  // últimos 64 px hasta dejar el H a distancia de enlace del alcóxido.
  const wIn = smoothstep(clamp((t - 0.46) / 0.2, 0, 1)); // 0.46 → 0.66
  const wX = W_O_PRE.x + W_APPROACH * (1 - wIn) + W_SHIFT.x * proton;
  const wY = W_O_PRE.y + W_SHIFT.y * proton;
  const Hx = W_HT_PRE.x + W_APPROACH * (1 - wIn) + W_SHIFT.x * proton;
  const Hy = W_HT_PRE.y + W_SHIFT.y * proton;
  const HAx = W_HA_PRE.x + W_APPROACH * (1 - wIn) + W_SHIFT.x * proton;
  const HAy = W_HA_PRE.y + W_SHIFT.y * proton;

  // ---- cargas: suman cero en todos los frames ----
  const alkoxideCharge = bondForm * (1 - ohForm); // "−" en el O, hasta que se protona
  const hydroxideCharge = ohForm; // "−" en el O del agua, ya regenerado

  // ---- geometría de las flechas ----
  // Flecha 1: par libre del carbono del Grignard → carbono del carbonilo. La
  // cola sigue al carbono mientras se acerca; la cabeza es un punto fijo en el
  // flanco del carbonilo, para que no "resbale" sobre el enlace nuevo.
  const a1tail = { x: Mx + ME_LP.x, y: My + ME_LP.y };
  const a1head = { x: C.x + C_ME_UX * 26, y: C.y + C_ME_UY * 26 };
  const a1dx = a1head.x - a1tail.x;
  const a1dy = a1head.y - a1tail.y;
  const a1len = Math.hypot(a1dx, a1dy) || 1;
  // El arco se arquea hacia arriba-izquierda, el lado libre de la molécula: al
  // otro lado están el enlace C=O y el CH3 de abajo.
  const a1bow = clamp(a1len * 0.25, 20, 46);
  const a1p1 = {
    x: a1tail.x + a1dx / 2 - (a1dy / a1len) * a1bow,
    y: a1tail.y + a1dy / 2 + (a1dx / a1len) * a1bow,
  };

  // Flecha 2: los electrones π del C=O pasan al oxígeno. La cola va SOBRE la
  // línea del π (son electrones de enlace, no un par suelto del carbono), unos
  // píxeles por encima del centro del enlace; la cabeza entra por la derecha
  // del oxígeno, que es el lado libre de la molécula.
  const a2tail = { x: C.x + PI_OFFSET, y: (C.y + O.y) / 2 + 14 };
  const a2head = { x: O.x + 30, y: O.y - 12 };
  const a2p1 = {
    x: (a2tail.x + a2head.x) / 2 + 32,
    y: (a2tail.y + a2head.y) / 2,
  };

  // Flecha 3: el tercer par libre del alcóxido → el H del agua. La cola sale
  // del par (a la derecha del oxígeno, que es de donde llega el agua) y la
  // cabeza queda junto al H en su posición PRE: el H sigue avanzando después,
  // así que termina justo en el extremo de la flecha.
  const a3tail = { x: O.x + O_LP[2].x, y: O.y + O_LP[2].y };
  const hdx = W_HT_PRE.x - O.x;
  const hdy = W_HT_PRE.y - O.y;
  const hlen = Math.hypot(hdx, hdy) || 1;
  const a3head = {
    x: W_HT_PRE.x - (hdx / hlen) * 13,
    y: W_HT_PRE.y - (hdy / hlen) * 13,
  };
  const a3bow = 22;
  const a3p1 = {
    x: (a3tail.x + a3head.x) / 2 + a3bow * 0.18,
    y: (a3tail.y + a3head.y) / 2 - a3bow,
  };

  // Flecha 4: el enlace O–H del agua se rompe y sus dos electrones vuelven al
  // oxígeno del agua. Cola sobre el enlace, cabeza pasado el oxígeno del agua.
  // Ambas se anclan en la geometría PRE (la de cuando empieza la ventana), así
  // que la flecha no se encoge a medida que el agua se acerca.
  const ux = (W_O_PRE.x - W_HT_PRE.x) / 81;
  const uy = (W_O_PRE.y - W_HT_PRE.y) / 81;
  const bondMid = { x: (W_HT_PRE.x + W_O_PRE.x) / 2, y: (W_HT_PRE.y + W_O_PRE.y) / 2 };
  const a4tail = { x: bondMid.x + -uy * 15, y: bondMid.y + ux * 15 };
  const a4head = { x: W_O_PRE.x + ux * 26, y: W_O_PRE.y + uy * 26 };

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
      {/* enlaces del esqueleto */}
      <line x1={C.x} y1={C.y} x2={O.x} y2={O.y} stroke="var(--bond)" strokeWidth={3} />
      <line x1={C.x} y1={C.y} x2={A.x} y2={A.y} stroke="var(--bond)" strokeWidth={3} />
      <line x1={C.x} y1={C.y} x2={B.x} y2={B.y} stroke="var(--bond)" strokeWidth={3} />
      {/* segunda línea del C=O: coexiste con la primera en opacidad COMPLETA
          mientras el carbonilo existe. Sólo la segunda se desvanece, y lo hace
          al mismo ritmo que aparece el tercer par libre del oxígeno: son los
          mismos dos electrones. */}
      <line
        x1={C.x + PI_OFFSET}
        y1={C.y}
        x2={O.x + PI_OFFSET}
        y2={O.y}
        stroke="var(--bond)"
        strokeWidth={3}
        opacity={1 - piBreak}
      />
      {/* enlace nuevo C–Me: extremo fijo en la posición final, para que no sea
          una línea estirándose a lo largo de todo el canvas durante el
          acercamiento. */}
      <line
        x1={C.x}
        y1={C.y}
        x2={ME_FINAL.x}
        y2={ME_FINAL.y}
        stroke="var(--bond)"
        strokeWidth={3}
        opacity={bondForm}
      />
      {/* enlaces del reactivo de Grignard */}
      <line x1={Mx} y1={My} x2={Mgx} y2={Mgy} stroke="var(--bond)" strokeWidth={3} opacity={cmBond} />
      <line x1={Mgx} y1={Mgy} x2={Brx} y2={Bry} stroke="var(--bond)" strokeWidth={3} />
      {/* enlaces del agua: el del H que se va se apaga mientras aparece el O–H
          del alcohol, así que el H siempre está unido a algo. */}
      <line x1={O.x} y1={O.y} x2={Hx} y2={Hy} stroke="var(--bond)" strokeWidth={2.5} opacity={ohForm} />
      <line x1={Hx} y1={Hy} x2={wX} y2={wY} stroke="var(--bond)" strokeWidth={2.5} opacity={waterVis * (1 - ohForm)} />
      <line x1={wX} y1={wY} x2={HAx} y2={HAy} stroke="var(--bond)" strokeWidth={2.5} opacity={waterVis} />

      {/* pares libres */}
      {/* Oxígeno: 2 pares en el carbonilo neutro (6 − 2 del doble enlace = 4),
          3 en el alcóxido (el tercero es el par π que acaba de recibir), y de
          nuevo 2 en el alcohol neutro — uno se gastó en el enlace O–H, así que
          el par que atacaba se apaga exactamente al mismo ritmo que aparece
          ese enlace. */}
      <LonePair cx={O.x} cy={O.y} dx={O_LP[0].x} dy={O_LP[0].y} color="var(--e-in)" opacity={1} />
      <LonePair cx={O.x} cy={O.y} dx={O_LP[1].x} dy={O_LP[1].y} color="var(--e-in)" opacity={1} />
      <LonePair cx={O.x} cy={O.y} dx={O_LP[2].x} dy={O_LP[2].y} color="var(--e-in)" opacity={piBreak * (1 - ohForm)} />
      {/* Carbono del Grignard: 1 par libre, el del carbanión. */}
      <LonePair cx={Mx} cy={My} dx={ME_LP.x} dy={ME_LP.y} color="var(--e-in)" opacity={carbanion} />
      {/* Agua: 2 pares los tiene desde que entra (H2O neutra, 2 enlaces + 2
          pares = 8 e⁻). El tercero es el que deja el enlace O–H al romperse:
          aparece al mismo ritmo que se apaga ese enlace y que aparece la carga
          "–", así que en todo momento lo que se ve es agua (2 pares, neutra)
          o hidróxido (3 pares, carga –). Nunca hay un estado intermedio con
          3 pares y sin carga. */}
      <LonePair cx={wX} cy={wY} dx={W_O_LP[0].x} dy={W_O_LP[0].y} color="var(--e-in)" opacity={waterVis} />
      <LonePair cx={wX} cy={wY} dx={W_O_LP[1].x} dy={W_O_LP[1].y} color="var(--e-in)" opacity={waterVis} />
      <LonePair cx={wX} cy={wY} dx={W_O_LP[2].x} dy={W_O_LP[2].y} color="var(--e-in)" opacity={waterVis * ohForm} />
      {/* Br unido al Mg: 3 pares (6 − 2 del enlace = 4), como todo Br enlazado.
          Nunca pasa a Br⁻: el MgBr⁺ se mantiene entero como contraión. */}
      <LonePair cx={Brx} cy={Bry} dx={0} dy={-32} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={0} dy={32} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={Bry} dx={-34} dy={0} color="var(--e-out)" opacity={1} />

      {/* flechas */}
      {showAdd && (
        <>
          {/* par libre del carbanión → carbono del carbonilo */}
          <CurvedArrow static={figure} p0={a1tail} p1={a1p1} p2={a1head} progress={addProg} color="var(--e-in)" />
          {/* los electrones π del C=O pasan al oxígeno */}
          <CurvedArrow static={figure} p0={a2tail} p1={a2p1} p2={a2head} progress={addProg} color="var(--e-in)" />
        </>
      )}
      {showWork && (
        <>
          {/* par del alcóxido → H del agua */}
          <CurvedArrow static={figure} p0={a3tail} p1={a3p1} p2={a3head} progress={workProg} color="var(--e-in)" />
          {/* enlace O–H del agua → su oxígeno (se regenera el hidróxido) */}
          <CurvedArrow static={figure} p0={a4tail} p1={{ x: (a4tail.x + a4head.x) / 2 + 18, y: (a4tail.y + a4head.y) / 2 }} p2={a4head} progress={workProg} color="var(--e-in)" />
        </>
      )}

      {/* átomos */}
      <circle cx={C.x} cy={C.y} r={20} fill="var(--carbon)" stroke="var(--carbon-stroke)" strokeWidth={2} />
      <text x={C.x} y={C.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={15}>
        C
      </text>

      {/* metilos del esqueleto: etiqueta en vez de H por separado, como en
          SN1/E1/E2/E1cb. Ninguno de sus H participa. */}
      <circle cx={A.x} cy={A.y} r={21} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
      <text x={A.x} y={A.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={11}>
        CH₃
      </text>
      <circle cx={B.x} cy={B.y} r={21} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
      <text x={B.x} y={B.y} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={11}>
        CH₃
      </text>

      <circle cx={O.x} cy={O.y} r={19} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
      <text x={O.x} y={O.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={14}>
        O
      </text>
      {/* carga del alcóxido. Va a la izquierda del O, que es el único hueco
          libre: a la derecha entra el H del agua y abajo está el enlace C–O. */}
      <text
        x={O.x - 36}
        y={O.y + 30}
        fontFamily="JetBrains Mono"
        fontWeight={600}
        fontSize={16}
        fill="var(--e-in)"
        opacity={alkoxideCharge}
      >
        –
      </text>

      {/* el CH3 del Grignard */}
      <circle cx={Mx} cy={My} r={21} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
      <text x={Mx} y={My} dy={4} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={11}>
        CH₃
      </text>
      {/* su carga negativa. Arriba a la derecha del carbono, junto al par
          libre; abajo a la izquierda está el enlace con el Mg. */}
      <text
        x={Mx + 24}
        y={My + 34}
        fontFamily="JetBrains Mono"
        fontWeight={600}
        fontSize={16}
        fill="var(--e-in)"
        opacity={carbanion}
      >
        –
      </text>

      <circle cx={Mgx} cy={Mgy} r={17} fill="var(--magnesium)" stroke="var(--magnesium-stroke)" strokeWidth={2} />
      <text x={Mgx} y={Mgy} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={12}>
        Mg
      </text>
      {/* El Mg es la contraión durante toda la reacción: lleva "+" desde el
          principio y hasta el final, cuando se empareja con el hidróxido.
          Va arriba a la izquierda porque los dos enlaces que tiene salen en
          diagonal: hacia el CH3 arriba a la derecha y hacia el Br abajo a la
          izquierda. A la izquierda del Mg, que es donde estaba antes, la
          carga caía a 10 px del enlace Mg–Br. */}
      <text
        x={Mgx - 26}
        y={Mgy - 22}
        fontFamily="JetBrains Mono"
        fontWeight={600}
        fontSize={16}
        fill="var(--e-in)"
        opacity={1}
      >
        +
      </text>

      <circle cx={Brx} cy={Bry} r={22} fill="var(--bromine)" stroke="var(--bromine-stroke)" strokeWidth={2} />
      <text x={Brx} y={Bry} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
        Br
      </text>

      {/* agua y el H que se transfiere */}
      <g opacity={waterVis}>
        <circle cx={wX} cy={wY} r={19} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
        <text x={wX} y={wY} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={14}>
          O
        </text>
        {/* La carga "–" del hidróxido aparece acá, no en el alcóxido: el H se lo
            llevó el oxígeno del alcóxido y lo que queda es HO⁻, que después se
            empareja con el Mg⁺. Las dos cargas se cancelan exactamente
            (alkoxideCharge + hydroxideCharge = 1 en todo el tramo). */}
        <text
          x={wX - 36}
          y={wY + 36}
          fontFamily="JetBrains Mono"
          fontWeight={600}
          fontSize={16}
          fill="var(--e-in)"
          opacity={hydroxideCharge}
        >
          –
        </text>
        <circle cx={HAx} cy={HAy} r={10} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
        <text x={HAx} y={HAy} dy={3.5} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9}>
          H
        </text>
      </g>
      <circle cx={Hx} cy={Hy} r={10} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} opacity={waterVis} />
      <text x={Hx} y={Hy} dy={3.5} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9} opacity={waterVis}>
        H
      </text>
      </g>
    </svg>
  );
}