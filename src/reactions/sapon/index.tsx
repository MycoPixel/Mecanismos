import { profileCurve } from '../../engine/math';
import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

// Tres barreras, dos valles, y un descenso final fuerte: el carboxilato es
// mucho más estable que el éster de partida (la carga repartida entre dos
// oxígenos por resonancia es la estructura más cómoda de la química del
// carbono). Ese descenso es el que vuelve irreversible a una reacción cuyo
// primer paso es exactamente el reversible de la esterificación de Fischer.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  [0.26, 0.9],
  [0.44, 0.45],
  [0.58, 0.7],
  [0.72, 0.2],
  [0.84, 0.45],
  [1.0, -0.55],
];

const curve = profileCurve(PROFILE);

export const sapon: ReactionModule = {
  key: 'sapon',
  tabLabel: { en: 'Saponification', es: 'Saponificación' },
  title: {
    en: 'Ester hydrolysis with NaOH (saponification)',
    es: 'Hidrólisis de éster con NaOH (saponificación)',
  },
  equation: {
    en: 'CH<sub>3</sub>–CO–OEt + OH<sup>−</sup> &nbsp;→&nbsp; <b>tetrahedral</b> &nbsp;→&nbsp; CH<sub>3</sub>–COO<sup>−</sup> + EtOH',
    es: 'CH<sub>3</sub>–CO–OEt + OH<sup>−</sup> &nbsp;→&nbsp; <b>tetraédrico</b> &nbsp;→&nbsp; CH<sub>3</sub>–COO<sup>−</sup> + EtOH',
  },
  summary: {
    en: 'OH⁻ adds to the ester carbonyl, the alkoxide leaves, and the alkoxide steals the acid\'s proton. The product is a carboxylate — that is why this reaction runs to completion while the acid-catalyzed version stops at an equilibrium.',
    es: 'El OH⁻ se suma al carbonilo del éster, sale el alcóxido y el alcóxido le roba el protón al ácido. El producto es un carboxilato — por eso esta reacción va hasta el final mientras la versión catalizada por ácido se detiene en un equilibrio.',
  },
  steps: [
    {
      t: 0.0,
      figureT: 0.04,
      label: { en: 'Ester + hydroxide', es: 'Éster + hidróxido' },
      desc: {
        en: 'Ethyl acetate and OH⁻. The ester carbonyl is less electrophilic than an aldehyde or ketone — the adjacent oxygen donates electron density by resonance — but OH⁻ is a strong enough nucleophile not to care. This is nucleophilic acyl substitution: the overall game is add-then-eliminate, with a tetrahedral intermediate as the middle act.',
        es: 'Acetato de etilo y OH⁻. El carbonilo del éster es menos electrófilo que el de un aldehído o una cetona — el oxígeno vecino dona densidad electrónica por resonancia — pero el OH⁻ es un nucleófilo lo bastante fuerte como para no inmutarse. Esto es sustitución nucleofílica acílica: el juego global es agregar y después eliminar, con un intermedio tetraédrico como acto central.',
      },
    },
    {
      t: 0.12,
      figureT: 0.44,
      label: { en: 'OH⁻ adds: tetrahedral intermediate', es: 'El OH⁻ se suma: intermedio tetraédrico' },
      desc: {
        en: 'Two arrows: the hydroxide pair attacks the carbonyl carbon and the π pair moves up onto the oxygen. The carbon now has four substituents and sp³ geometry — the tetrahedral intermediate. This exact intermediate is where ester chemistry lives: whatever happens next depends on which group takes back the π bond when the carbonyl re-forms.',
        es: 'Dos flechas: el par del hidróxido ataca al carbono del carbonilo y el par π sube al oxígeno. El carbono ahora tiene cuatro sustituyentes y geometría sp³ — el intermedio tetraédrico. Este intermedio es exactamente donde vive la química de los ésteres: lo que pase después depende de qué grupo recupera el enlace π cuando el carbonilo se rearma.',
      },
    },
    {
      t: 0.48,
      figureT: 0.74,
      label: { en: 'The alkoxide leaves', es: 'Salida del etóxido' },
      desc: {
        en: 'Two arrows: the O⁻ pair re-forms the C=O and the C–OEt σ bond breaks, handing its pair to the leaving group. Ethoxide is a strong base — chemically a BAD leaving group — but there is no alternative: esters only carry O-alkyl or O-aryl groups, never a pre-ionized group like a tosylate. The expelled EtO⁻ does not stay free for long: it immediately meets the acid next door.',
        es: 'Dos flechas: el par del O⁻ rearma el C=O y el enlace σ C–OEt se rompe, dejándole su par al grupo saliente. El etóxido es una base fuerte — químicamente un MAL grupo saliente — pero no hay alternativa: los ésteres sólo traen grupos O-alquilo o O-arilo, nunca un grupo pre-ionizado como un tosilato. El EtO⁻ expulsado no queda libre mucho tiempo: enseguida se encuentra con el ácido de al lado.',
      },
    },
    {
      t: 0.78,
      figureT: 0.97,
      label: { en: 'Proton transfer: carboxylate + ethanol', es: 'Transferencia de protón: carboxilato + etanol' },
      desc: {
        en: 'The expelled ethoxide rips the proton from the carboxylic acid that was just born: two arrows, pure acid–base. The product is the carboxylate anion, whose negative charge is spread over BOTH oxygens by resonance — there is no C=O electrophile left for another OH⁻ to attack. That is the whole secret: under basic conditions the reaction makes its own least-reactive product and stops. Fischer esterification is this exact sequence in reverse and it cannot do that, so it stops at equilibrium.',
        es: 'El etóxido expulsado le arranca el protón al ácido carboxílico recién nacido: dos flechas, ácido–base puro. El producto es el anión carboxilato, cuya carga negativa se reparte entre los DOS oxígenos por resonancia — no queda ningún C=O electrófilo para que otro OH⁻ ataque. Ese es todo el secreto: en medio básico la reacción fabrica su propio producto menos reactivo y se frena. La esterificación de Fischer es esta misma secuencia al revés y no puede hacer eso, así que se detiene en el equilibrio.',
      },
    },
    {
      t: 1.0,
      figureT: 1.0,
      label: { en: 'Products: acetate + ethanol', es: 'Productos: acetato + etanol' },
      desc: {
        en: 'Acetate and ethanol — and acidifying the mixture at the end hands you the free carboxylic acid. This is the chemistry of soap-making: fats are triesters of glycerol, and saponification splits them into carboxylate salts (the soap) plus glycerol. The name literally means soapification. Same mechanism, molecules with longer tails.',
        es: 'Acetato y etanol — y si acidificás la mezcla al final obtenés el ácido carboxílico libre. Esta es la química de la fabricación de jabón: las grasas son triésteres del glicerol, y la saponificación las parte en sales de carboxilato (el jabón) más glicerol. El nombre significa literalmente hacer jabón. El mismo mecanismo, moléculas de cola más larga.',
      },
    },
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.26, label: { en: '‡₁', es: '‡₁' } },
      { x: 0.44, label: { en: 'tetrahedral', es: 'tetraédrico' }, below: true },
      { x: 0.58, label: { en: '‡₂', es: '‡₂' } },
      { x: 0.72, label: { en: 'acid + EtO⁻', es: 'ácido + EtO⁻' }, below: true },
      { x: 0.84, label: { en: '‡₃', es: '‡₃' } },
    ],
  },
  // Mesetas lentas sobre las tres ventanas de flechas.
  speed: (t) => ((t > 0.1 && t < 0.42) || (t > 0.46 && t < 0.72) || (t > 0.76 && t < 0.96) ? 0.35 : 1),
  badge: (t) => ({
    text: {
      en: 'Irreversible: the product is the carboxylate — no C=O electrophile left, so OH⁻ has nothing to attack. Runs to completion.',
      es: 'Irreversible: el producto es el carboxilato — no queda C=O electrófilo, así que el OH⁻ no tiene nada que atacar. Va hasta el final.',
    },
    visible: t > 0.72,
  }),
  // Hay grupo saliente (el etóxido): la leyenda universal aplica.
  extraLegend: [
    {
      en: 'Carboxylate resonance: the final charge is shared by both oxygens — that is what kills the reverse reaction',
      es: 'Resonancia del carboxilato: la carga final la comparten los dos oxígenos — eso mata la reacción inversa',
    },
  ],
  scheme: [
    // sin pasos-estado: tetraédrico (0.46) y ácido+EtO⁻ ya separados (0.78)
    // viven ENTRE ventanas de flechas
    { left: 1, rightT: 0.46 },
    { left: 2, rightT: 0.78 },
    { left: 3, right: 4 },
  ],
  MoleculeView,
};
