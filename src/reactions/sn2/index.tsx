import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

export const sn2: ReactionModule = {
  key: 'sn2',
  tabLabel: { en: 'SN2 · bimolecular', es: 'SN2 · bimolecular' },
  title: {
    en: 'Bimolecular nucleophilic substitution (S<sub>N</sub>2)',
    es: 'Sustitución nucleofílica bimolecular (S<sub>N</sub>2)',
  },
  equation: {
    en: 'HO<sup>–</sup> + CH<sub>3</sub>Br &nbsp;→&nbsp; <b>transition state</b> &nbsp;→&nbsp; CH<sub>3</sub>OH + Br<sup>–</sup>',
    es: 'HO<sup>–</sup> + CH<sub>3</sub>Br &nbsp;→&nbsp; <b>estado de transición</b> &nbsp;→&nbsp; CH<sub>3</sub>OH + Br<sup>–</sup>',
  },
  summary: {
    en: 'Backside attack in a single concerted step. One transition state and Walden inversion.',
    es: 'Ataque por la cara posterior en un solo paso concertado. Un único estado de transición e inversión de Walden.',
  },
  steps: [
    {
      t: 0.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.05,
      label: { en: 'Reactants', es: 'Reactivos' },
      desc: {
        en: 'The hydroxide ion approaches from the side opposite the bromine (backside attack), along the C–Br axis.',
        es: 'El ion hidróxido se aproxima por el lado opuesto al bromo (ataque por la cara posterior), a lo largo del eje C–Br.',
      },
    },
    {
      t: 0.1,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.36,
      label: { en: 'Nucleophilic attack', es: 'Ataque nucleofílico' },
      desc: {
        en: 'The lone pair on oxygen begins attacking the electrophilic carbon while the C–Br bond starts to weaken.',
        es: 'El par libre del oxígeno comienza a atacar al carbono electrofílico mientras el enlace C–Br empieza a debilitarse.',
      },
    },
    {
      t: 0.4,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.62,
      label: { en: 'Transition state', es: 'Estado de transición' },
      desc: {
        en: 'The three hydrogens flatten out (trigonal geometry). Oxygen and bromine each show a partial, dashed bond to carbon at the same time — neither has left yet.',
        es: 'Los tres hidrógenos se aplanan (geometría trigonal). El oxígeno y el bromo muestran, a la vez, un enlace parcial punteado con el carbono — todavía nadie se ha ido.',
      },
    },
    {
      t: 0.68,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.9,
      label: { en: 'Bromine leaves', es: 'Salida del bromo' },
      desc: {
        en: 'Only now does the bromine move away from carbon as bromide ion; its electrons had already shifted fully toward it during the previous plateau.',
        es: 'Recién ahora el bromo se aleja del carbono como ion bromuro; sus electrones ya se desplazaron por completo hacia él durante la meseta anterior.',
      },
    },
    {
      t: 1.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 1.0,
      label: { en: 'Products', es: 'Productos' },
      desc: {
        en: 'Methanol forms. The hydrogens end up inverted relative to their original position: the configuration at carbon has flipped.',
        es: 'Se forma metanol. Los hidrógenos quedaron invertidos respecto a su posición original: la configuración en el carbono se invirtió.',
      },
    },
  ],
  energy: {
    curve: (x) => 4 * x * (1 - x),
    peaks: [{ x: 0.5, label: { en: '‡', es: '‡' } }],
  },
  speed: (t) => (t > 0.34 && t < 0.66 ? 0.3 : 1),
  badge: (t) => ({
    text: {
      en: 'Walden inversion in progress — the geometry at C is flipping',
      es: 'Inversión de Walden en curso — la geometría en C se invierte',
    },
    visible: t > 0.3 && t < 0.95,
  }),
  MoleculeView,
};
