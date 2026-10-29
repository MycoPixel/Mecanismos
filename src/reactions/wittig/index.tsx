import { profileCurve } from '../../engine/math';
import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

// Dos barreras y un valle por paso intermedio (betaína, oxafosfetano). La
// primera barrera es la adición del carbanión; la última es baja en apariencia
// pero el pozo final es profundo: la fragmentación entrega el C=C y sobre todo
// el P=O, uno de los enlaces más fuertes de la química orgánica. Por eso la
// reacción completa es fuertemente exergónica y empuja "cuesta abajo" aunque
// la formación del oxafosfetano sea apenas favorable.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  [0.22, 0.7], // ‡1: ataque del carbanión al carbonilo
  [0.36, 0.3], // betaína O⁻/P⁺
  [0.52, 0.5], // ‡2: cierre del anillo
  [0.6, 0.12], // oxafosfetano
  [0.78, 0.55], // ‡3: fragmentación concertada
  [1.0, -0.85], // alqueno + Ph3P=O: el P=O paga todas las cuentas
];

const curve = profileCurve(PROFILE);

export const wittig: ReactionModule = {
  key: 'wittig',
  tabLabel: { en: 'Wittig reaction', es: 'Reacción de Wittig' },
  title: {
    en: 'Wittig reaction: phosphorus ylide + carbonyl → alkene',
    es: 'Reacción de Wittig: ylido de fósforo + carbonilo → alqueno',
  },
  equation: {
    en: 'CH<sub>3</sub>–CHO + Ph<sub>3</sub>P=CH<sub>2</sub> &nbsp;→&nbsp; <b>betaine</b> &nbsp;→&nbsp; <b>oxaphosphetane</b> &nbsp;→&nbsp; CH<sub>3</sub>–CH=CH<sub>2</sub> + Ph<sub>3</sub>P=O',
    es: 'CH<sub>3</sub>–CHO + Ph<sub>3</sub>P=CH<sub>2</sub> &nbsp;→&nbsp; <b>betaína</b> &nbsp;→&nbsp; <b>oxafosfetano</b> &nbsp;→&nbsp; CH<sub>3</sub>–CH=CH<sub>2</sub> + Ph<sub>3</sub>P=O',
  },
  summary: {
    en: 'A phosphorus ylide trades its carbanion for a C=C: addition, four-membered ring, and a fragmentation paid for by the P=O bond. The classic way to build alkenes with full position control.',
    es: 'Un ylido de fósforo cambia su carbanión por un C=C: adición, anillo de cuatro miembros y una fragmentación que paga el enlace P=O. La vía clásica para armar alquenos con control total de posición.',
  },
  steps: [
    {
      t: 0.0,
      figureT: 0.02,
      label: { en: 'Reactants', es: 'Reactivos' },
      desc: {
        en: 'Acetaldehyde and a phosphorus ylide, Ph₃P=CH₂ — drawn in its charged form, P⁺–CH₂⁻, because that is the form that reacts. The ylide is a molecule with two opposite charges on adjacent atoms, stabilized by the phosphorus; its carbanion carbon is a carbon nucleophile of respectable strength. Watch both drawings mean the same thing: the neutral P=C form and the zwitterionic P⁺–C⁻ form are resonance structures, and the negative carbon is the business end in both.',
        es: 'Acetaldehído y un ylido de fósforo, Ph₃P=CH₂ — dibujado en su forma cargada, P⁺–CH₂⁻, porque esa es la forma que reacciona. El ylido es una molécula con dos cargas opuestas en átomos vecinos, estabilizadas por el fósforo; su carbono aniónico es un nucleófilo de carbono respetable. Las dos representaciones dicen lo mismo: la forma neutra P=C y la zwitteriónica P⁺–C⁻ son estructuras de resonancia, y en ambas el extremo que trabaja es el carbono negativo.',
      },
    },
    {
      t: 0.1,
      figureT: 0.34,
      label: { en: 'The carbanion attacks the carbonyl', es: 'El carbanión ataca al carbonilo' },
      desc: {
        en: 'Two arrows, one step: the ylide carbon pairs its lone pair with the carbonyl carbon while the π pair retires onto the oxygen. The product is a betaine — a zwitterion with O⁻ and P⁺ at opposite ends of a three-carbon chain. Same first move as Grignard or the imine attack: carbonyl additions all start with a carbanion-scale nucleophile plugging into the C=O carbon.',
        es: 'Dos flechas, un paso: el carbono del ylido acopla su par libre con el carbono del carbonilo mientras el par π se retira sobre el oxígeno. El producto es una betaína — un zwitterion con O⁻ y P⁺ en extremos opuestos de una cadena de tres carbonos. Primer movimiento idéntico al de Grignard o al ataque de la imina: todas las adiciones a carbonilo arrancan con un nucleófilo nivel carbanión enchufándose al carbono del C=O.',
      },
    },
    {
      t: 0.42,
      figureT: 0.62,
      label: { en: 'Cyclization: the oxaphosphetane', es: 'Ciclación: el oxafosfetano' },
      desc: {
        en: 'Opposite charges attract, and here they are tethered to the same molecule: the alkoxide O⁻ folds around and bonds to the P⁺, closing a strained four-membered ring — the oxaphosphetane. (Historical note: while Wittig originally proposed this stepwise betaine pathway, modern low-temperature NMR studies by Vedejs show that under salt-free conditions the oxaphosphetane often forms directly via a [2+2] cycloaddition).',
        es: 'Las cargas opuestas se atraen, y acá están atadas a la misma molécula: el alcóxido O⁻ se pliega y se enlaza al P⁺, cerrando un anillo tensionado de cuatro miembros — el oxafosfetano. (Nota histórica: aunque Wittig propuso inicialmente esta ruta por etapas vía betaína, los estudios modernos de RMN a baja temperatura de Vedejs demostraron que en ausencia de sales de litio el oxafosfetano se forma directamente mediante cicloadición [2+2]).',
      },
    },
    {
      t: 0.64,
      figureT: 0.84,
      label: { en: 'Fragmentation: alkene + Ph₃P=O', es: 'Fragmentación: alqueno + Ph₃P=O' },
      desc: {
        en: 'The ring falls apart in one concerted motion: the C–O pair builds the P=O π bond while the P–C pair builds the C=C π bond. Two bonds break, two form, no ions, nothing free — a pure electronic exchange. And the ledger explains why it runs downhill: the P=O bond is one of the strongest in organic chemistry, and everything that happened before was, in a sense, scaffolding to build it.',
        es: 'El anillo se desarma en un solo movimiento concertado: el par del C–O arma el π del P=O mientras el par del P–C arma el π del C=C. Se rompen dos enlaces, se forman dos, sin iones ni nada libre — un intercambio electrónico puro. Y la contabilidad explica por qué todo corre cuesta abajo: el enlace P=O es de los más fuertes de la química orgánica, y todo lo anterior fue, en cierto modo, el andamio para construirlo.',
      },
    },
    {
      t: 1.0,
      figureT: 1.0,
      label: { en: 'Product', es: 'Producto' },
      desc: {
        en: 'Propene plus triphenylphosphine oxide. The carbonyl oxygen left with the phosphorus and the ylide carbon took its place as the alkene carbon — the geometry of the double bond is set by which ylide you brought, which is why the Wittig builds alkenes with total positional control where elimination methods would give mixtures. The price: a stoichiometric pile of Ph₃P=O waste, which is the classic complaint (and the reason green-chemistry variants exist).',
        es: 'Propeno más óxido de trifenilfosfina. El oxígeno del carbonilo se fue con el fósforo y el carbono del ylido ocupó su lugar como carbono del alqueno — la geometría del doble enlace la decide qué ylido llevaste, y por eso la Wittig arma alquenos con control total de posición donde los métodos de eliminación darían mezclas. El precio: una pila estequiométrica de desecho Ph₃P=O, la queja clásica (y la razón de que existan variantes de química verde).',
      },
    },
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.22, label: { en: '‡₁', es: '‡₁' } },
      { x: 0.36, label: { en: 'betaine', es: 'betaína' }, below: true },
      { x: 0.52, label: { en: '‡₂', es: '‡₂' } },
      { x: 0.6, label: { en: 'oxaphosphetane', es: 'oxafosfetano' }, below: true },
      { x: 0.78, label: { en: '‡₃', es: '‡₃' } },
    ],
  },
  // Mesetas lentas sobre las tres ventanas de flechas.
  speed: (t) => ((t > 0.1 && t < 0.34) || (t > 0.4 && t < 0.62) || (t > 0.64 && t < 0.9) ? 0.3 : 1),
  badge: (t) => ({
    text: {
      en: 'Driving force: the P=O bond (~540 kJ/mol). The fragmentation is effectively irreversible — the reaction pulls itself forward.',
      es: 'Fuerza motriz: el enlace P=O (~540 kJ/mol). La fragmentación es prácticamente irreversible — la reacción se tira hacia adelante sola.',
    },
    visible: t > 0.6 && t < 1,
  }),
  // Adición (no hay grupo saliente) y con premio final: el P=O.
  universalLegend: false,
  extraLegend: [
    {
      en: 'Lone pair of the ylide carbanion (the nucleophile)',
      es: 'Par libre del carbanión del ylido (el nucleófilo)',
    },
    {
      en: 'Pair of the alkoxide O⁻ that closes the ring in step two',
      es: 'Par del alcóxido O⁻ que cierra el anillo en el paso dos',
    },
    {
      en: 'Formation of the P=O bond (the driving force)',
      es: 'Formación del enlace P=O (la fuerza motriz)',
    },
  ],
  scheme: [
    // sin pasos-estado: la betaína (0.35) y el oxafosfetano (0.61) viven
    // ENTRE ventanas de flechas, así que rightT va explícito
    { left: 1, rightT: 0.35 },
    { left: 2, rightT: 0.61 },
    { left: 3, right: 4 },
  ],
  MoleculeView,
};
