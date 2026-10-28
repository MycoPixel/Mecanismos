import { profileCurve } from '../../engine/math';
import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

// Tres barreras y dos valles: la desprotonación α cuesta (romper C–H contra
// un carbonilo sólo es viable porque el enolato queda estabilizado por
// resonancia), el ataque del enolato es el paso que define el producto y la
// protonación final es un pase rápido ácido–base. Los valles del enolato y
// del alcóxido quedan por encima de los reactivos pero muy por debajo de las
// barreras: mínimos reales, no hombros.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  [0.28, 0.95],
  [0.44, 0.35],
  [0.6, 0.75],
  [0.76, 0.3],
  [0.88, 0.55],
  [1.0, -0.35],
];

const curve = profileCurve(PROFILE);

export const aldol: ReactionModule = {
  key: 'aldol',
  tabLabel: { en: 'Aldol', es: 'Aldólica' },
  title: {
    en: 'Aldol addition of two acetaldehydes (base-catalyzed)',
    es: 'Adición aldólica de dos acetaldehídos (catalizada por base)',
  },
  equation: {
    en: '2 CH<sub>3</sub>–CHO + OH<sup>−</sup> &nbsp;→&nbsp; <b>enolate</b> &nbsp;→&nbsp; CH<sub>3</sub>–CH(OH)–CH<sub>2</sub>–CHO + OH<sup>−</sup>',
    es: '2 CH<sub>3</sub>–CHO + OH<sup>−</sup> &nbsp;→&nbsp; <b>enolato</b> &nbsp;→&nbsp; CH<sub>3</sub>–CH(OH)–CH<sub>2</sub>–CHO + OH<sup>−</sup>',
  },
  summary: {
    en: 'The base pulls off an α hydrogen, the enolate attacks a second carbonyl, and the alkoxide is protonated. Watch the OH⁻ come back: it is a catalyst, not a reagent.',
    es: 'La base arranca un hidrógeno α, el enolato ataca un segundo carbonilo y el alcóxido se protona. Mirá el OH⁻: vuelve a salir, es catalizador y no reactivo.',
  },
  steps: [
    {
      t: 0.0,
      figureT: 0.04,
      label: { en: 'Reactants', es: 'Reactivos' },
      desc: {
        en: 'Two acetaldehyde molecules and a hydroxide. The key players here are the α hydrogens — the ones on the carbon NEXT to the carbonyl. They are far more acidic than ordinary C–H bonds (pKa ≈ 17 vs ≈ 50 for an alkane): if the C–H pair breaks, the electrons can park on the carbonyl. That is why the carbonyl both causes the acidity and later pays it back.',
        es: 'Dos moléculas de acetaldehído y un hidróxido. Los protagonistas acá son los hidrógenos α — los del carbono JUNTO al carbonilo. Son mucho más ácidos que un C–H común (pKa ≈ 17 frente a ≈ 50 de un alcano): si el par del C–H se rompe, los electrones pueden estacionarse sobre el carbonilo. El carbonilo causa la acidez y después la paga.',
      },
    },
    {
      t: 0.12,
      figureT: 0.44,
      label: { en: 'α deprotonation → enolate', es: 'Desprotonación α → enolato' },
      desc: {
        en: 'Three arrows, one concerted step: the OH⁻ lone pair grabs the α hydrogen, the C–H pair becomes a π bond toward the carbonyl carbon, and the carbonyl π drops onto the oxygen. The result is the enolate, drawn here in its O⁻ form (CH₂=CH–O⁻) — but remember it is a resonance hybrid: the negative charge is shared between oxygen and carbon, which is exactly why the carbon end can attack like a nucleophile in the next step.',
        es: 'Tres flechas, un paso concertado: el par del OH⁻ toma el hidrógeno α, el par del C–H arma un π hacia el carbono del carbonilo y el π del carbonilo cae sobre el oxígeno. El resultado es el enolato, dibujado en su forma O⁻ (CH₂=CH–O⁻) — pero es un híbrido de resonancia: la carga negativa se reparte entre el oxígeno y el carbono, y justamente por eso el extremo carbono puede atacar como nucleófilo en el paso siguiente.',
      },
    },
    {
      t: 0.46,
      figureT: 0.76,
      label: { en: 'The enolate attacks the second carbonyl', es: 'El enolato ataca el segundo carbonilo' },
      desc: {
        en: 'Again three concerted arrows: the O⁻ pair re-forms the first C=O, the enolate π swings onto the carbonyl carbon of the SECOND molecule, and that carbonyl π falls onto its own oxygen. A new C–C bond is born — this is the step that builds molecular skeleton, and the reason the aldol reaction is the workhorse of synthesis. The electrophile was always there: any carbonyl carbon is electrophilic, the enolate just needed to exist.',
        es: 'Otra vez tres flechas concertadas: el par del O⁻ rearma el primer C=O, el π del enolato cae sobre el carbono del carbonilo de la SEGUNDA molécula y el π de ese carbonilo pasa a su propio oxígeno. Nace un enlace C–C nuevo — este es el paso que construye esqueleto molecular y la razón por la que la aldólica es la herramienta fija de la síntesis. El electrófilo siempre estuvo ahí: todo carbono de carbonilo es electrófilo, sólo hacía falta que existiera el enolato.',
      },
    },
    {
      t: 0.78,
      figureT: 0.97,
      label: { en: 'Alkoxide protonation', es: 'Protonación del alcóxido' },
      desc: {
        en: 'The alkoxide is a strong base, and there is a proton donor right there: the water that was born in step one, when OH⁻ pulled off the α hydrogen. The alkoxide pair takes the proton, and the water leaves as OH⁻. Look at the ledger: the catalyst came out exactly as it came in. The acid–base steps do not consume anything — they only move protons to where the bonds need to be.',
        es: 'El alcóxido es una base fuerte y al lado hay un dador de protones: el agua que nació en el paso uno, cuando el OH⁻ retiró el hidrógeno α. El par del alcóxido toma el protón y el agua se va como OH⁻. Mirá la contabilidad: el catalizador sale exactamente como entró. Los pasos ácido–base no consumen nada — sólo mueven protones hacia donde hacen falta los enlaces.',
      },
    },
    {
      t: 1.0,
      figureT: 1.0,
      label: { en: 'Product: the aldol', es: 'Producto: el aldol' },
      desc: {
        en: '3-Hydroxybutanal — an aldehyde AND an alcohol in the same molecule, which is where the name aldol comes from (ALDehyde + alcohOL). Under stronger heat this β-hydroxy carbonyl dehydrates to an α,β-unsaturated aldehyde (the condensation proper), and its C=C then invites all the conjugate-addition chemistry. Everything downstream starts with what you just watched: a base, an α hydrogen, and a carbonyl willing to catch the electrons.',
        es: '3-Hidroxibutanal — un aldehído Y un alcohol en la misma molécula, de ahí el nombre aldol (ALDehído + alcohoL). Con más calor este carbonilo β-hidroxilo se deshidrata y da un aldehído α,β-insaturado (la condensación propiamente dicha), cuyo C=C abre toda la química de adición conjugada. Todo lo que viene después empieza con lo que acabás de ver: una base, un hidrógeno α y un carbonilo dispuesto a agarrar los electrones.',
      },
    },
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.28, label: { en: '‡₁', es: '‡₁' } },
      { x: 0.44, label: { en: 'enolate', es: 'enolato' }, below: true },
      { x: 0.6, label: { en: '‡₂', es: '‡₂' } },
      { x: 0.76, label: { en: 'alkoxide', es: 'alcóxido' }, below: true },
      { x: 0.88, label: { en: '‡₃', es: '‡₃' } },
    ],
  },
  // Mesetas lentas sobre las tres ventanas de flechas.
  speed: (t) => ((t > 0.12 && t < 0.42) || (t > 0.44 && t < 0.74) || (t > 0.76 && t < 0.96) ? 0.35 : 1),
  badge: (t) => ({
    text: {
      en: 'Catalytic: the OH⁻ that pulled off the α-H comes back as OH⁻ — protons moved, nothing consumed',
      es: 'Catalítico: el OH⁻ que retiró el Hα vuelve a salir como OH⁻ — se movieron protones, no se consumió nada',
    },
    visible: t > 0.74,
  }),
  // No hay grupo saliente: nada se expulsa, sólo se mueven protones y un par.
  universalLegend: false,
  extraLegend: [
    {
      en: 'OH⁻ lone pair: pulls off the α hydrogen (step 1) and returns it (step 3)',
      es: 'Par del OH⁻: retira el hidrógeno α (paso 1) y lo devuelve (paso 3)',
    },
    {
      en: 'α C–H pair: becomes the enolate π — this is why α hydrogens are acidic',
      es: 'Par del C–H α: se vuelve el π del enolato — por eso los hidrógenos α son ácidos',
    },
    {
      en: 'Enolate: nucleophilic at carbon even when drawn as O⁻ (resonance)',
      es: 'Enolato: nucleófilo por el carbono aun dibujado como O⁻ (resonancia)',
    },
  ],
  scheme: [
    // sin pasos-estado: enolato (0.46, H ya aterrizado en O_w) y alcóxido
    // (0.72, ataque completo, antes de que entre el agua) viven ENTRE ventanas
    { left: 1, rightT: 0.46 },
    { left: 2, rightT: 0.72 },
    { left: 3, right: 4 },
  ],
  MoleculeView,
};
