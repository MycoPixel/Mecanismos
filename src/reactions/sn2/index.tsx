import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

export const sn2: ReactionModule = {
  key: 'sn2',
  tabLabel: 'SN2 · bimolecular',
  title: 'Sustitución nucleofílica bimolecular (S<sub>N</sub>2)',
  equation: 'HO<sup>–</sup> + CH<sub>3</sub>Br &nbsp;→&nbsp; <b>estado de transición</b> &nbsp;→&nbsp; CH<sub>3</sub>OH + Br<sup>–</sup>',
  summary: 'Ataque por la cara posterior en un solo paso concertado. Un único estado de transición e inversión de Walden.',
  steps: [
    {
      t: 0.0,
      label: 'Reactivos',
      desc: 'El ion hidróxido se aproxima por el lado opuesto al bromo (ataque por la cara posterior), a lo largo del eje C–Br.',
    },
    {
      t: 0.2,
      label: 'Ataque nucleofílico',
      desc: 'El par libre del oxígeno comienza a atacar al carbono electrofílico mientras el enlace C–Br empieza a debilitarse.',
    },
    {
      t: 0.5,
      label: 'Estado de transición',
      desc: 'Los tres hidrógenos se aplanan (geometría trigonal). El oxígeno y el bromo muestran, a la vez, un enlace parcial punteado con el carbono — todavía nadie se ha ido.',
    },
    {
      t: 0.78,
      label: 'Salida del bromo',
      desc: 'Recién ahora el bromo se aleja del carbono como ion bromuro; sus electrones ya se desplazaron por completo hacia él durante la meseta anterior.',
    },
    {
      t: 1.0,
      label: 'Productos',
      desc: 'Se forma metanol. Los hidrógenos quedaron invertidos respecto a su posición original: la configuración en el carbono se invirtió.',
    },
  ],
  energy: {
    curve: (x) => 4 * x * (1 - x),
    peaks: [{ x: 0.5, label: '‡' }],
  },
  speed: (t) => (t > 0.34 && t < 0.66 ? 0.3 : 1),
  badge: (t) => ({
    text: 'Inversión de Walden en curso — la geometría en C se invierte',
    visible: t > 0.3 && t < 0.95,
  }),
  MoleculeView,
};
