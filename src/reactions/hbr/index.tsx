import { profileCurve } from '../../engine/math';
import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

// Dos barreras y un valle real en el medio, igual que SN1: la protonación del
// alqueno es el paso lento (romper el π para formar un carbocatión cuesta) y
// el ataque del Br⁻ es rápido. El carbocatión queda POR ENCIMA de los
// reactivos — endergónico — y por debajo de las dos barreras: un mínimo real.
// Los productos quedan bastante por debajo: se rompió π(C=C) y σ(H–Br) pero se
// formaron σ(C–H) y σ(C–Br), y el C–Br nuevo compensa de sobra.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  // La protonación es el paso lento y determinante de velocidad.
  [0.28, 1.0],
  // El carbocatión secundario: mínimo real, por encima de los reactivos.
  [0.5, 0.45],
  // Segunda barrera, mucho más baja: el catión es muy reactivo.
  [0.76, 0.8],
  // Productos claramente exotérmicos.
  [1.0, -0.3],
];

const curve = profileCurve(PROFILE);

export const hbr: ReactionModule = {
  key: 'hbr',
  tabLabel: { en: 'HBr · electrophilic addition', es: 'HBr · adición electrófila' },
  title: {
    en: 'Electrophilic addition of HBr to an alkene (Markovnikov)',
    es: 'Adición electrófila de HBr a un alqueno (Markovnikov)',
  },
  equation: {
    en: 'CH<sub>3</sub>–CH=CH<sub>2</sub> + H–Br &nbsp;→&nbsp; <b>carbocation</b> &nbsp;→&nbsp; CH<sub>3</sub>–CHBr–CH<sub>3</sub>',
    es: 'CH<sub>3</sub>–CH=CH<sub>2</sub> + H–Br &nbsp;→&nbsp; <b>carbocatión</b> &nbsp;→&nbsp; CH<sub>3</sub>–CHBr–CH<sub>3</sub>',
  },
  summary: {
    en: 'The π bond grabs the proton of H–Br, a secondary carbocation forms, and the bromide closes the bond. Markovnikov falls out of carbocation stability.',
    es: 'El enlace π toma el protón del H–Br, se forma un carbocatión secundario y el bromuro completa el enlace. La regla de Markovnikov sale de la estabilidad del carbocatión.',
  },
  steps: [
    {
      t: 0.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.04,
      label: { en: 'Reactants', es: 'Reactivos' },
      desc: {
        en: 'Propene and hydrogen bromide. Here the roles are reversed compared to everything nucleophilic: the alkene π bond is the nucleophile, and the proton of H–Br — polarized H δ+ / Br δ− — is the electrophile. A π bond is much weaker than a σ bond, which is exactly why alkenes would rather trade it for two σ bonds.',
        es: 'Propeno y bromuro de hidrógeno. Acá los papeles se invierten respecto de todo lo nucleofílico: el enlace π del alqueno es el nucleófilo, y el protón del H–Br — polarizado H δ+ / Br δ− — es el electrófilo. Un enlace π es mucho más débil que un enlace σ, y por eso el alqueno prefiere cambiarlo por dos enlaces σ.',
      },
    },
    {
      t: 0.12,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.4,
      label: { en: 'The π bond grabs the proton', es: 'El enlace π toma el protón' },
      desc: {
        en: 'Two arrows, one concerted step: the π pair attacks the hydrogen, and the H–Br pair leaves with the bromine. The π electrons must land on a proton — the bare nucleus, no lone pairs to avoid — and they form the new C–H bond from whatever face the H–Br approached. There is no leaving group here: nothing is expelled from the alkene, the Br simply detaches as an ion.',
        es: 'Dos flechas, un solo paso concertado: el par π ataca al hidrógeno y el par del H–Br se va con el bromo. Los electrones π aterrizan sobre un protón — el núcleo desnudo, sin pares libres que estorben — y forman el nuevo enlace C–H por la cara por donde viniera el H–Br. Acá no hay grupo saliente: nada se expulsa del alqueno, el Br simplemente se despega como ion.',
      },
    },
    {
      t: 0.44,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.52,
      label: { en: 'Secondary carbocation (intermediate)', es: 'Carbocatión secundario (intermedio)' },
      desc: {
        en: 'The carbon that received the proton now has four bonds — it is saturated. The other alkene carbon is left with only three bonds: a planar sp² carbocation with an empty p orbital. Watch which carbon got the H: the one that already had more hydrogens. That is Markovnikov\'s rule, but the rule is just the shadow of the cause — protonating this end leaves the MORE substituted (secondary) cation, which is more stable than the primary one the opposite protonation would give.',
        es: 'El carbono que recibió el protón ahora tiene cuatro enlaces — está saturado. El otro carbono del alqueno queda con sólo tres: un carbocatión plano sp² con un orbital p vacío. Fijate qué carbono recibió el H: el que ya tenía más hidrógenos. Esa es la regla de Markovnikov, pero la regla es sólo la sombra de la causa — protonar este extremo deja el carbocatión MÁS sustituido (secundario), que es más estable que el primario que daría la protonación contraria.',
      },
    },
    {
      t: 0.6,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.88,
      label: { en: 'The bromide attacks', es: 'El bromuro ataca' },
      desc: {
        en: 'The Br⁻ generated in step one — the same bromine, now carrying the pair of the broken H–Br bond — attacks the empty p orbital of the carbocation from either face. Mechanistically this second step is identical to the attack in SN1: a nucleophile filling an empty p orbital on a planar cation. With a symmetric alkene it does not matter which face; with a prochiral one, this attack is what hands back a racemic mixture.',
        es: 'El Br⁻ generado en el paso uno — el mismo bromo, ahora con el par del enlace H–Br roto — ataca el orbital p vacío del carbocatión por cualquiera de las dos caras. Mecánicamente este segundo paso es idéntico al ataque de SN1: un nucleófilo llenando un orbital p vacío de un catión plano. Con un alqueno simétrico da igual la cara; con uno proquiral, este ataque es lo que devuelve una mezcla racémica.',
      },
    },
    {
      t: 1.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 1.0,
      label: { en: 'Product', es: 'Producto' },
      desc: {
        en: '2-Bromopropane. The π bond was traded for two σ bonds — C–H and C–Br — which is why the reaction is strongly exothermic. Notice what this mechanism is NOT: there was no concerted substitution like SN2, and no rearrangement-prone bridge like halogenation with Br₂; just protonation, a honest carbocation, and an attack.',
        es: '2-Bromopropano. El enlace π se cambió por dos enlaces σ — C–H y C–Br — y por eso la reacción es claramente exotérmica. Fijate lo que este mecanismo NO es: no hay sustitución concertada tipo SN2 ni puente propenso a reacomodos como en la halogenación con Br₂; sólo protonación, un carbocatión honesto y un ataque.',
      },
    },
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.28, label: { en: '‡₁', es: '‡₁' } },
      { x: 0.5, label: { en: 'carbocation', es: 'carbocatión' }, below: true },
      { x: 0.76, label: { en: '‡₂', es: '‡₂' } },
    ],
  },
  // Meseta lenta sobre las dos ventanas de flechas: la protonación (que hay
  // que mirar con lupa) y el ataque del Br⁻.
  speed: (t) => ((t > 0.12 && t < 0.4) || (t > 0.58 && t < 0.88) ? 0.3 : 1),
  badge: (t) => ({
    text: {
      en: 'Markovnikov: the H goes to the carbon that already had more hydrogens → the more substituted (more stable) carbocation',
      es: 'Markovnikov: el H va al carbono que ya tenía más hidrógenos → el carbocatión más sustituido (más estable)',
    },
    visible: t > 0.4 && t < 0.9,
  }),
  // Reacción de adición: no hay grupo saliente, así que los tres ítems
  // universales mentirían (igual que en Grignard).
  universalLegend: false,
  extraLegend: [
    {
      en: 'Electrons of the alkene π bond (the nucleophile)',
      es: 'Electrones del enlace π del alqueno (el nucleófilo)',
    },
    {
      en: 'Pair of the breaking H–Br bond → Br⁻ attacks in step two',
      es: 'Par del enlace H–Br que se rompe → el Br⁻ ataca en el paso dos',
    },
    {
      en: 'Empty p orbital of the carbocation',
      es: 'Orbital p vacío del carbocatión',
    },
  ],
  scheme: [
    { left: 1, right: 2 },
    { left: 3, right: 4 },
  ],
  MoleculeView,
};
