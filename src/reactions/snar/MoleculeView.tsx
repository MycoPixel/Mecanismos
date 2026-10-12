import { CurvedArrow } from '../../engine/CurvedArrow';
import { LonePair } from '../../engine/LonePair';
import { clamp, lerp, smoothstep } from '../../engine/math';
import type { MoleculeViewProps } from '../../engine/types';

// Anillo de benceno con vértice a la derecha (E) y a la izquierda (W).
// E es el carbono ipso: lleva el Br y recibe al nucleófilo. W es el para:
// lleva el NO2, que estabiliza el intermediario y es la razón de que esta
// reacción ocurra en un haluro arílico.
const RING_C = { x: 430, y: 230 };
const R = 95;
const SQ3_2 = 0.8660254;

type Vertex = 'E' | 'NE' | 'NW' | 'W' | 'SW' | 'SE';

const V: Record<Vertex, { x: number; y: number }> = {
  E: { x: RING_C.x + R, y: RING_C.y },
  NE: { x: RING_C.x + R / 2, y: RING_C.y - R * SQ3_2 },
  NW: { x: RING_C.x - R / 2, y: RING_C.y - R * SQ3_2 },
  W: { x: RING_C.x - R, y: RING_C.y },
  SW: { x: RING_C.x - R / 2, y: RING_C.y + R * SQ3_2 },
  SE: { x: RING_C.x + R / 2, y: RING_C.y + R * SQ3_2 },
};

// Aristas del anillo, en orden alrededor.
const EDGES: [Vertex, Vertex][] = [
  ['E', 'NE'], ['NE', 'NW'], ['NW', 'W'], ['W', 'SW'], ['SW', 'SE'], ['SE', 'E'],
];

// Kekulé inicial: tres dobles alternadas. La E–SE es la que se rompe al
// adicionar y se vuelve a formar al eliminar — que desaparezca y reaparezca
// ES la aromaticidad perdiéndose y recuperándose.
// Clave de arista canónica: EDGES recorre el anillo y define ['SE','E'], pero
// el conjunto tenía 'E-SE', así esa arista nunca contaba como doble y el anillo
// arrancaba con 2 dobles en vez de 3. Ordenamos los dos extremos.
const edgeKey = (a: Vertex, b: Vertex) => ([a, b] as Vertex[]).sort().join('-');

const AROMATIC_DOUBLE = new Set(['E-SE', 'NE-NW', 'SW-W']);
const BROKEN_DOUBLE = 'E-SE';

// Hidrógenos de los carbonos que no tienen sustituyente (E lleva el Br, W el NO2).
const H_AT: Vertex[] = ['NE', 'NW', 'SW', 'SE'];

const BR_NEAR = { x: V.E.x + R, y: V.E.y };
const BR_FAR = { x: 860, y: V.E.y };

// Grupo nitro en el carbono para.
const N_POS = { x: V.W.x - 78, y: V.W.y };
const NO_A = { x: N_POS.x - 40, y: N_POS.y - 46 }; // O con enlace doble
const NO_B = { x: N_POS.x - 40, y: N_POS.y + 46 }; // O con enlace simple y carga

// El nucleófilo entra por la CARA del anillo, no por la cara posterior del
// enlace C–Br: en un carbono sp² no hay hueco para el ataque trasero, y por eso
// un haluro arílico no hace SN2. Se acerca desde arriba a la derecha para no
// pisar al Br, que sale hacia la derecha.
const NUC_FAR = { x: 742, y: 78 };
const NUC_CONTACT = { x: V.E.x + 68, y: V.E.y - 68 };
// El H se coloca del lado opuesto al que entra el O, para que no tape ni la
// flecha de adición ni el par libre que la origina.
const NUC_H_OFFSET = { x: -34, y: -22 };

// Dónde queda el O cuando ya está unido al carbono ipso: sobre la MISMA
// recta por la que llegó, pero a un enlace de distancia (r_C + r_O ≈ 40), no
// encima del carbono. Si el O se posa en P.E se lee como si fuera parte del
// anillo, y además taparía el carbono.
// 62 y no 40: el enlace C–O tiene que verse con aire entre los dos círculos
// (20 + 19 = 39 de radios), así que el O se va un poco más lejos del carbono.
const PHENOL_OFFSET = { x: 0.707, y: -0.707 };
const PHENOL_DIST = 62;

// Ventana de la eliminación. Tiene que empezar DENTRO del paso 5 ("Elimination")
// y no antes: con las flechas en 0.64–0.86 casi todas se dibujaban durante el
// paso 4, que es una explicación conceptual sin animación, así que el usuario
// veía las flechas de eliminación con el subtítulo "¿por qué importa el nitro?"
// El mismo tramo (smoothstep sobre la misma ventana) gobierna la vuelta del π
// aromático y la desaparición del par del carbono aniónico, para que los tres
// los tres terminando a la vez y nunca haya dos cargas negativas juntas.
const ELIM_WINDOW: [number, number] = [0.82, 0.95];

export function MoleculeView({ t, figure, viewBox }: MoleculeViewProps) {
  // ---- fase 1: adición ----
  const approachProg = smoothstep(clamp((t - 0.06) / 0.4, 0, 1)); // 0.06 → 0.46
  const addProg = smoothstep(clamp((t - 0.44) / 0.14, 0, 1)); // 0.44 → 0.58: se forma el enlace
  // Progreso de la eliminación, con el MISMO tramo que las flechas de más abajo.
  const elimProg = clamp((t - ELIM_WINDOW[0]) / (ELIM_WINDOW[1] - ELIM_WINDOW[0]), 0, 1);
  const elimForm = smoothstep(elimProg);
  // El carbono ipso se separa del anillo (se va de sp² a sp³) mientras dura el
  // intermediario, y vuelve al plano al recuperar la aromaticidad.
  const sp3 = addProg * (1 - elimForm);

  const P: Record<Vertex, { x: number; y: number }> = {
    ...V,
    E: { x: V.E.x + sp3 * 10, y: V.E.y },
  };

  // En la arista E–SE desaparece SÓLO la segunda línea del enlace doble (el π),
  // nunca el enlace σ. Antes el grupo entero se apagaba y el carbono ipso
  // parecía perder un enlace.
  const doubleLoss = smoothstep(clamp((t - 0.46) / 0.12, 0, 1));
  const doubleBack = elimForm;
  const piOnlyOpacity = clamp(1 - doubleLoss + doubleBack, 0, 1);

  // El anión se deslocaliza por el anillo (orto y para) y de ahí al NO2. Se
  // dibuja en el orto SE, el más cercano al carbono ipso para que la flecha de
  // eliminación sea local.
  const carbanionOpacity = doubleLoss * (1 - doubleBack);

  // ---- fase 2: eliminación ----
  const brProg = smoothstep(clamp((t - 0.85) / 0.15, 0, 1));
  const Brx = lerp(BR_NEAR.x, BR_FAR.x, brProg);
  const brChargeOpacity = smoothstep((brProg - 0.5) / 0.4);

  // ---- nucleófilo ----
  const nucX = lerp(NUC_FAR.x, NUC_CONTACT.x, approachProg);
  const nucY = lerp(NUC_FAR.y, NUC_CONTACT.y, approachProg);
  // Al terminar la adición el O se va a un punto a un enlace de distancia del
  // carbono, sobre la recta de aproximación.
  const phenolX = P.E.x + PHENOL_OFFSET.x * PHENOL_DIST;
  const phenolY = P.E.y + PHENOL_OFFSET.y * PHENOL_DIST;
  const Opos = { x: lerp(nucX, phenolX, addProg), y: lerp(nucY, phenolY, addProg) };
  const Hpos = {
    x: Opos.x + NUC_H_OFFSET.x * (0.6 + 0.4 * approachProg),
    y: Opos.y + NUC_H_OFFSET.y * (0.6 + 0.4 * approachProg),
  };
  // El – del hidróxido se consume al formar el enlace: el O queda neutro y la
  // carga pasa al anillo.
  const oChargeOpacity = 1 - addProg;
  // posiciones fijas de los signos de carga, para que no se muevan con el O
  const oChargePos = { x: Opos.x - 44, y: Opos.y + 6 };
  const oAttackLPOpacity = (1 - addProg) * smoothstep(clamp((t - 0.08) / 0.1, 0, 1));

  // ---- hidrógenos del anillo, con el del SE (..) más abierto en el
  // intermediario para que se lea el carbono aniónico
  const ringH = H_AT.map((k) => {
    const out = { x: P[k].x - RING_C.x, y: P[k].y - RING_C.y };
    const len = Math.hypot(out.x, out.y) || 1;
    const spread = k === 'SE' ? 1.16 : 1;
    return {
      x: P[k].x + (out.x / len) * 52 * spread,
      y: P[k].y + (out.y / len) * 52 * spread,
    };
  });

  // ---- flechas ----
  // 1) adición: par libre del O → carbono ipso
  const addWindow: [number, number] = [0.2, 0.46];
  const addArrowProg = clamp((t - addWindow[0]) / (addWindow[1] - addWindow[0]), 0, 1);
  const showAddArrow = t >= addWindow[0] && t < 0.62;
  const toE = { x: P.E.x - Opos.x, y: P.E.y - Opos.y };
  const toELen = Math.hypot(toE.x, toE.y) || 1;
  // dirección hacia afuera del anillo desde SE, usada por la flecha del π y
  // por el par libre del carbono aniónico
  const seOutBase = { x: P.SE.x - RING_C.x, y: P.SE.y - RING_C.y };
  const seOutBaseLen = Math.hypot(seOutBase.x, seOutBase.y) || 1;
  const addTail = { x: Opos.x + (toE.x / toELen) * 26, y: Opos.y + (toE.y / toELen) * 26 };
  const addHead = { x: P.E.x - (toE.x / toELen) * 26, y: P.E.y - (toE.y / toELen) * 26 };

  // 1b) adición, segunda flecha: el π del enlace E–SE cae sobre el carbono SE.
  // Cuando el O⁻ se une al carbono ipso, ese enlace no puede seguir siendo
  // doble: sus dos electrones tienen que ir al carbono vecino, y por eso SE
  // queda como anión. Es la mitad de la flecha que hace la carga negativa, y
  // es la inversa exacta de la flecha de eliminación de más abajo.
  const addPiMid = { x: (P.E.x + P.SE.x) / 2, y: (P.E.y + P.SE.y) / 2 };
  // Perpendicular a la arista E–SE, apuntando hacia AFUERA del anillo.
  // La dirección "hacia afuera" NO es la de seOutBase (que va del centro al
  // carbono SE): hay que tomar la perpendicular a esa y elegir la que
  // apunta en el mismo sentido que el radio en el punto medio del enlace.
  // Con el signo-equivocado el arco se abría hacia adentro del anillo.
  const addPiPerp = { x: seOutBase.y / seOutBaseLen, y: -seOutBase.x / seOutBaseLen };
  const addPiTail = { x: addPiMid.x + addPiPerp.x * 13, y: addPiMid.y + addPiPerp.y * 13 };
  const addPiHead = { x: P.SE.x + (seOutBase.x / seOutBaseLen) * 21, y: P.SE.y + (seOutBase.y / seOutBaseLen) * 21 };

  // 2) eliminación: el par del carbono aniónico rearma el enlace π E–SE
  const elimWindow: [number, number] = ELIM_WINDOW;
  const showElimArrow = t >= elimWindow[0] && t < 0.99;
  const seOut = seOutBase;
  const seOutLen = seOutBaseLen;
  const anionTail = {
    x: P.SE.x + (seOut.x / seOutLen) * 28,
    y: P.SE.y + (seOut.y / seOutLen) * 28,
  };
  const piMid = { x: (P.E.x + P.SE.x) / 2, y: (P.E.y + P.SE.y) / 2 };
  // perpendicular hacia AFUERA del anillo: la punta tiene que quedar en el
  // hueco entre el carbono aniónico y el enlace, no encima del anillo
  const piPerp = { x: seOut.y / seOutLen, y: -seOut.x / seOutLen };
  const piHead = { x: piMid.x + piPerp.x * 15, y: piMid.y + piPerp.y * 15 };

  // 3) eliminación: enlace C–Br → Br
  // La cola va SOBRE el enlace σ C–Br (su tercio izquierdo), no junto al
  // carbono: los electrones que se van son los del enlace, igual que en SN2.
  // El enlace corre de P.E.x+r_C hasta Br−r_Br, así que el tercio izquierdo
  // cae justo dentro de la línea y no sobre el carbono.
  // Va POR DEBAJO del enlace (y > P.E.y): el OH del producto queda arriba a
  // la derecha y, con la flecha por arriba, el O tapaba el arranque.
  const cbrSpanA = P.E.x + 20;
  const cbrSpanB = BR_NEAR.x - 22;
  const cbrTail = { x: cbrSpanA + (cbrSpanB - cbrSpanA) * 0.3, y: P.E.y + 16 };
  const cbrHead = { x: BR_NEAR.x - 26, y: BR_NEAR.y + 22 };

  return (
    <svg viewBox={viewBox ?? '0 0 1215 567'} xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(1.35)">
      {/* aristas del anillo */}
      {EDGES.map(([a, b]) => {
        const key = edgeKey(a, b);
        const isDouble = AROMATIC_DOUBLE.has(key);
        const breaks = key === BROKEN_DOUBLE;
        const dx = P[b].x - P[a].x;
        const dy = P[b].y - P[a].y;
        const shrink = 0.2;
        const inner = 0.16;
        return (
          <g key={key}>
            {/* el enlace σ nunca se apaga */}
            <line x1={P[a].x} y1={P[a].y} x2={P[b].x} y2={P[b].y} stroke="var(--bond)" strokeWidth={3} />
            {/* sólo la línea π interior se rompe; el σ de arriba no */}
            {isDouble && (
              <line
                x1={P[a].x + dx * shrink + (RING_C.x - P[a].x) * inner}
                y1={P[a].y + dy * shrink + (RING_C.y - P[a].y) * inner}
                x2={P[b].x - dx * shrink + (RING_C.x - P[b].x) * inner}
                y2={P[b].y - dy * shrink + (RING_C.y - P[b].y) * inner}
                stroke="var(--bond)"
                strokeWidth={3}
                opacity={breaks ? piOnlyOpacity : 1}
              />
            )}
          </g>
        );
      })}

      {/* enlace C–NO2 */}
      <line x1={P.W.x} y1={P.W.y} x2={N_POS.x} y2={N_POS.y} stroke="var(--bond)" strokeWidth={3} />
      {/* enlace C–Br: se afina mientras se va, igual que en SN2 */}
      <line
        x1={P.E.x}
        y1={P.E.y}
        x2={Brx}
        y2={BR_NEAR.y}
        stroke="var(--bond)"
        strokeWidth={3}
        opacity={1 - brProg}
        strokeDasharray={t > 0.85 ? '5,5' : '0'}
      />
      {/* enlace O–ipso: sólo existe desde la adición en adelante */}
      <line
        x1={P.E.x}
        y1={P.E.y}
        x2={Opos.x}
        y2={Opos.y}
        stroke="var(--bond)"
        strokeWidth={3}
        opacity={addProg}
      />
      {/* N=O (doble) y N–O⁻ (simple), la forma de resonancia habitual del nitro */}
      <line x1={N_POS.x} y1={N_POS.y} x2={NO_A.x} y2={NO_A.y} stroke="var(--bond)" strokeWidth={3} />
      <line
        x1={N_POS.x + (NO_A.x - N_POS.x) * 0.24}
        y1={N_POS.y + (NO_A.y - N_POS.y) * 0.24 - 5}
        x2={NO_A.x + (N_POS.x - NO_A.x) * 0.24}
        y2={NO_A.y + (N_POS.y - NO_A.y) * 0.24 - 5}
        stroke="var(--bond)"
        strokeWidth={3}
      />
      <line x1={N_POS.x} y1={N_POS.y} x2={NO_B.x} y2={NO_B.y} stroke="var(--bond)" strokeWidth={3} />
      {/* enlace O–H del nucleófilo */}
      <line x1={Opos.x} y1={Opos.y} x2={Hpos.x} y2={Hpos.y} stroke="var(--bond)" strokeWidth={2.5} />

      {/* pares libres */}
      <LonePair cx={Brx} cy={BR_NEAR.y} dx={0} dy={-32} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={BR_NEAR.y} dx={0} dy={32} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={BR_NEAR.y} dx={34} dy={0} color="var(--e-out)" opacity={1} />
      <LonePair cx={Brx} cy={BR_NEAR.y} dx={-34} dy={0} color="var(--e-out)" opacity={brChargeOpacity} />
      {/* nitro: el O con enlace simple lleva carga negativa y TRES pares libres;
          el O con enlace doble lleva DOS. Con dos, el negativo parecía tener
          la valencia mal. */}
      <LonePair cx={NO_B.x} cy={NO_B.y} dx={0} dy={30} color="var(--e-in)" opacity={1} />
      <LonePair cx={NO_B.x} cy={NO_B.y} dx={-30} dy={0} color="var(--e-in)" opacity={1} />
      <LonePair cx={NO_B.x} cy={NO_B.y} dx={30} dy={0} color="var(--e-in)" opacity={1} />
      <LonePair cx={NO_A.x} cy={NO_A.y} dx={0} dy={-30} color="var(--e-in)" opacity={1} />
      <LonePair cx={NO_A.x} cy={NO_A.y} dx={30} dy={0} color="var(--e-in)" opacity={1} />
      {/* nucleófilo: el que ataca + los otros dos */}
      <LonePair
        cx={Opos.x}
        cy={Opos.y}
        dx={(toE.x / toELen) * 26}
        dy={(toE.y / toELen) * 26}
        color="var(--e-in)"
        opacity={oAttackLPOpacity}
      />
      <LonePair cx={Opos.x} cy={Opos.y} dx={24} dy={-18} color="var(--e-in)" opacity={oChargeOpacity * 0.9} />
      <LonePair cx={Opos.x} cy={Opos.y} dx={6} dy={-32} color="var(--e-in)" opacity={oChargeOpacity * 0.9} />
      {/* par libre del carbono aniónico */}
      <LonePair
        cx={P.SE.x}
        cy={P.SE.y}
        dx={(seOut.x / seOutLen) * 28}
        dy={(seOut.y / seOutLen) * 28}
        color="var(--e-in)"
        opacity={carbanionOpacity}
      />

      {/* flechas */}
      {showAddArrow && (
        <>
          <CurvedArrow static={figure}
            p0={addTail}
            p1={{
              x: (addTail.x + addHead.x) / 2 + (toE.y / toELen) * 34,
              y: (addTail.y + addHead.y) / 2 - (toE.x / toELen) * 34,
            }}
            p2={addHead}
            progress={addArrowProg}
            color="var(--e-in)"
          />
          {/* el π del E–SE cae sobre SE: así nace la carga del anión.
              El control va bien afuera del anillo para que el arco se curva
              por fuera y no roce los carbonos. */}
          <CurvedArrow static={figure}
            p0={addPiTail}
            p1={{
              x: (addPiTail.x + addPiHead.x) / 2 + addPiPerp.x * 58,
              y: (addPiTail.y + addPiHead.y) / 2 + addPiPerp.y * 58,
            }}
            p2={addPiHead}
            progress={addArrowProg}
            color="var(--e-in)"
          />
        </>
      )}
      {showElimArrow && (
        <>
          <CurvedArrow static={figure}
            p0={anionTail}
            p1={{
              x: (anionTail.x + piHead.x) / 2 + piPerp.x * 34,
              y: (anionTail.y + piHead.y) / 2 + piPerp.y * 34,
            }}
            p2={piHead}
            progress={elimProg}
            color="var(--e-in)"
          />
          <CurvedArrow static={figure}
            p0={cbrTail}
            p1={{ x: (cbrTail.x + cbrHead.x) / 2, y: Math.max(cbrTail.y, cbrHead.y) + 40 }}
            p2={cbrHead}
            progress={elimProg}
            color="var(--e-out)"
          />
        </>
      )}

      {/* carbonos del anillo */}
      {(Object.keys(P) as Vertex[]).map((k) => (
        <g key={k}>
          <circle
            cx={P[k].x}
            cy={P[k].y}
            r={k === 'E' ? 20 : k === 'W' ? 20 : 16}
            fill="var(--carbon)"
            stroke="var(--carbon-stroke)"
            strokeWidth={2}
          />
          <text
            x={P[k].x}
            y={P[k].y}
            dy={5}
            textAnchor="middle"
            fill="#0A0D14"
            fontFamily="Inter"
            fontWeight={600}
            fontSize={14}
          >
            C
          </text>
        </g>
      ))}
      {/* carga del carbono aniónico */}
      <text
        x={P.SE.x + (seOut.x / seOutLen) * 34}
        y={P.SE.y + (seOut.y / seOutLen) * 34 + 6}
        fontFamily="JetBrains Mono"
        fontWeight={600}
        fontSize={17}
        fill="var(--e-in)"
        opacity={carbanionOpacity}
      >
        –
      </text>

      {/* enlaces C–H del anillo, y los hidrógenos.
          Los enlaces arrancan en el BORDE del círculo del carbono, no en su
          centro: si nacieran en el centro, la línea se dibujaría por debajo
          de la letra y parecería salir de la etiqueta. */}
      {H_AT.map((k, i) => (
        <g key={k}>
          <line
            x1={P[k].x + (ringH[i].x - P[k].x) * (16 / 95)}
            y1={P[k].y + (ringH[i].y - P[k].y) * (16 / 95)}
            x2={ringH[i].x}
            y2={ringH[i].y}
            stroke="var(--bond)"
            strokeWidth={2.5}
          />
          <circle cx={ringH[i].x} cy={ringH[i].y} r={10} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
          <text x={ringH[i].x} y={ringH[i].y} dy={3.5} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9}>
            H
          </text>
        </g>
      ))}

      {/* grupo nitro */}
      <circle cx={N_POS.x} cy={N_POS.y} r={19} fill="var(--nitrogen)" stroke="var(--nitrogen-stroke)" strokeWidth={2} />
      <text x={N_POS.x} y={N_POS.y} dy={5} textAnchor="middle" fill="#0A0D14" fontFamily="Inter" fontWeight={600} fontSize={14}>
        N
      </text>
      <text x={N_POS.x + 16} y={N_POS.y + 20} fontFamily="JetBrains Mono" fontWeight={600} fontSize={14} fill="var(--e-in)">
        +
      </text>
      <circle cx={NO_A.x} cy={NO_A.y} r={17} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
      <text x={NO_A.x} y={NO_A.y} dy={4.5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
        O
      </text>
      <circle cx={NO_B.x} cy={NO_B.y} r={17} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
      <text x={NO_B.x} y={NO_B.y} dy={4.5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
        O
      </text>
      <text x={NO_B.x - 40} y={NO_B.y + 6} fontFamily="JetBrains Mono" fontWeight={600} fontSize={16} fill="var(--e-in)">
        –
      </text>

      {/* bromo */}
      <circle cx={Brx} cy={BR_NEAR.y} r={22} fill="var(--bromine)" stroke="var(--bromine-stroke)" strokeWidth={2} />
      <text x={Brx} y={BR_NEAR.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={13}>
        Br
      </text>
      <text
        x={Brx + 30}
        y={BR_NEAR.y - 20}
        fontFamily="JetBrains Mono"
        fontWeight={600}
        fontSize={16}
        fill="var(--e-out)"
        opacity={brChargeOpacity}
      >
        –
      </text>

      {/* nucleófilo */}
      <circle cx={Opos.x} cy={Opos.y} r={19} fill="var(--oxygen)" stroke="var(--oxygen-stroke)" strokeWidth={2} />
      <text x={Opos.x} y={Opos.y} dy={5} textAnchor="middle" fill="#fff" fontFamily="Inter" fontWeight={600} fontSize={14} opacity={1 - addProg * 0.15}>
        O
      </text>
      <text
        x={oChargePos.x}
        y={oChargePos.y}
        fontFamily="JetBrains Mono"
        fontWeight={600}
        fontSize={16}
        fill="var(--e-in)"
        opacity={oChargeOpacity}
      >
        –
      </text>
      <circle cx={Hpos.x} cy={Hpos.y} r={10} fill="var(--hydrogen)" stroke="var(--hydrogen-stroke)" strokeWidth={1.5} />
      <text x={Hpos.x} y={Hpos.y} dy={3.5} textAnchor="middle" fill="#1A1A16" fontFamily="Inter" fontWeight={600} fontSize={9}>
        H
      </text>
      </g>
    </svg>
  );
}