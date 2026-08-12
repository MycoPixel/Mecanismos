import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

export const e2: ReactionModule = {
  key: 'e2',
  tabLabel: { en: 'E2 · bimolecular elimination', es: 'E2 · eliminación bimolecular' },
  title: { en: 'Bimolecular elimination (E2)', es: 'Eliminación bimolecular (E2)' },
  equation:
    'CH<sub>3</sub>–CHBr–CH<sub>2</sub>–CH<sub>3</sub> + B<sup>–</sup> &nbsp;→&nbsp; CH<sub>3</sub>–CH=CH–CH<sub>3</sub> + B–H + Br<sup>–</sup>',
  summary: {
    en: 'A single concerted step: three arrows move at once, no carbocation. Requires an anti-periplanar C–H/C–Br arrangement.',
    es: 'Un solo paso concertado: tres flechas se mueven a la vez, sin carbocatión. Requiere disposición anti-periplanar C–H/C–Br.',
  },
  steps: [
    {
      t: 0.0,
      label: { en: 'Reactant — anti-periplanar geometry', es: 'Reactivo — geometría anti-periplanar' },
      desc: {
        en: '2-bromobutane. The α-carbon (Cα) carries Br; the neighboring β-carbon (Cβ) carries the H that will be removed. For E2 to proceed, the Cα–Br bond and the Cβ–Hβ bond must be anti-periplanar: on opposite sides of the Cα–Cβ bond (bold wedge = toward you, hashed wedge = away from you).',
        es: '2-bromobutano. El carbono alfa (Cα) lleva el Br; el carbono beta (Cβ) vecino lleva el H que se va a eliminar. Para que ocurra E2, el enlace Cα–Br y el enlace Cβ–Hβ deben ser anti-periplanares: en lados opuestos del enlace Cα–Cβ (cuña sólida = hacia el observador, cuña discontinua = hacia atrás).',
      },
    },
    {
      t: 0.22,
      label: { en: 'The base approaches Hβ', es: 'La base se aproxima al Hβ' },
      desc: {
        en: 'A strong base approaches the anti-periplanar β-hydrogen. Nothing has broken yet — the geometry is simply being set up so all three electron movements can happen together.',
        es: 'Una base fuerte se aproxima al hidrógeno beta anti-periplanar. Todavía no se rompe nada — la geometría solo se está preparando para que los tres movimientos de electrones ocurran juntos.',
      },
    },
    {
      t: 0.48,
      label: { en: 'Concerted step — three arrows at once', es: 'Paso concertado — tres flechas a la vez' },
      desc: {
        en: 'E2 is concerted: no carbocation forms. Three curved arrows appear simultaneously — (1) the base\u2019s lone pair attacks Hβ, (2) the Cβ–H electrons shift into the space between Cα and Cβ to become the new π bond, and (3) the Cα–Br electrons leave with the bromine. None of this happens in sequence.',
        es: 'E2 es concertado: no se forma ningún carbocatión. Tres flechas curvas aparecen al mismo tiempo — (1) el par libre de la base ataca al Hβ, (2) los electrones del enlace Cβ–H se desplazan hacia el espacio entre Cα y Cβ para formar el nuevo enlace π, y (3) los electrones del enlace Cα–Br se van junto con el bromo. Nada de esto ocurre en secuencia.',
      },
    },
    {
      t: 0.75,
      label: { en: 'Bonds finish breaking, π bond completes', es: 'Los enlaces terminan de romperse, se completa el π' },
      desc: {
        en: 'The C–H and C–Br σ bonds keep fading out exactly as the new C=C π bond keeps filling in — never a lone charged carbon in between. Br⁻ moves away and the base is becoming protonated.',
        es: 'Los enlaces σ C–H y C–Br se siguen desvaneciendo justo mientras el nuevo enlace π C=C se va completando — nunca hay un carbono cargado y solo en el medio. El Br⁻ se aleja y la base se está protonando.',
      },
    },
    {
      t: 1.0,
      label: { en: 'Products', es: 'Productos' },
      desc: {
        en: '2-butene forms (the C=C bond is complete), along with bromide ion and the protonated base (B–H) — the conjugate acid of the original base.',
        es: 'Se forma 2-buteno (el enlace C=C está completo), junto con el ion bromuro y la base ya protonada (B–H) — el ácido conjugado de la base original.',
      },
    },
  ],
  energy: {
    // Un único estado de transición: mecanismo concertado, sin intermediario.
    curve: (x) => 4 * x * (1 - x),
    peaks: [{ x: 0.5, label: { en: '‡', es: '‡' } }],
  },
  speed: (t) => (t > 0.36 && t < 0.62 ? 0.28 : 1),
  badge: (t) => ({
    text: {
      en: 'Concerted: all three arrows happen at once — no carbocation intermediate',
      es: 'Concertado: las tres flechas ocurren a la vez — sin intermediario carbocatiónico',
    },
    visible: t > 0.36 && t < 0.78,
  }),
  extraLegend: [
    {
      en: 'Wedge/hash bonds: anti-periplanar arrangement required for E2',
      es: 'Cuñas sólida/discontinua: disposición anti-periplanar que exige E2',
    },
  ],
  MoleculeView,
};
