import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

export const e2: ReactionModule = {
  key: 'e2',
  tabLabel: { en: 'E2 · bimolecular elimination', es: 'E2 · eliminación bimolecular' },
  title: { en: 'Bimolecular elimination (E2)', es: 'Eliminación bimolecular (E2)' },
  equation: {
    // sin intermediario: la notación es idéntica en ambos idiomas
    en: '(CH<sub>3</sub>)<sub>3</sub>C–Br + B<sup>–</sup> &nbsp;→&nbsp; (CH<sub>3</sub>)<sub>2</sub>C=CH<sub>2</sub> + B–H + Br<sup>–</sup>',
    es: '(CH<sub>3</sub>)<sub>3</sub>C–Br + B<sup>–</sup> &nbsp;→&nbsp; (CH<sub>3</sub>)<sub>2</sub>C=CH<sub>2</sub> + B–H + Br<sup>–</sup>',
  },
  summary: {
    en: 'The same substrate as E1, but everything happens in one concerted step: three arrows at once, no carbocation.',
    es: 'El mismo sustrato que E1, pero todo ocurre en un solo paso concertado: tres flechas a la vez, sin carbocatión.',
  },
  steps: [
    {
      t: 0.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.0,
      label: { en: 'Reactant', es: 'Reactivo' },
      desc: {
        en: 'Tert-butyl bromide. The central carbon (Cα) carries Br; the neighboring carbon (Cβ) carries a hydrogen that a base can remove. For E2 to work, the molecule needs to rotate into a conformation where that Cβ–H bond lines up opposite the Cα–Br bond (anti-periplanar) — free rotation around the C–C bond makes that easy here.',
        es: 'Bromuro de terc-butilo. El carbono central (Cα) lleva el Br; el carbono vecino (Cβ) lleva un hidrógeno que una base puede retirar. Para que ocurra E2, la molécula necesita rotar hasta una conformación donde ese enlace Cβ–H quede opuesto al enlace Cα–Br (anti-periplanar) — la rotación libre alrededor del enlace C–C lo permite fácilmente acá.',
      },
    },
    {
      t: 0.18,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.3,
      label: { en: 'The base approaches Hβ', es: 'La base se aproxima al Hβ' },
      desc: {
        en: 'A strong base approaches the β-hydrogen. Nothing has broken yet — unlike SN1/E1, there is no ionization step first: Br is still fully bonded to Cα.',
        es: 'Una base fuerte se aproxima al hidrógeno beta. Todavía no se rompe nada — a diferencia de SN1/E1, acá no hay un paso de ionización primero: el Br sigue completamente unido al Cα.',
      },
    },
    {
      t: 0.4,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.56,
      label: { en: 'Concerted step — three arrows at once', es: 'Paso concertado — tres flechas a la vez' },
      desc: {
        en: 'E2 is concerted: no carbocation ever forms. Three curved arrows appear at the same time — (1) the base\u2019s lone pair attacks Hβ, (2) the Cβ–H electrons shift into the space between Cα and Cβ to become the new π bond, and (3) the Cα–Br electrons leave with the bromine. This is the key difference from E1, where the same overall change happens, but as two separate steps through a real carbocation intermediate.',
        es: 'E2 es concertado: nunca se forma un carbocatión. Tres flechas curvas aparecen al mismo tiempo — (1) el par libre de la base ataca al Hβ, (2) los electrones del enlace Cβ–H se desplazan hacia el espacio entre Cα y Cβ para formar el nuevo enlace π, y (3) los electrones del enlace Cα–Br se van junto con el bromo. Esta es la diferencia clave con E1, donde ocurre el mismo cambio general, pero en dos pasos separados a través de un carbocatión real.',
      },
    },
    {
      t: 0.66,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.85,
      label: { en: 'Bonds finish breaking, π bond completes', es: 'Los enlaces terminan de romperse, se completa el π' },
      desc: {
        en: 'The C–H and C–Br σ bonds keep fading out exactly as the new C=C π bond fills in — never a charged carbon sitting alone in between. Br⁻ moves away and the base is becoming protonated.',
        es: 'Los enlaces σ C–H y C–Br se siguen desvaneciendo justo mientras el nuevo enlace π C=C se va completando — nunca hay un carbono cargado y solo en el medio. El Br⁻ se aleja y la base se está protonando.',
      },
    },
    {
      t: 1.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 1.0,
      label: { en: 'Products', es: 'Productos' },
      desc: {
        en: '2-methylpropene forms (the C=C bond is complete), along with bromide ion and the protonated base (B–H) — the conjugate acid of the original base.',
        es: 'Se forma 2-metilpropeno (el enlace C=C está completo), junto con el ion bromuro y la base ya protonada (B–H) — el ácido conjugado de la base original.',
      },
    },
  ],
  energy: {
    // Un único estado de transición: mecanismo concertado, sin intermediario.
    curve: (x) => 4 * x * (1 - x),
    peaks: [{ x: 0.5, label: { en: '‡', es: '‡' } }],
  },
  speed: (t) => (t > 0.36 && t < 0.6 ? 0.28 : 1),
  badge: (t) => ({
    text: {
      en: 'Concerted: all three arrows happen at once — no carbocation intermediate',
      es: 'Concertado: las tres flechas ocurren a la vez — sin intermediario carbocatiónico',
    },
    visible: t > 0.36 && t < 0.76,
  }),
  scheme: [
    { left: 2, right: 4 },
  ],
  MoleculeView,
};
