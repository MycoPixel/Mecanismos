import { profileCurve } from '../../engine/math';
import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

// Dos barreras y un valle: el ataque conjugado es el paso decisivo y la
// protonación posterior es rápida. El enolato intermedio queda abajo: la carga
// descansando sobre el oxígeno es una posición cómoda. Productos claramente
// exotérmicos: se formó C–C y C–H y no se rompió ningún σ.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  [0.3, 0.9],
  [0.5, 0.28],
  [0.7, 0.5],
  [1.0, -0.4],
];

const curve = profileCurve(PROFILE);

export const michael: ReactionModule = {
  key: 'michael',
  tabLabel: { en: 'Michael · 1,4', es: 'Michael · 1,4' },
  title: {
    en: 'Michael addition: enolate + enone (conjugate 1,4)',
    es: 'Adición de Michael: enolato + enona (conjugada 1,4)',
  },
  equation: {
    en: 'CH<sub>3</sub>–CO–CH<sub>2</sub><sup>−</sup> + CH<sub>2</sub>=CH–CO–CH<sub>3</sub> &nbsp;→&nbsp; <b>enolate 1,4</b> &nbsp;→&nbsp; CH<sub>3</sub>–CO–(CH<sub>2</sub>)<sub>3</sub>–CO–CH<sub>3</sub>',
    es: 'CH<sub>3</sub>–CO–CH<sub>2</sub><sup>−</sup> + CH<sub>2</sub>=CH–CO–CH<sub>3</sub> &nbsp;→&nbsp; <b>enolato 1,4</b> &nbsp;→&nbsp; CH<sub>3</sub>–CO–(CH<sub>2</sub>)<sub>3</sub>–CO–CH<sub>3</sub>',
  },
  summary: {
    en: 'The enolate skips the carbonyl and lands on the β carbon: the π system shuffles the charge all the way to the oxygen. Then a proton comes in at the α carbon. 1,4, not 1,2.',
    es: 'El enolato se salta el carbonilo y cae en el Cβ: el sistema π corre la carga hasta el oxígeno. Después entra un protón en el Cα. Es 1,4, no 1,2.',
  },
  steps: [
    {
      t: 0.0,
      figureT: 0.04,
      label: { en: 'Nucleophile and acceptor', es: 'Nucleófilo y aceptor' },
      desc: {
        en: 'On the left, an acetone enolate (drawn in its C form: the pair sits on the α carbon). On the right, an α,β-unsaturated ketone — an enone. An enone is special: the C=C and the C=O share a π system, so the β carbon carries a partial positive charge even though it is not a carbonyl carbon. The LUMO of the enone has its biggest lobe right there, at the β carbon, and that is where a soft nucleophile aims.',
        es: 'A la izquierda, el enolato de acetona (dibujado en su forma C: el par está sobre el carbono α). A la derecha, una cetona α,β-insaturada — una enona. Una enona es especial: el C=C y el C=O comparten el sistema π, así que el Cβ queda con carga parcial positiva sin ser un carbono de carbonilo. El LUMO de la enona tiene su lóbulo más grande justo ahí, en el Cβ, y hacia ahí apunta un nucleófilo blando.',
      },
    },
    {
      t: 0.12,
      figureT: 0.5,
      label: { en: 'Conjugate attack on the β carbon', es: 'Ataque conjugado al Cβ' },
      desc: {
        en: 'Three arrows, one concerted step — and the first one is the whole point: the enolate pair attacks the β carbon, NOT the carbonyl. The π of the C=C shifts one position over (C4=C5 becomes C5=C6), and the carbonyl π drops onto the oxygen. Follow the negative charge: it started on the donor, ran through the π system, and now rests on the oxygen. That is why it is called 1,4 addition: counting from the carbonyl oxygen (1) along the system, the nucleophile bonded at position 4.',
        es: 'Tres flechas, un paso concertado — y la primera es todo el punto: el par del enolato ataca el Cβ, NO el carbonilo. El π del C=C se corre una posición (C4=C5 pasa a C5=C6) y el π del carbonilo cae sobre el oxígeno. Seguí la carga negativa: salió del donante, recorrió el sistema π y ahora descansa sobre el oxígeno. Por eso se llama adición 1,4: contando desde el oxígeno del carbonilo (1), el nucleófilo se enlaza en la posición 4.',
      },
    },
    {
      t: 0.52,
      figureT: 0.9,
      label: { en: 'Protonation at the α carbon', es: 'Protonación en el Cα' },
      desc: {
        en: 'The 1,4 product is itself an enolate, and it has two ways to die: protonate the oxygen (ending up with an enol) or protonate the α carbon (ending up with a ketone). The ketone is far more stable, so the thermodynamic path wins: water donates a proton that the π electrons pick up right at the α carbon, while the O⁻ pair re-forms the C=O. The water leaves as OH⁻ — once again, the base is regenerated.',
        es: 'El producto 1,4 es en sí mismo un enolato, y tiene dos salidas: protonar el oxígeno (quedaría un enol) o protonar el carbono α (queda la cetona). La cetona es mucho más estable, así que gana el camino termodinámico: el agua dona un protón que los electrones π levantan justo en el Cα, mientras el par del O⁻ rearma el C=O. El agua se va como OH⁻ — otra vez, la base se regenera.',
      },
    },
    {
      t: 1.0,
      figureT: 1.0,
      label: { en: 'Product: 1,5-dicarbonyl', es: 'Producto: 1,5-dicarbonilo' },
      desc: {
        en: '2,6-Heptanedione — a 1,5-dicarbonyl. Two carbonyls separated by three methylenes: exactly the pattern that intramolecular aldol reactions love, which makes the Michael addition the standard opening move for building rings (the Robinson annulation is a Michael followed by an aldol in the same flask). Compare with the aldol you saw: same enolate chemistry, but here the electrophile was a whole π system instead of a bare carbonyl carbon.',
        es: '2,6-Heptanodiona — un 1,5-dicarbonilo. Dos carbonilos separados por tres metilenos: exactamente el patrón que adoran las aldólicas intramoleculares, y por eso la Michael es el movimiento de apertura clásico para armar anillos (la anulaciones de Robinson es una Michael seguida de una aldólica en el mismo frasco). Compará con la aldólica que viste: la misma química de enolatos, pero acá el electrófilo fue un sistema π entero en vez de un carbono de carbonilo desnudo.',
      },
    },
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.3, label: { en: '‡₁', es: '‡₁' } },
      { x: 0.5, label: { en: 'enolate', es: 'enolato' }, below: true },
      { x: 0.7, label: { en: '‡₂', es: '‡₂' } },
    ],
  },
  // Mesetas lentas sobre las dos ventanas de flechas.
  speed: (t) => ((t > 0.12 && t < 0.46) || (t > 0.56 && t < 0.86) ? 0.35 : 1),
  badge: (t) => ({
    text: {
      en: '1,4 (conjugate): the nucleophile bonds to the β carbon — one whole bond away from the C=O',
      es: '1,4 (conjugada): el nucleófilo se enlaza al Cβ — a un enlace entero del C=O',
    },
    visible: t > 0.16 && t < 0.62,
  }),
  // No hay grupo saliente en ninguna de las dos fases.
  universalLegend: false,
  extraLegend: [
    {
      en: 'Enolate pair: the soft Michael donor — it aims at the β carbon',
      es: 'Par del enolato: el donante blando de Michael — apunta al Cβ',
    },
    {
      en: 'Enone π system: shuffles the charge from the β carbon to the oxygen',
      es: 'Sistema π de la enona: corre la carga del Cβ hasta el oxígeno',
    },
    {
      en: 'The proton lands at the α carbon (where the enolate kept its carbanion form)',
      es: 'El protón cae en el Cα (donde el enolato conservaba su forma carbanión)',
    },
  ],
  scheme: [
    { left: 1, rightT: 0.6 },
    { left: 2, right: 3 },
  ],
  MoleculeView,
};
