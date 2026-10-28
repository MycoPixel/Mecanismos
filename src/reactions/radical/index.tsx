import { profileCurve } from '../../engine/math';
import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

// Perfil de cadena: la iniciación cuesta caro (romper Cl–Cl en homólisis) y
// sólo ocurre porque la luz la paga. Las dos propagaciones son barreras más
// bajas: la abstracción de H por Cl· es apenas endotérmica (barrera modesta)
// y la reacción con Cl₂ es claramente exotérmica (barrera baja). El CH₃· y
// los radicales de cloro quedan por ENCIMA de los reactivos: especies ricas
// en energía que existen sólo porque se regeneran entre sí.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  [0.2, 1.05],
  [0.36, 0.6],
  [0.56, 0.8],
  [0.68, 0.42],
  [0.84, 0.6],
  [1.0, -0.35],
];

const curve = profileCurve(PROFILE);

export const radical: ReactionModule = {
  key: 'radical',
  tabLabel: { en: 'Radical · Cl₂/hν', es: 'Radical · Cl₂/hν' },
  title: {
    en: 'Radical chlorination of methane (chain mechanism)',
    es: 'Cloración radicalaria del metano (mecanismo en cadena)',
  },
  equation: {
    en: 'CH<sub>4</sub> + Cl<sub>2</sub> &nbsp;--hν--&gt;&nbsp; <b>Cl· / ·CH<sub>3</sub></b> &nbsp;→&nbsp; CH<sub>3</sub>Cl + HCl',
    es: 'CH<sub>4</sub> + Cl<sub>2</sub> &nbsp;--hν--&gt;&nbsp; <b>Cl· / ·CH<sub>3</sub></b> &nbsp;→&nbsp; CH<sub>3</sub>Cl + HCl',
  },
  summary: {
    en: 'Light splits Cl₂ into radicals, each radical steals an atom and spawns the next one. Notice the arrows: they carry ONE electron, not a pair. Three phases — initiation, two propagations — and no charged species anywhere.',
    es: 'La luz parte el Cl₂ en radicales, cada radical roba un átomo y engendra el siguiente. Mirá las flechas: llevan UN electrón, no un par. Tres fases — iniciación, dos propagaciones — y ninguna especie cargada en todo el camino.',
  },
  steps: [
    {
      t: 0.0,
      figureT: 0.05,
      label: { en: 'Methane + chlorine + light', es: 'Metano + cloro + luz' },
      desc: {
        en: 'Methane and chlorine do nothing at all in the dark — mix them and wait forever. Ultraviolet light (or heat) is the trigger, and that single fact tells you the mechanism is radical: hν can break a σ bond into two equal pieces, but it cannot make carbon an electrophile. Everything that follows is electrons moving one at a time, drawn with fishhook (half-headed) arrows.',
        es: 'Metano y cloro no hacen nada en la oscuridad — mezclalos y esperá para siempre. La luz ultravioleta (o el calor) es el disparador, y ese solo dato ya dice que el mecanismo es radicalario: la luz puede romper un enlace σ en dos partes iguales, pero no puede convertir al carbono en electrófilo. Todo lo que sigue son electrones moviéndose de a uno, dibujados con flechas de media cabeza (peces).',
      },
    },
    {
      t: 0.1,
      figureT: 0.32,
      label: { en: 'Initiation: homolysis of Cl–Cl', es: 'Iniciación: homólisis del Cl–Cl' },
      desc: {
        en: 'The photon delivers enough energy to split Cl₂ symmetrically: two fishhook arrows leave from the middle of the bond, one toward each chlorine. Each chlorine keeps one electron of the pair — that unpaired electron is drawn as a single dot and makes the atom a radical. Notice the difference with every mechanism you have seen so far: no atom is charged here. A radical is neutral but desperate.',
        es: 'El fotón entrega energía suficiente para partir el Cl₂ simétricamente: dos peces salen del medio del enlace, uno hacia cada cloro. Cada cloro se queda con un electrón del par — ese electrón desapareado se dibuja como un punto solitario y convierte al átomo en radical. Mirá la diferencia con todos los mecanismos que viste hasta ahora: acá no hay ningún átomo cargado. Un radical es neutro pero desesperado.',
      },
    },
    {
      t: 0.38,
      figureT: 0.66,
      label: { en: 'Propagation 1: H abstraction', es: 'Propagación 1: abstracción de H' },
      desc: {
        en: 'Cl· flies at methane: one fishhook carries the chlorine\'s unpaired electron toward the hydrogen, and a second fishhook takes one electron of the C–H bond — the carbon keeps the other. Two half-arrows, one new H–Cl bond, and a methyl radical left behind. This step also explains selectivity: abstracting a C–H bond is the hard part, so the weakest C–H (most substituted, most stable radical) reacts first.',
        es: 'El Cl· vuela contra el metano: un pez lleva el electrón desapareado del cloro hacia el hidrógeno, y un segundo pez toma UN electrón del enlace C–H — el otro se queda en el carbono. Dos medios-arrows, un enlace H–Cl nuevo y un radical metilo que queda atrás. Este paso también explica la selectividad: abstraer el C–H es lo difícil, así que el C–H más débil (más sustituido, radical más estable) reacciona primero.',
      },
    },
    {
      t: 0.68,
      figureT: 0.94,
      label: { en: 'Propagation 2: the chain continues', es: 'Propagación 2: la cadena sigue' },
      desc: {
        en: 'A fresh Cl₂ arrives (the chain feeds on new molecules): the methyl radical\'s lone electron pairs with one electron of a Cl–Cl bond, the C–Cl bond forms, and the OTHER chlorine walks off with a fishhook of its own. Look at what each propagation did: consumed one radical, produced the next one. That is the chain — two steps that regroup into an infinite loop, each molecule of Cl₂ kicking off thousands of turnovers.',
        es: 'Llega un Cl₂ fresco (la cadena se alimenta de moléculas nuevas): el electrón solitario del radical metilo se aparea con un electrón del enlace Cl–Cl, se forma el C–Cl y el OTRO cloro se va con su propio pez. Mirá lo que hizo cada propagación: consumió un radical y produjo el siguiente. Esa es la cadena — dos pasos que se rearman en un bucle infinito, cada molécula de Cl₂ enciende miles de turnos.',
      },
    },
    {
      t: 1.0,
      figureT: 1.0,
      label: { en: 'Product: chloromethane', es: 'Producto: clorometano' },
      desc: {
        en: 'CH₃Cl + HCl — and the chain does not end here: it only stops when two radicals meet each other (termination: Cl· + Cl·, or CH₃· + Cl·, or two methyl radicals coupling into ethane). That is why radical reactions give mixtures — every possible termination and every possible over-chlorination happens a little. Compare with everything ionic you have seen: there the story was pairs, charges and leaving groups; here it is singles, dots and regeneration.',
        es: 'CH₃Cl + HCl — y la cadena no termina acá: sólo se corta cuando dos radicales se encuentran (terminación: Cl· + Cl·, o CH₃· + Cl·, o dos radicales metilo que se acoplan dando etano). Por eso las reacciones radicalarias dan mezclas — pasa un poco de cada terminación posible y de cada sobre-cloración posible. Compará con todo lo iónico que viste: allá la historia eran pares, cargas y grupos salientes; acá son sueltos, puntos y regeneración.',
      },
    },
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.2, label: { en: '‡ initiation (hν)', es: '‡ iniciación (hν)' } },
      { x: 0.36, label: { en: '2 Cl·', es: '2 Cl·' }, below: true },
      { x: 0.56, label: { en: '‡ H abstraction', es: '‡ abstracción de H' } },
      { x: 0.68, label: { en: 'CH₃· + HCl', es: 'CH₃· + HCl' }, below: true },
      { x: 0.84, label: { en: '‡', es: '‡' } },
    ],
  },
  // Mesetas lentas sobre las tres ventanas de peces.
  speed: (t) => ((t > 0.08 && t < 0.32) || (t > 0.36 && t < 0.64) || (t > 0.66 && t < 0.94) ? 0.35 : 1),
  badge: (t) => ({
    text: {
      en: 'Chain: each propagation consumes one radical and creates the next — thousands of turnovers per photon',
      es: 'Cadena: cada propagación consume un radical y crea el siguiente — miles de turnos por fotón',
    },
    visible: t > 0.4,
  }),
  // Radicalario: no hay nucleófilo, ni grupo saliente, ni cargas.
  universalLegend: false,
  extraLegend: [
    {
      en: 'Fishhook arrow (half head): ONE electron moves this way — not a pair',
      es: 'Flecha pez (media cabeza): se mueve UN electrón por acá — no un par',
    },
    {
      en: 'Single dot: the unpaired electron that makes a species a radical',
      es: 'Punto solitario: el electrón desapareado que convierte una especie en radical',
    },
    {
      en: 'Homolysis: the bond pair splits evenly between the two atoms',
      es: 'Homólisis: el par del enlace se reparte en partes iguales entre los dos átomos',
    },
  ],
  scheme: [
    { left: 1, rightT: 0.5, note: { en: 'hν', es: 'hν' } },
    { left: 2, rightT: 0.66 },
    { left: 3, right: 4 },
  ],
  MoleculeView,
};
