import { profileCurve } from '../../engine/math';
import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

// Perfil de dos barreras con un valle real en el medio: el intermediario de
// Meisenheimer. La adición (romper la aromaticidad) es el paso lento y
// controlante: primera barrera, la más alta. El intermediario queda POR
// ENCIMA de los reactivos (perder aromaticidad cuesta) pero por debajo de las
// dos barreras. La eliminación es más rápida (recuperar la aromaticidad
// empuja) y el balance global es exotérmico. Puntos de control con
// profileCurve: con gaussianas el valle quedaba como un máximo local.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  // La adición es el paso lento: primera barrera, la más alta.
  [0.28, 1.0],
  // El anión de Meisenheimer: un mínimo real, por encima de los reactivos.
  [0.52, 0.55],
  // Segunda barrera, más baja: recuperar la aromaticidad empuja.
  [0.76, 0.78],
  // Productos un poco por debajo: aromaticidad de vuelta + Br⁻ estable.
  [1.0, -0.1],
];

const curve = profileCurve(PROFILE);

export const snar: ReactionModule = {
  key: 'snar',
  tabLabel: { en: 'SNAr · addition–elimination', es: 'SNAr · adición–eliminación' },
  title: {
    en: 'Nucleophilic aromatic substitution, addition–elimination (S<sub>N</sub>Ar)',
    es: 'Sustitución nucleofílica aromática por adición–eliminación (S<sub>N</sub>Ar)',
  },
  equation: {
    en: 'O<sub>2</sub>N–C<sub>6</sub>H<sub>4</sub>–Br + HO<sup>–</sup> &nbsp;→&nbsp; <b>Meisenheimer</b> &nbsp;→&nbsp; O<sub>2</sub>N–C<sub>6</sub>H<sub>4</sub>–OH + Br<sup>–</sup>',
    es: 'O<sub>2</sub>N–C<sub>6</sub>H<sub>4</sub>–Br + HO<sup>–</sup> &nbsp;→&nbsp; <b>Meisenheimer</b> &nbsp;→&nbsp; O<sub>2</sub>N–C<sub>6</sub>H<sub>4</sub>–OH + Br<sup>–</sup>',
  },
  summary: {
    en: 'The hydroxide adds to the ring breaking its aromaticity, and only then does the bromide leave. The nitro group stabilizes the anionic intermediate.',
    es: 'El hidróxido se suma al anillo rompiendo la aromaticidad y sólo después sale el bromuro. El grupo nitro estabiliza el intermediario aniónico.',
  },
  steps: [
    {
      t: 0.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.04,
      label: { en: 'Reactants', es: 'Reactivos' },
      desc: {
        en: 'p-Bromonitrobenzene and hydroxide. An aryl halide can do neither SN1 nor SN2: the ring blocks backside attack, and a phenyl cation would be far too unstable. The only way in is addition–elimination, and even that needs an electron-withdrawing group (here the nitro, para to the bromine) to be viable.',
        es: 'p-Bromonitrobenceno e hidróxido. Un haluro arílico no puede hacer ni SN1 ni SN2: el anillo bloquea el ataque por la espalda y un catión fenilo sería demasiado inestable. La única vía es adición–eliminación, y aun así necesita un grupo atractor de electrones (acá el nitro, en para del bromo) para ser viable.',
      },
    },
    {
      t: 0.14,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.4,
      label: { en: 'The hydroxide adds to the ring', es: 'El hidróxido se suma al anillo' },
      desc: {
        en: 'Three arrows, one concerted step. The hydroxide lone pair attacks the carbon that bears the bromine — not to kick it out, but to ADD to it. That carbon already has four bonds in the making, so a ring π bond has to move one position over, and the next one has to land as a lone pair on the para carbon. Aromaticity is broken in the process: this is why the barrier is the tallest of the whole mechanism.',
        es: 'Tres flechas, un solo paso concertado. El par libre del hidróxido ataca el carbono que lleva el bromo — no para expulsarlo, sino para SUMARSE a él. Ese carbono quedaría con cinco enlaces, así que un enlace π del anillo se corre una posición y el siguiente aterriza como par libre en el carbono para. La aromaticidad se rompe en el proceso: por eso esta barrera es la más alta de todo el mecanismo.',
      },
    },
    {
      t: 0.46,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.52,
      label: { en: 'Meisenheimer intermediate', es: 'Intermediario de Meisenheimer' },
      desc: {
        en: 'The carbon that took the nucleophile is now sp³ — it carries both the OH and the Br — and the ring has lost its aromaticity. The negative charge sits on the carbon bearing the nitro group, exactly para to where the attack happened. This is one resonance contributor of the Meisenheimer intermediate: the charge also delocalizes onto the ortho carbons and even onto the oxygens of the nitro group itself. Without the nitro pulling electrons, this anion would have nowhere to hide and the reaction would not happen.',
        es: 'El carbono que recibió el nucleófilo ahora es sp³ — lleva el OH y el Br a la vez — y el anillo perdió su aromaticidad. La carga negativa quedó sobre el carbono del grupo nitro, exactamente en para de donde atacó el nucleófilo. Este es un contribuyente de resonancia del intermediario de Meisenheimer: la carga también se deslocaliza hacia los carbonos orto e incluso hacia los oxígenos del propio nitro. Sin el nitro que atraiga electrones, este anión no tendría dónde esconderse y la reacción no ocurriría.',
      },
    },
    {
      t: 0.6,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.88,
      label: { en: 'Elimination: the bromide leaves', es: 'Eliminación: sale el bromuro' },
      desc: {
        en: 'The return trip, also with three concerted arrows. The lone pair on the para carbon goes back into the ring, the shifted π bond returns to its original position, and the C–Br pair leaves with the bromine. Restoring aromaticity is what pays for this step — it is why the second barrier is lower than the first, even though breaking a C–Br bond is not cheap.',
        es: 'El viaje de vuelta, también con tres flechas concertadas. El par libre del carbono para vuelve al anillo, el enlace π corrido regresa a su posición original, y el par del enlace C–Br se va con el bromo. Recuperar la aromaticidad es lo que paga este paso — por eso la segunda barrera es más baja que la primera, aunque romper un enlace C–Br no sea barato.',
      },
    },
    {
      t: 1.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 1.0,
      label: { en: 'Products', es: 'Productos' },
      desc: {
        en: 'p-Nitrophenol and bromide. The ring is aromatic again and the OH group is neutral — under the reaction conditions the phenoxide is actually the species present, and the phenol appears on acid workup, but the arrow-pushing core is the addition–elimination drawn here. Notice what never happened: no SN2 inversion, no carbocation — the whole mechanism is a push-pull around a temporary loss of aromaticity.',
        es: 'p-Nitrofenol y bromuro. El anillo vuelve a ser aromático y el grupo OH es neutro — en las condiciones de reacción la especie presente es en realidad el fenóxido, y el fenol aparece al acidular, pero el corazón de flechas es la adición–eliminación dibujada acá. Fijate lo que nunca ocurrió: no hay inversión tipo SN2 ni carbocatión — todo el mecanismo es un empuje y jale alrededor de una pérdida temporaria de aromaticidad.',
      },
    },
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.28, label: { en: '‡₁', es: '‡₁' } },
      { x: 0.52, label: { en: 'Meisenheimer', es: 'Meisenheimer' }, below: true },
      { x: 0.76, label: { en: '‡₂', es: '‡₂' } },
    ],
  },
  // Se frena en las dos ventanas de tres flechas, que son lo que hay que mirar.
  speed: (t) => ((t > 0.12 && t < 0.44) || (t > 0.58 && t < 0.88) ? 0.3 : 1),
  badge: (t) => ({
    text: {
      en: 'The nitro group stabilizes the anionic intermediate by resonance — without it, no SNAr',
      es: 'El grupo nitro estabiliza el intermediario aniónico por resonancia — sin él, no hay SNAr',
    },
    visible: t > 0.42 && t < 0.6,
  }),
  extraLegend: [
    {
      en: 'Negative charge of the Meisenheimer intermediate (delocalized toward the nitro)',
      es: 'Carga negativa del intermediario de Meisenheimer (deslocalizada hacia el nitro)',
    },
  ],
  scheme: [
    { left: 1, right: 2 },
    { left: 3, right: 4 },
  ],
  MoleculeView,
};
