import { profileCurve } from '../../engine/math';
import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

// Idéntico al de SN1 a propósito: el carbocatión es el mismo intermediario y el
// paso 1 también es la ionización, así que el perfil tiene que ser el mismo.
// Los puntos de control garantizan que el carbocatión sea un mínimo real y no
// un bump — ver el comentario en sn1/index.tsx.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  [0.22, 1.0], // ionización: primera barrera, la más alta, paso lento
  [0.5, 0.42], // carbocatión: mínimo real, por encima de los reactivos
  [0.78, 0.86], // segunda barrera: el carbocatión ya está formado
  [1.0, -0.06], // productos un poco por debajo
];

const curve = profileCurve(PROFILE);

export const e1: ReactionModule = {
  key: 'e1',
  tabLabel: { en: 'E1 · unimolecular elimination', es: 'E1 · eliminación unimolecular' },
  title: { en: 'Unimolecular elimination (E1)', es: 'Eliminación unimolecular (E1)' },
  equation: {
    en: '(CH<sub>3</sub>)<sub>3</sub>C–Br + B<sup>–</sup> &nbsp;→&nbsp; <b>carbocation</b> &nbsp;→&nbsp; (CH<sub>3</sub>)<sub>2</sub>C=CH<sub>2</sub> + B–H + Br<sup>–</sup>',
    es: '(CH<sub>3</sub>)<sub>3</sub>C–Br + B<sup>–</sup> &nbsp;→&nbsp; <b>carbocatión</b> &nbsp;→&nbsp; (CH<sub>3</sub>)<sub>2</sub>C=CH<sub>2</sub> + B–H + Br<sup>–</sup>',
  },
  summary: {
    en: 'The same carbocation as in SN1, but a base removes a neighboring H instead of attacking the carbon: an alkene forms.',
    es: 'El mismo carbocatión que en SN1, pero una base retira un H vecino en vez de atacar al carbono: se forma un alqueno.',
  },
  steps: [
    {
      t: 0.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.02,
      label: { en: 'Reactant', es: 'Reactivo' },
      desc: {
        en: 'The same substrate as in SN1: tert-butyl bromide. The difference between E1 and SN1 is not the reactant, but what the base/nucleophile does in the second step.',
        es: 'El mismo sustrato que en SN1: bromuro de terc-butilo. La diferencia entre E1 y SN1 no está en el reactivo, sino en qué hace la base/nucleófilo en el segundo paso.',
      },
    },
    {
      t: 0.1,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.19,
      label: { en: 'Ionization', es: 'Ionización' },
      desc: {
        en: 'Same as SN1: the C–Br bond breaks heterolytically and bromine leaves with its electron pair.',
        es: 'Igual que en SN1: el enlace C–Br se rompe heterolíticamente y el bromo se aleja con su par de electrones.',
      },
    },
    {
      t: 0.34,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.5,
      label: { en: 'Carbocation (intermediate)', es: 'Carbocatión (intermedio)' },
      desc: {
        en: 'The same intermediate as in SN1. From here the path forks: if something attacks the carbon, it is SN1; if a base removes a neighboring hydrogen, it is E1 — as in this animation.',
        es: 'El mismo intermediario que en SN1. A partir de aquí el camino se bifurca: si algo ataca al carbono, es SN1; si una base retira un hidrógeno vecino, es E1 — como en esta animación.',
      },
    },
    {
      t: 0.74,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.9,
      label: { en: 'Elimination', es: 'Eliminación' },
      desc: {
        en: 'A base removes a hydrogen from an adjacent (beta) carbon. The electrons from that C–H bond do not stay with the base: they become the new π bond with the central carbon.',
        es: 'Una base retira un hidrógeno de un carbono adyacente (beta). Los electrones de ese enlace C–H no se quedan con la base: pasan a formar el nuevo enlace π con el carbono central.',
      },
    },
    {
      t: 1.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 1.0,
      label: { en: 'Product', es: 'Producto' },
      desc: {
        en: '2-methylpropene (an alkene) forms along with the now-protonated base. The carbon that was a cation is planar again, but now because it is part of a double bond.',
        es: 'Se forma 2-metilpropeno (un alqueno) junto con la base ya protonada. El carbono que era catión vuelve a ser plano, pero ahora por formar parte de un doble enlace.',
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
      en: 'Competes with SN1 for the same carbocation: it all depends on whether B attacks the carbon or a neighboring H',
      es: 'Compite con SN1 por el mismo carbocatión: todo depende de si B ataca al carbono o a un H vecino',
    },
    visible: t > 0.4 && t < 0.92,
  }),
  extraLegend: [{ en: 'Empty p orbital (same intermediate as SN1)', es: 'Orbital p vacío (mismo intermedio que en SN1)' }],
  scheme: [
    { left: 1, right: 2 },
    { left: 3, right: 4 },
  ],
  MoleculeView,
};
