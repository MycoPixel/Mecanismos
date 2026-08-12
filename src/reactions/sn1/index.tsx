import { gauss } from '../../engine/math';
import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

export const sn1: ReactionModule = {
  key: 'sn1',
  tabLabel: 'SN1 · unimolecular',
  title: 'Sustitución nucleofílica unimolecular (S<sub>N</sub>1)',
  equation:
    '(CH<sub>3</sub>)<sub>3</sub>C–Br + HO<sup>–</sup> &nbsp;→&nbsp; <b>carbocatión</b> &nbsp;→&nbsp; (CH<sub>3</sub>)<sub>3</sub>C–OH + Br<sup>–</sup>',
  summary: 'Ionización a un carbocatión plano, luego ataque del nucleófilo por cualquiera de las dos caras. Dos pasos, un intermedio real.',
  steps: [
    {
      t: 0.0,
      label: 'Reactivo',
      desc: 'Bromuro de terc-butilo, con el carbono central tetraédrico. A diferencia de SN2, aquí el nucleófilo todavía no interviene.',
    },
    {
      t: 0.2,
      label: 'Ionización',
      desc: 'El enlace C–Br se rompe heterolíticamente: el bromo se lleva el par de electrones y se aleja por su cuenta.',
    },
    {
      t: 0.48,
      label: 'Carbocatión (intermedio)',
      desc: 'El carbono queda plano (sp²), con un orbital p vacío perpendicular al plano. Este es un intermedio real y es el paso lento — el determinante de la velocidad.',
    },
    {
      t: 0.75,
      label: 'Ataque nucleofílico',
      desc: 'El hidróxido ataca el orbital p vacío desde una de las dos caras. La otra cara está igualmente disponible, lo que produce racemización si el carbono fuera un centro estereogénico.',
    },
    {
      t: 1.0,
      label: 'Producto',
      desc: 'Se forma el alcohol terciario y el carbono vuelve a ser tetraédrico, ahora con el oxígeno en lugar del bromo.',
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
    text: 'El ataque puede ocurrir por cualquiera de las dos caras del plano → racemización',
    visible: t > 0.4 && t < 0.92,
  }),
  extraLegend: ['Orbital p vacío (intermedio de SN1)'],
  MoleculeView,
};
