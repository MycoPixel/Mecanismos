import type { ReactionModule } from '../../engine/types';
import { profileCurve } from '../../engine/math';
import { MoleculeView } from './MoleculeView';

// La primera barrera es bajísima: la desprotonación de un protón ácido es un
// equilibrio rápido y favorable, y por eso el enolato queda POR DEBAJO de los
// reactivos. La segunda es enorme, porque el anión tiene que expulsar al bromo
// desde una posición mala. Esa diferencia entre las dos barreras es la firma
// energética del E1cb. Los productos quedan todavía más abajo: se gana la
// conjugación de la enona y un Br⁻ estable.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  [0.26, 0.22], // ‡₁ — desprotonación: barrera chica
  [0.54, -0.05], // enolato: mínimo real, por debajo de los reactivos
  [0.8, 0.9], // ‡₂ — la barrera enorme, el paso lento y controlante
  [1.0, -0.12], // enona + Br⁻
];

const curve = profileCurve(PROFILE);

export const e1cb: ReactionModule = {
  key: 'e1cb',
  tabLabel: { en: 'E1cb · conjugate base', es: 'E1cb · base conjugada' },
  title: {
    en: 'Unimolecular elimination via a conjugate base (E1cb)',
    es: 'Eliminación unimolecular vía base conjugada (E1cb)',
  },
  equation: {
    en: 'CH<sub>3</sub>COCH<sub>2</sub>CH<sub>2</sub>Br + B<sup>–</sup> &nbsp;→&nbsp; <b>enolate</b> &nbsp;→&nbsp; CH<sub>3</sub>COCH=CH<sub>2</sub> + B–H + Br<sup>–</sup>',
    es: 'CH<sub>3</sub>COCH<sub>2</sub>CH<sub>2</sub>Br + B<sup>–</sup> &nbsp;→&nbsp; <b>enolato</b> &nbsp;→&nbsp; CH<sub>3</sub>COCH=CH<sub>2</sub> + B–H + Br<sup>–</sup>',
  },
  summary: {
    en: 'One hydrogen here is not an ordinary C–H: the one on the carbon next to the carbonyl. It is acidic, and the enolate it leaves behind is resonance-stabilized, so the base takes it first and only then does the bromide go. That reversed order is what E1cb means.',
    es: 'Un hidrógeno de esta molécula no es un C–H cualquiera: el del carbono junto al carbonilo. Es ácido, y el enolato que deja está estabilizado por resonancia, así que la base lo toma primero y sólo después se va el bromuro. Ese orden invertido es lo que significa E1cb.',
  },
  steps: [
    {
      t: 0.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.12,
      label: { en: 'Reactant', es: 'Reactivo' },
      desc: {
        en: '4-Bromobutan-2-one and a base. Two routes look possible and both would give the same alkene. E1 would need a carbocation on the carbon bearing the bromine — it is primary, so no carbocation forms there. E2 would work, but it would have to pull an ordinary β-hydrogen. The catch is that one β-hydrogen here is not ordinary: it is α to the carbonyl, so it is far more acidic than a typical alkyl C–H.',
        es: '4-Bromobutan-2-ona y una base. Hay dos rutas posibles y las dos darían el mismo alqueno. E1 necesitaría un carbocatión sobre el carbono que lleva el bromo — es primario, así que ahí no se forma carbocatión. E2 funcionaría, pero tendría que arrancar un β-hidrógeno corriente. La clave es que uno de esos β-hidrógenos no es corriente: está en α al carbonilo, así que es mucho más ácido que un C–H de alquilo típico.',
      },
    },
    {
      t: 0.14,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.56,
      label: { en: 'The base takes the acidic H', es: 'La base toma el H ácido' },
      desc: {
        en: 'The base removes the hydrogen on the carbon next to the carbonyl. Watch where the electrons go: the pair in the C–H bond stays behind on that carbon, which is what leaves it carrying a negative charge — a lone pair and a minus sign on the same atom. That is not a carbocation; nothing positive ever appears here. Note also that this is the same hydrogen an E2 would have taken, but here it leaves in its own step, before anything else happens. Deprotonation of an acidic proton is fast and reversible.',
        es: 'La base quita el hidrógeno del carbono junto al carbonilo. Fijate dónde quedan los electrones: el par del enlace C–H se queda en ese carbono, y por eso queda con carga negativa — un par libre y un signo menos sobre el mismo átomo. Esto no es un carbocatión: acá nunca aparece nada positivo. Ojo también que es el mismo hidrógeno que habría arrancado un E2, pero acá sale en su propio paso, antes que cualquier otra cosa. La desprotonación de un protón ácido es rápida y reversible.',
      },
    },
    {
      t: 0.5,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.62,
      label: { en: 'Enolate intermediate', es: 'Intermediario enolato' },
      desc: {
        en: 'A real intermediate: a genuine minimum in the energy diagram, not just a transition state. The lone pair and the minus sign on the α-carbon are one resonance form of the enolate; the other spreads the same single negative charge onto the carbonyl oxygen. Only the carbanion form is drawn, because that is the one that explains the next arrow — drawing both forms at once would put two negative charges on one molecule. The charge does not disappear here, it is only shared.',
        es: 'Un intermediario real: un mínimo genuino en el diagrama de energía, no sólo un estado de transición. El par libre y el signo menos sobre el carbono α son una forma de resonancia del enolato; la otra reparte esa misma carga negativa única sobre el oxígeno del carbonilo. Sólo se dibuja la forma carbaniónica, porque es la que explica la flecha siguiente — dibujar las dos formas a la vez pondría dos cargas negativas en una misma molécula. La carga no desaparece acá, sólo se reparte.',
      },
    },
    {
      t: 0.74,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.9,
      label: { en: 'The bromide leaves', es: 'Sale el bromuro' },
      desc: {
        en: 'Now, and only now, does the leaving group go. The lone pair on the α-carbon pushes a π bond into the Cα–Cβ link while the C–Br bond breaks and both of its electrons go out with the bromine. Because the bond breaks from an anion rather than from a carbocation, this is the slow step — the rate-determining one — and step 1 stays reversible.',
        es: 'Ahora, y sólo ahora, se va el grupo saliente. El par libre del carbono α empuja un enlace π hacia el enlace Cα–Cβ mientras se rompe el enlace C–Br y sus dos electrones salen con el bromo. Como el enlace se rompe desde un anión y no desde un carbocatión, este es el paso lento — el controlante — y el primero sigue siendo reversible.',
      },
    },
    {
      t: 1.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 1.0,
      label: { en: 'Product', es: 'Producto' },
      desc: {
        en: 'Methyl vinyl ketone, a conjugated enone, plus Br⁻ and the protonated base. The new double bond is worth noting: losing the leaving group from the anion forms an enone, which is extra stabilization that a carbocation route could not have offered. One honest caveat: with a bromide, which is a good leaving group, E2 is a genuine competitor in the flask. E1cb is the pathway drawn because the α-proton is so much more acidic, and it is the unambiguous route whenever the leaving group is poor.',
        es: 'Vinilcetona de metilo, una enona conjugada, más Br⁻ y la base protonada. Vale la pena notar el nuevo doble enlace: perder el grupo saliente desde el anión forma una enona, que es una estabilización extra que una vía carbocatión no podía ofrecer. Una salvedad honesta: con un bromuro, que es buen grupo saliente, el E2 es un competidor real en el matrazón. Se dibuja la vía E1cb porque el protón α es muchísimo más ácido, y es la vía inequívoca cuando el grupo saliente es pobre.',
      },
    },
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.26, label: { en: '‡₁', es: '‡₁' } },
      { x: 0.8, label: { en: '‡₂', es: '‡₂' } },
      { x: 0.54, label: { en: 'enolate', es: 'enolato' }, below: true },
    ],
  },
  speed: (t) => (t > 0.1 && t < 0.5 ? 0.36 : t > 0.72 && t < 0.94 ? 0.3 : 1),
  badge: (t) => ({
    text: {
      en: 'Step 1 is fast and reversible; step 2 is slow and rate-determining',
      es: 'El paso 1 es rápido y reversible; el paso 2 es lento y controlante',
    },
    visible: t > 0.46 && t < 0.76,
  }),
  extraLegend: [
    { en: 'Enolate: one negative charge, shared between the α-carbon and the carbonyl oxygen', es: 'Enolato: una sola carga negativa, repartida entre el carbono α y el oxígeno del carbonilo' },
  ],
  scheme: [
    { left: 1, right: 2 },
    { left: 3, right: 4 },
  ],
  MoleculeView,
};