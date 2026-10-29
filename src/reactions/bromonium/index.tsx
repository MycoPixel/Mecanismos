import { profileCurve } from '../../engine/math';
import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

// Dos barreras con el ion bromonio como valle real. La primera barrera
// (formar el puente de tres centros) es la más alta; abrir el anillo es más
// fácil. El balance global es exotérmico: el π débil se cambia por dos enlaces
// C–Br, a costa del Br–Br que también se rompe.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  // Formar el puente: primera barrera, la más alta.
  [0.3, 0.9],
  // El ion bromonio: mínimo real, apenas por encima de los reactivos.
  [0.52, 0.32],
  // Abrir el anillo con el Br⁻: segunda barrera, más baja.
  [0.76, 0.62],
  // Productos exotérmicos.
  [1.0, -0.28],
];

const curve = profileCurve(PROFILE);

export const bromonium: ReactionModule = {
  key: 'bromonium',
  tabLabel: { en: 'Br₂ · halonium ion', es: 'Br₂ · ion bromonio' },
  title: {
    en: 'Halogenation of an alkene via the bromonium ion (anti addition)',
    es: 'Halogenación de un alqueno vía ion bromonio (adición anti)',
  },
  equation: {
    en: 'CH<sub>3</sub>–CH=CH<sub>2</sub> + Br–Br &nbsp;→&nbsp; <b>bromonium ion</b> &nbsp;→&nbsp; CH<sub>3</sub>–CHBr–CH<sub>2</sub>Br',
    es: 'CH<sub>3</sub>–CH=CH<sub>2</sub> + Br–Br &nbsp;→&nbsp; <b>ion bromonio</b> &nbsp;→&nbsp; CH<sub>3</sub>–CHBr–CH<sub>2</sub>Br',
  },
  summary: {
    en: 'The π bond and Br₂ form a three-membered bromonium ion — no free carbocation — and Br⁻ opens it from the backside: the two bromines end up anti.',
    es: 'El enlace π y el Br₂ forman un ion bromonio de tres miembros — sin carbocatión libre — y el Br⁻ lo abre por atrás: los dos bromos quedan anti.',
  },
  steps: [
    {
      t: 0.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.04,
      label: { en: 'Reactants', es: 'Reactivos' },
      desc: {
        en: 'Propene and molecular bromine. Br₂ is not polarized on its own — both atoms are identical — but the electron-rich π bond polarizes it as it approaches: the near bromine becomes electrophilic (Br δ+), the far one becomes the leaving Br δ−. The alkene supplies the nucleophilic electrons; the halogen supplies both the electrophile and, a moment later, the nucleophile.',
        es: 'Propeno y bromo molecular. El Br₂ no está polarizado por sí mismo — los dos átomos son iguales — pero el enlace π, rico en electrones, lo polariza al acercarse: el bromo cercano se vuelve electrófilo (Br δ+) y el lejano, el Br δ− que se va. El alqueno aporta los electrones nucleofílicos; el halógeno aporta tanto el electrófilo como, un momento después, el nucleófilo.',
      },
    },
    {
      t: 0.12,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.42,
      label: { en: 'Concerted addition: formation of the bromonium bridge', es: 'Adición concertada: formación del puente bromonio' },
      desc: {
        en: 'Three arrows, one concerted step: the alkene π pair attacks the near bromine, a lone pair from that same bromine simultaneously back-donates to the adjacent carbon to close the three-membered ring, and the Br–Br pair leaves with the far bromine as bromide (Br⁻). The back-donation delivers a stable cyclic bromonium bridge with two full covalent bonds, completely avoiding an open carbocation.',
        es: 'Tres flechas, un solo paso concertado: el par π del alqueno ataca al bromo cercano, un par solitario de ese mismo bromo ataca simultáneamente al carbono vecino para cerrar el anillo de tres miembros, y el par del enlace Br–Br se marcha con el bromo lejano como bromuro (Br⁻). Esta retrodonación genera un puente bromonio cíclico estable con dos enlaces covalentes completos, evitando un carbocatión abierto.',
      },
    },
    {
      t: 0.46,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.54,
      label: { en: 'Bromonium ion (intermediate)', es: 'Ion bromonio (intermedio)' },
      desc: {
        en: 'A three-membered ring: two carbons and a bromine bridge, with the formal positive charge on the bromine. Why a bridge instead of a planar carbocation like the HBr addition? Because a bromine with lone pairs sitting right next to a cation is too good an electron donor to waste: the bridge is more stable than the open cation, and it has a second consequence — it blocks one entire face of the alkene, which dictates the stereochemistry of the next step.',
        es: 'Un anillo de tres miembros: dos carbonos y un puente de bromo, con la carga formal positiva sobre el bromo. ¿Por qué un puente en vez de un carbocatión plano como en la adición de HBr? Porque un bromo con pares libres justo al lado de un catión es un donante demasiado bueno como para desperdiciarlo: el puente es más estable que el catión abierto, y tiene una segunda consecuencia — bloquea una cara entera del alqueno, lo que dicta la estereoquímica del paso siguiente.',
      },
    },
    {
      t: 0.6,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.88,
      label: { en: 'Backside attack: the ring opens anti', es: 'Ataque por atrás: el anillo se abre anti' },
      desc: {
        en: 'The Br⁻ from step one attacks a carbon from the face OPPOSITE the bridge — the only face the bridge leaves free — and the C–Br bond of the bridge breaks toward the bromine, neutralizing it. Two arrows, one concerted step, like an SN2 on a ring. (With an unsymmetrical alkene and a nucleophile different from Br⁻, the attack prefers the MORE substituted carbon, because that C–Br bond carries more carbocation character.)',
        es: 'El Br⁻ del paso uno ataca un carbono por la cara OPUESTA al puente — la única que el puente deja libre — y el enlace C–Br del puente se rompe hacia el bromo, neutralizándolo. Dos flechas, un solo paso concertado, como una SN2 sobre un anillo. (Con un alqueno no simétrico y un nucleófilo distinto del Br⁻, el ataque prefiere el carbono MÁS sustituido, porque ese enlace C–Br del puente tiene más carácter carbocatiónico.)',
      },
    },
    {
      t: 1.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 1.0,
      label: { en: 'Product', es: 'Producto' },
      desc: {
        en: '1,2-Dibromopropane, with the two bromines on OPPOSITE faces — anti addition. Compare with the HBr mechanism: there the carbocation was free and the second attack could come from anywhere; here the bridge locked one face shut, and that lock is why bromination of cycloalkenes gives exclusively trans diaxial-style products. No carbocation ever forms, so no rearrangements either.',
        es: '1,2-Dibromopropano, con los dos bromos en caras OPUESTAS — adición anti. Compará con el mecanismo de HBr: allá el carbocatión era libre y el segundo ataque podía venir de cualquier lado; acá el puente bloqueó una cara, y ese bloqueo es la razón de que la bromación de cicloalquenos dé exclusivamente productos trans. Nunca se forma un carbocatión, así que tampoco hay reacomodos.',
      },
    },
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.3, label: { en: '‡₁', es: '‡₁' } },
      { x: 0.52, label: { en: 'bromonium', es: 'bromonio' }, below: true },
      { x: 0.76, label: { en: '‡₂', es: '‡₂' } },
    ],
  },
  // Meseta lenta en las dos ventanas de flechas.
  speed: (t) => ((t > 0.12 && t < 0.42) || (t > 0.58 && t < 0.88) ? 0.3 : 1),
  badge: (t) => ({
    text:
      t < 0.58
        ? {
            en: 'Bromonium ion: the Br bridges both carbons — no free carbocation, no rearrangements',
            es: 'Ion bromonio: el Br puentea los dos carbonos — no hay carbocatión libre, no hay reacomodos',
          }
        : {
            en: 'Anti addition: the Br⁻ opens the ring from the face opposite the bridge',
            es: 'Adición anti: el Br⁻ abre el anillo por la cara opuesta al puente',
          },
    visible: t > 0.42 && t < 0.92,
  }),
  // Reacción de adición: los tres ítems universales mentirían.
  universalLegend: false,
  extraLegend: [
    {
      en: 'Electrons of the alkene π bond (they end up shared in the bridge)',
      es: 'Electrones del enlace π del alqueno (terminan compartidos en el puente)',
    },
    {
      en: 'Bromine bridge of the bromonium ion (formal +)',
      es: 'Puente de bromo del ion bromonio (+ formal)',
    },
    {
      en: 'Br⁻ released from Br–Br: it attacks in step two',
      es: 'Br⁻ liberado del Br–Br: ataca en el paso dos',
    },
  ],
  scheme: [
    { left: 1, right: 2 },
    { left: 3, right: 4 },
  ],
  MoleculeView,
};
