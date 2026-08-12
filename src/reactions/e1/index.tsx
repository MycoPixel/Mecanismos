import { gauss } from '../../engine/math';
import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

export const e1: ReactionModule = {
  key: 'e1',
  tabLabel: 'E1 · eliminación unimolecular',
  title: 'Eliminación unimolecular (E1)',
  equation:
    '(CH<sub>3</sub>)<sub>3</sub>C–Br + B<sup>–</sup> &nbsp;→&nbsp; <b>carbocatión</b> &nbsp;→&nbsp; (CH<sub>3</sub>)<sub>2</sub>C=CH<sub>2</sub> + B–H + Br<sup>–</sup>',
  summary: 'El mismo carbocatión que en SN1, pero una base retira un H vecino en vez de atacar al carbono: se forma un alqueno.',
  steps: [
    {
      t: 0.0,
      label: 'Reactivo',
      desc: 'El mismo sustrato que en SN1: bromuro de terc-butilo. La diferencia entre E1 y SN1 no está en el reactivo, sino en qué hace la base/nucleófilo en el segundo paso.',
    },
    {
      t: 0.2,
      label: 'Ionización',
      desc: 'Igual que en SN1: el enlace C–Br se rompe heterolíticamente y el bromo se aleja con su par de electrones.',
    },
    {
      t: 0.48,
      label: 'Carbocatión (intermedio)',
      desc: 'El mismo intermediario que en SN1. A partir de aquí el camino se bifurca: si algo ataca al carbono, es SN1; si una base retira un hidrógeno vecino, es E1 — como en esta animación.',
    },
    {
      t: 0.75,
      label: 'Eliminación',
      desc: 'Una base retira un hidrógeno de un carbono adyacente (beta). Los electrones de ese enlace C–H no se quedan con la base: pasan a formar el nuevo enlace π con el carbono central.',
    },
    {
      t: 1.0,
      label: 'Producto',
      desc: 'Se forma 2-metilpropeno (un alqueno) junto con la base ya protonada. El carbono que era catión vuelve a ser plano, pero ahora por formar parte de un doble enlace.',
    },
  ],
  energy: {
    curve: (x) => (0.06 + gauss(x, 0.5, 0.4, 0.14) + gauss(x, 0.22, 0.55, 0.05) + gauss(x, 0.78, 0.45, 0.05)) / 0.65,
    peaks: [
      { x: 0.22, label: '‡₁' },
      { x: 0.78, label: '‡₂' },
      { x: 0.5, label: 'carbocatión', below: true },
    ],
  },
  speed: (t) => (t > 0.34 && t < 0.72 ? 0.32 : 1),
  badge: (t) => ({
    text: 'Compite con SN1 por el mismo carbocatión: todo depende de si B ataca al carbono o a un H vecino',
    visible: t > 0.4 && t < 0.92,
  }),
  extraLegend: ['Orbital p vacío (mismo intermedio que en SN1)'],
  MoleculeView,
};
