import { profileCurve } from '../../engine/math';
import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

// Una sola barrera, ancha y alta — el sello de las reacciones concertadas — y
// productos claramente exotérmicos: se rompen tres π y se forman dos σ y un π,
// y los σ nuevos (más fuertes que los π viejos) pagan el sobrecosto. La cima
// es un meseta: el estado de transición cíclico vive poco pero es una sola
// entidad, no dos pasos.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  [0.38, 1.0],
  [0.5, 1.02],
  [0.62, 1.0],
  [1.0, -0.45],
];

const curve = profileCurve(PROFILE);

export const dielsalder: ReactionModule = {
  key: 'dielsalder',
  tabLabel: { en: 'Diels–Alder', es: 'Diels–Alder' },
  title: {
    en: 'Diels–Alder [4+2] cycloaddition: butadiene + ethylene',
    es: 'Cicloadición [4+2] de Diels–Alder: butadieno + etileno',
  },
  equation: {
    en: 'CH<sub>2</sub>=CH–CH=CH<sub>2</sub> + CH<sub>2</sub>=CH<sub>2</sub> &nbsp;→&nbsp; <b>[cyclic ‡, 6 e<sup>−</sup>]</b> &nbsp;→&nbsp; cyclohexene',
    es: 'CH<sub>2</sub>=CH–CH=CH<sub>2</sub> + CH<sub>2</sub>=CH<sub>2</sub> &nbsp;→&nbsp; <b>[‡ cíclico, 6 e<sup>−</sup>]</b> &nbsp;→&nbsp; ciclohexeno',
  },
  summary: {
    en: 'The diene rotates to s-cis, both ends close σ bonds to the dienophile in one single concerted step, and one π survives inside the ring. No intermediate, no charges: six electrons in a cyclic transition state.',
    es: 'El dieno gira a s-cis, sus dos extremos cierran σ con el dienófilo en un solo paso concertado y un π sobrevive dentro del anillo. Sin intermedio y sin cargas: seis electrones en un estado de transición cíclico.',
  },
  steps: [
    {
      t: 0.0,
      figureT: 0.02,
      label: { en: 'Reactants: diene + dienophile', es: 'Reactivos: dieno + dienófilo' },
      desc: {
        en: 'Butadiene (the diene, 4 π electrons) and ethylene (the dienophile, 2 π electrons). There is no nucleophile or electrophile here — nobody attacks anybody. This is a pericyclic reaction: the electrons move in a closed loop, all six at once, and the only driving force is orbital overlap. Watch the name: [4+2] counts the π electrons each partner contributes.',
        es: 'Butadieno (el dieno, 4 electrones π) y etileno (el dienófilo, 2 electrones π). Acá no hay nucleófilo ni electrófilo — nadie ataca a nadie. Es una reacción pericíclica: los electrones se mueven en un circuito cerrado, los seis a la vez, y la única fuerza impulsora es el solapamiento de orbitales. Fijate en el nombre: [4+2] cuenta los electrones π que aporta cada socio.',
      },
    },
    {
      t: 0.12,
      figureT: 0.3,
      label: { en: 's-trans → s-cis: the diene prepares', es: 's-trans → s-cis: el dieno se prepara' },
      desc: {
        en: 'The diene first has to rotate around its central C–C single bond. In the relaxed s-trans shape the two chain ends point away from each other and can never reach the dienophile. Only the s-cis conformer — both ends on the same side — can close the ring. This is why acyclic dienes react slowly (they pay this conformational price) and why cyclic dienes like cyclopentadiene react absurdly fast: they are locked s-cis.',
        es: 'El dieno primero tiene que girar sobre su enlace simple C–C central. En la forma s-trans, relajada, los dos extremos apuntan para el lado opuesto y nunca alcanzan al dienófilo. Sólo el conformero s-cis — los dos extremos al mismo lado — puede cerrar el anillo. Por eso los dienos acíclicos reaccionan lento (pagan ese precio conformacional) y por eso dienos cíclicos como el ciclopentadieno reaccionan absurdamente rápido: están trabados s-cis.',
      },
    },
    {
      t: 0.34,
      figureT: 0.7,
      label: { en: 'Concerted: one cyclic transition state', es: 'Concertada: un solo ET cíclico' },
      desc: {
        en: 'Three arrows flowing in a continuous cyclic loop: the diene\'s left π bond reaches out to form the left σ bond (C1–C6), the dienophile\'s π bond attacks the right end to form the second σ bond (C5–C4), and the diene\'s right π bond shifts into the center to become the ring\'s new C=C double bond (C2=C3). All three events are one single concerted pericyclic event: six π electrons cycling in phase without intermediates or formal charges.',
        es: 'Tres flechas que fluyen en un circuito cíclico continuo: el enlace π izquierdo del dieno forma el nuevo enlace σ (C1–C6), el enlace π del dienófilo ataca el extremo derecho formando el segundo enlace σ (C5–C4), y el enlace π derecho del dieno se desplaza al centro convirtiéndose en el nuevo doble enlace C=C del anillo (C2=C3). Los tres movimientos ocurren en un único evento pericíclico concertado: seis electrones ciclando en fase sin intermedios ni cargas formales.',
      },
    },
    {
      t: 1.0,
      figureT: 1.0,
      label: { en: 'Product: cyclohexene', es: 'Producto: ciclohexeno' },
      desc: {
        en: 'Two σ bonds were born where two π bonds died, and one π was traded from the dienophile to the inside of the ring — the net trade is 3 π for 2 σ + 1 π, which is why the reaction is exothermic. The stereospecificity is the giveaway in real reactions: whatever cis/trans geometry the substituents had in the starting materials is preserved in the product, because in a single concerted step nothing ever has time to rotate.',
        es: 'Nacieron dos σ donde murieron dos π, y un π pasó del dienófilo al interior del anillo — el canje neto es 3 π por 2 σ + 1 π, y por eso la reacción es exotérmica. La esterioespecificidad es la prueba en reacciones reales: la geometría cis/trans de los sustituyentes de los reactivos se conserva en el producto, porque en un paso concertado nada tiene tiempo de rotar.',
      },
    },
  ],
  energy: {
    curve,
    peaks: [{ x: 0.5, label: { en: 'cyclic ‡ (6 e⁻)', es: '‡ cíclico (6 e⁻)' } }],
  },
  // Meseta lenta sobre la ventana concertada.
  speed: (t) => (t > 0.32 && t < 0.7 ? 0.35 : 1),
  badge: (t) => ({
    text: {
      en: 'Concerted: both σ bonds are born in the same transition state — bonds form top-to-top and bottom-to-bottom (suprafacial)',
      es: 'Concertada: los dos σ nacen en el mismo estado de transición — los enlaces cierran cara a cara (suprafacial)',
    },
    visible: t > 0.32 && t < 0.75,
  }),
  // No hay nucleófilo, ni base, ni grupo saliente: nada de la leyenda universal aplica.
  universalLegend: false,
  extraLegend: [
    {
      en: 'Diene π electrons (4): both chain ends close the new σ bonds',
      es: 'Electrones π del dieno (4): los dos extremos cierran los σ nuevos',
    },
    {
      en: 'Dienophile π electrons (2): they end up as the ring\'s surviving C=C',
      es: 'Electrones π del dienófilo (2): terminan siendo el C=C que sobrevive en el anillo',
    },
  ],
  scheme: [
    // la rotación s-trans→s-cis es puesta en escena, no química: fuera
    { left: 2, right: 3, note: { en: 'Δ (one step)', es: 'Δ (un paso)' } },
  ],
  MoleculeView,
};
