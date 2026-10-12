import type { ReactionModule } from '../../engine/types';
import { profileCurve } from '../../engine/math';
import { MoleculeView } from './MoleculeView';

// Dos barreras y un intermediario real. La primera (adición) es la más alta:
// hay que romper la aromaticidad. La segunda es más baja porque el NO2 estabiliza
// el anión por resonancia desde el para. Los productos quedan un poco POR DEBAJO
// de los reactivos, que es lo que dice el paso 6 ("apenas favorable"): antes la
// curva subía 0.15 en x, o sea endotérmica, y contradecía su propio texto.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  [0.28, 1.0], // ‡₁ adición: romper la aromaticidad cuesta
  [0.52, 0.3], // intermediario de Meisenheimer: mínimo real
  [0.78, 0.78], // ‡₂ eliminación: el NO2 bajó la barrera
  [1.0, -0.1], // 4-nitrofenol + Br⁻: apenas por debajo
];

const curve = profileCurve(PROFILE);

export const snar: ReactionModule = {
  key: 'snar',
  tabLabel: { en: 'SNAr · aromatic substitution', es: 'SNAr · sustitución aromática' },
  title: {
    en: 'Nucleophilic aromatic substitution (S<sub>N</sub>Ar)',
    es: 'Sustitución nucleofílica aromática (S<sub>N</sub>Ar)',
  },
  equation: {
    en: 'p-NO<sub>2</sub>–C<sub>6</sub>H<sub>4</sub>–Br + HO<sup>–</sup> &nbsp;→&nbsp; <b>Meisenheimer</b> &nbsp;→&nbsp; p-NO<sub>2</sub>–C<sub>6</sub>H<sub>4</sub>–OH + Br<sup>–</sup>',
    es: 'p-NO<sub>2</sub>–C<sub>6</sub>H<sub>4</sub>–Br + HO<sup>–</sup> &nbsp;→&nbsp; <b>Meisenheimer</b> &nbsp;→&nbsp; p-NO<sub>2</sub>–C<sub>6</sub>H<sub>4</sub>–OH + Br<sup>–</sup>',
  },
  summary: {
    en: 'An aryl halide reacts by addition–elimination, not SN1 or SN2: the nucleophile adds to the ring, forming a real anionic intermediate, then bromide leaves and aromaticity returns.',
    es: 'Un haluro arílico reacciona por adición–eliminación, no por SN1 ni SN2: el nucleófilo se suma al anillo formando un intermediario aniónico real, y después sale el bromuro y vuelve la aromaticidad.',
  },
  steps: [
    {
      t: 0.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.15,
      label: { en: 'Reactants', es: 'Reactivos' },
      desc: {
        en: '1-bromo-4-nitrobenzene and hydroxide. The ring is aromatic and flat, and the C–Br bond is short — there is no room behind it. That is why this substrate cannot react by SN2, and why it cannot do SN1 either: an aryl carbocation would be far too unstable.',
        es: '1-bromo-4-nitrobenzeno e hidróxido. El anillo es aromático y plano, y el enlace C–Br es corto — no hay espacio detrás. Por eso este sustrato no reacciona por SN2, ni por SN1 tampoco: un carbocatión arílico sería demasiado inestable.',
      },
    },
    {
      t: 0.2,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.46,
      label: { en: 'Addition to the ring', es: 'Adición al anillo' },
      desc: {
        en: 'Two arrows move together here. The hydroxide lone pair attacks the ring carbon that carries the bromine — note where it comes from: from the face of the ring, not from behind the C–Br bond. And because that carbon now has four bonds, the π electrons of the adjacent C=C slide onto the neighbouring carbon. That second arrow is where the negative charge comes from.',
        es: 'Acá se mueven dos flechas a la vez. El par libre del hidróxido ataca al carbono del anillo que lleva el bromo — fijate de dónde viene: desde la cara del anillo, no por detrás del enlace C–Br. Y como ese carbono ya tiene cuatro enlaces, los electrones π del C=C vecino se deslizan hasta el carbono de al lado. Esa segunda flecha es de dónde sale la carga negativa.',
      },
    },
    {
      t: 0.58,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.68,
      label: { en: 'Meisenheimer intermediate', es: 'Intermediario de Meisenheimer' },
      desc: {
        en: 'A real intermediate, not a transition state. That ring carbon has become sp³, so the aromatic π system is broken — watch one double bond disappear. The hydroxide has used its lone pair to bond, so the oxygen is now neutral and the negative charge has moved onto the ring, delocalized over the ortho and para positions.',
        es: 'Un intermediario real, no un estado de transición. Ese carbono del anillo pasó a sp³, así que el sistema π aromático se rompe — mirá cómo desaparece un enlace doble. El hidróxido usó su par libre para formar el enlace, así que el oxígeno quedó neutro y la carga negativa pasó al anillo, deslocalizada en las posiciones orto y para.',
      },
    },
    {
      t: 0.72,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.74,
      label: { en: 'Why the nitro group matters', es: 'Por qué importa el grupo nitro' },
      desc: {
        en: 'The nitro group sits exactly para to the leaving group, so it can accept that negative charge by resonance. Without it this second step would have an enormous barrier and the reaction simply would not happen — which is why chlorobenzene resists substitution while 4-nitrochlorobenzene does not.',
        es: 'El grupo nitro está justo en para respecto al grupo saliente, así que puede aceptar esa carga negativa por resonancia. Sin él, este segundo paso tendría una barrera enorme y la reacción no ocurriría — por eso el clorobenceno resiste la sustitución y el 4-nitroclorobenceno no.',
      },
    },
    {
      t: 0.82,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.95,
      label: { en: 'Elimination', es: 'Eliminación' },
      desc: {
        en: 'The ring electrons reform the π bond and aromaticity returns, and the carbon–bromine bond breaks sending both electrons out with the bromine. The third double bond reappearing is aromaticity being restored.',
        es: 'Los electrones del anillo reforman el enlace π y vuelve la aromaticidad, y el enlace carbono–bromo se rompe y se lleva ambos electrones. Que reaparezca el tercer enlace doble es la aromaticidad recuperándose.',
      },
    },
    {
      t: 1.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 1.0,
      label: { en: 'Products', es: 'Productos' },
      desc: {
        en: '4-nitrophenol and bromide ion. Note that the overall balance is only just favourable, so this reaction usually needs heat or a good leaving group to be driven — the nitro group buys a low barrier, not a favourable equilibrium.',
        es: '4-nitrofenol y ion bromuro. Notá que el balance global es apenas favorable, así que esta reacción suele necesitar calor o un buen grupo saliente para impulsarse — el grupo nitro compra una barrera baja, no un equilibrio favorable.',
      },
    },
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.28, label: { en: '‡₁', es: '‡₁' } },
      { x: 0.78, label: { en: '‡₂', es: '‡₂' } },
      { x: 0.52, label: { en: 'Meisenheimer', es: 'Meisenheimer' }, below: true },
    ],
  },
  // Meseta lenta en las dos ventanas de flechas: la adición (0.2–0.46) y la
  // eliminación (ELIM_WINDOW = 0.82–0.95).
  speed: (t) => ((t > 0.18 && t < 0.62) || (t > 0.8 && t < 0.99) ? 0.34 : 1),
  badge: (t) => ({
    text: {
      en: 'Addition–elimination: the only substitution pathway an aryl halide has',
      es: 'Adición–eliminación: el único camino de sustitución que tiene un haluro arílico',
    },
    visible: t > 0.58 && t < 0.82,
  }),
  extraLegend: [
    { en: 'Delocalized negative charge (Meisenheimer)', es: 'Carga negativa deslocalizada (Meisenheimer)' },
  ],
  MoleculeView,
};