import { profileCurve } from '../../engine/math';
import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

// SN1 y E1 comparten carbocatión, así que comparten perfil: misma curva, misma
// historia. Puntos de control porque lo que hay que ver son DOS barreras y un
// valle real en el medio — el carbocatión es un intermediario, no un estado de
// transición, y el texto del paso 3 lo dice explícitamente. Con gaussianas ese
// valle no existía: la curva tenía un máximo local en t=0.5 y la etiqueta
// "carbocation" quedaba sobre un bump, no sobre un mínimo.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  // La ionización es el paso lento y el controlante: primera barrera, la más alta.
  [0.22, 1.0],
  // El carbocatión queda POR ENCIMA de los reactivos — la ionización es
  // endergónica — y por debajo de las dos barreras: un mínimo real.
  [0.5, 0.42],
  // Segunda barrera, más baja: el carbocatión ya está formado y es reactivo.
  [0.78, 0.86],
  // Los productos quedan un poco por debajo: se rompe C–Br y se forma C–O.
  [1.0, -0.06],
];

const curve = profileCurve(PROFILE);

export const sn1: ReactionModule = {
  key: 'sn1',
  tabLabel: { en: 'SN1 · unimolecular', es: 'SN1 · unimolecular' },
  title: {
    en: 'Unimolecular nucleophilic substitution (S<sub>N</sub>1)',
    es: 'Sustitución nucleofílica unimolecular (S<sub>N</sub>1)',
  },
  equation: {
    en: '(CH<sub>3</sub>)<sub>3</sub>C–Br + HO<sup>–</sup> &nbsp;→&nbsp; <b>carbocation</b> &nbsp;→&nbsp; (CH<sub>3</sub>)<sub>3</sub>C–OH + Br<sup>–</sup>',
    es: '(CH<sub>3</sub>)<sub>3</sub>C–Br + HO<sup>–</sup> &nbsp;→&nbsp; <b>carbocatión</b> &nbsp;→&nbsp; (CH<sub>3</sub>)<sub>3</sub>C–OH + Br<sup>–</sup>',
  },
  summary: {
    en: 'Ionization to a planar carbocation, then nucleophilic attack from either face. Two steps, a real intermediate.',
    es: 'Ionización a un carbocatión plano, luego ataque del nucleófilo por cualquiera de las dos caras. Dos pasos, un intermedio real.',
  },
  steps: [
    {
      t: 0.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.02,
      label: { en: 'Reactant', es: 'Reactivo' },
      desc: {
        en: 'Tert-butyl bromide, with a tetrahedral central carbon. Note on conditions: with a strong base like HO⁻, tertiary halides preferentially undergo E2 elimination. SN1 substitution is modeled here under solvolytic conditions (polar protic solvent/neutral nucleophiles) to show the substitution path.',
        es: 'Bromuro de terc-butilo, con el carbono central tetraédrico. Nota sobre las condiciones: ante una base fuerte como HO⁻, los haluros terciarios sufren preferentemente eliminación E2. Aquí se modela la sustitución SN1 típica de solvólisis (disolvente polar prótico / nucleófilos neutros) para mostrar la vía de sustitución.',
      },
    },
    {
      t: 0.1,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.19,
      label: { en: 'Ionization', es: 'Ionización' },
      desc: {
        en: 'The C–Br bond breaks heterolytically: bromine takes the electron pair and leaves on its own.',
        es: 'El enlace C–Br se rompe heterolíticamente: el bromo se lleva el par de electrones y se aleja por su cuenta.',
      },
    },
    {
      t: 0.34,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.5,
      label: { en: 'Carbocation (intermediate)', es: 'Carbocatión (intermedio)' },
      desc: {
        en: 'The carbon becomes planar (sp²), with an empty p orbital perpendicular to that plane. This is a real intermediate and the slow, rate-determining step.',
        es: 'El carbono queda plano (sp²), con un orbital p vacío perpendicular al plano. Este es un intermedio real y es el paso lento — el determinante de la velocidad.',
      },
    },
    {
      t: 0.66,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.9,
      label: { en: 'Nucleophilic attack', es: 'Ataque nucleofílico' },
      desc: {
        en: 'Hydroxide attacks the empty p orbital from one of the two faces. The other face is equally available, which produces racemization if the carbon were a stereocenter.',
        es: 'El hidróxido ataca el orbital p vacío desde una de las dos caras. La otra cara está igualmente disponible, lo que produce racemización si el carbono fuera un centro estereogénico.',
      },
    },
    {
      t: 1.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 1.0,
      label: { en: 'Product', es: 'Producto' },
      desc: {
        en: 'The tertiary alcohol forms and the carbon becomes tetrahedral again, now with oxygen in place of bromine.',
        es: 'Se forma el alcohol terciario y el carbono vuelve a ser tetraédrico, ahora con el oxígeno en lugar del bromo.',
      },
    },
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.22, label: { en: '‡₁', es: '‡₁' } },
      { x: 0.78, label: { en: '‡₂', es: '‡₂' } },
      { x: 0.5, label: { en: 'carbocation', es: 'carbocatión' }, below: true },
    ],
  },
  speed: (t) => (t > 0.34 && t < 0.72 ? 0.32 : 1),
  badge: (t) => ({
    text: {
      en: 'Attack can occur from either face of the plane → racemization',
      es: 'El ataque puede ocurrir por cualquiera de las dos caras del plano → racemización',
    },
    visible: t > 0.4 && t < 0.92,
  }),
  extraLegend: [{ en: 'Empty p orbital (SN1 intermediate)', es: 'Orbital p vacío (intermedio de SN1)' }],
  scheme: [
    { left: 1, right: 2 },
    { left: 3, right: 4 },
  ],
  MoleculeView,
};
