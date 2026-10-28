import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

// SN2 tiene UN solo estado de transición y ningún intermediario: una única
// barrera. La curva es una campana levemente desplazada hacia abajo (formar
// C–O y romper C–Br deja el balance un poco por debajo de los reactivos:
// el enlace C–O es más fuerte que el C–Br). Acá sí alcanza con una gaussiana
// porque no hay valles intermedios que proteger.
const curve = (x: number) => 4 * x * (1 - x) - 0.15 * x;

export const sn2: ReactionModule = {
  key: 'sn2',
  tabLabel: { en: 'SN2 · backside attack', es: 'SN2 · ataque posterior' },
  title: {
    en: 'Bimolecular nucleophilic substitution (S<sub>N</sub>2)',
    es: 'Sustitución nucleofílica bimolecular (S<sub>N</sub>2)',
  },
  equation: {
    en: 'CH<sub>3</sub>–Br + HO<sup>–</sup> &nbsp;→&nbsp; <b>‡</b> &nbsp;→&nbsp; CH<sub>3</sub>–OH + Br<sup>–</sup>',
    es: 'CH<sub>3</sub>–Br + HO<sup>–</sup> &nbsp;→&nbsp; <b>‡</b> &nbsp;→&nbsp; CH<sub>3</sub>–OH + Br<sup>–</sup>',
  },
  summary: {
    en: 'One concerted step: the nucleophile attacks from the side opposite the leaving group and the carbon inverts like an umbrella.',
    es: 'Un solo paso concertado: el nucleófilo ataca por el lado opuesto al grupo saliente y el carbono se invierte como un paraguas.',
  },
  steps: [
    {
      t: 0.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.04,
      label: { en: 'Reactants', es: 'Reactivos' },
      desc: {
        en: 'Bromomethane and hydroxide. The carbon is electrophilic: bromine pulls electron density through the C–Br bond and leaves a partial positive charge behind. The hydroxide is drawn to that spot — but from the front the road is closed, because that side is exactly where the C–Br bond and its electron density sit.',
        es: 'Bromometano e hidróxido. El carbono es electrófilo: el bromo atrae densidad electrónica a través del enlace C–Br y deja atrás una carga parcial positiva. El hidróxido va hacia ese punto — pero de frente el camino está cerrado, porque ese lado es exactamente donde están el enlace C–Br y su densidad electrónica.',
      },
    },
    {
      t: 0.1,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.36,
      label: { en: 'Backside attack', es: 'Ataque por la cara posterior' },
      desc: {
        en: 'The hydroxide lone pair attacks from the side exactly opposite to the bromine, 180° away, aiming into the empty back lobe of the σ* antibonding orbital of the C–Br bond. Attacking from the back is not a stylistic choice: it is the only orbital available, and it is also why tertiary substrates cannot do SN2 — the backside is blocked by the methyl groups.',
        es: 'El par libre del hidróxido ataca desde el lado exactamente opuesto al bromo, a 180°, apuntando al lóbulo trasero vacío del orbital antienlazante σ* del enlace C–Br. Atacar por atrás no es una decisión estética: es el único orbital disponible, y es también la razón de que los sustratos terciarios no puedan hacer SN2 — la cara posterior está bloqueada por los grupos metilo.',
      },
    },
    {
      t: 0.42,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.52,
      label: { en: 'Transition state', es: 'Estado de transición' },
      desc: {
        en: 'One maximum, no intermediate. At the top of the barrier the carbon has three full bonds to its hydrogens plus two partial bonds — to the oxygen that is arriving and to the bromine that is leaving — both drawn dashed. The whole umbrella of hydrogens is half-flipped. This state exists for a femtosecond and can never be isolated: it is a saddle point on the energy surface, not a molecule.',
        es: 'Un máximo, sin intermediario. En el cima de la barrera el carbono tiene tres enlaces completos con sus hidrógenos y dos enlaces parciales — con el oxígeno que llega y con el bromo que se va — ambos punteados. Todo el paraguas de hidrógenos está a medio voltear. Este estado existe durante un femtosegundo y jamás se puede aislar: es un punto de silla de la superficie de energía, no una molécula.',
      },
    },
    {
      t: 0.66,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.9,
      label: { en: 'Walden inversion', es: 'Inversión de Walden' },
      desc: {
        en: 'The C–O bond finishes forming exactly as the C–Br bond finishes breaking — in the same concerted event, with no carbocation in between. The three hydrogens flip all the way over, like an umbrella inverting in the wind. If the carbon were a stereocenter, this flip would hand back the product with the opposite configuration, R to S or S to R.',
        es: 'El enlace C–O termina de formarse exactamente cuando el enlace C–Br termina de romperse — en el mismo evento concertado, sin carbocatión de por medio. Los tres hidrógenos se voltean por completo, como un paraguas que se invierte con el viento. Si el carbono fuera un centro estereogénico, ese volteo devolvería el producto con la configuración opuesta, de R a S o de S a R.',
      },
    },
    {
      t: 1.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 1.0,
      label: { en: 'Product', es: 'Producto' },
      desc: {
        en: 'Methanol and bromide. The kinetics say it all: the rate depends on BOTH species, rate = k[CH₃Br][HO⁻], because the slow step is the single event in which both molecules participate — that is the "2" in SN2. Watch the energy diagram: one single barrier, the signature of a concerted mechanism.',
        es: 'Metanol y bromuro. La cinética lo dice todo: la velocidad depende de AMBAS especies, v = k[CH₃Br][HO⁻], porque el paso lento es el único evento en el que participan las dos moléculas — ese es el "2" de SN2. Mirá el diagrama de energía: una sola barrera, la firma de un mecanismo concertado.',
      },
    },
  ],
  energy: {
    curve,
    peaks: [{ x: 0.5, label: { en: '‡', es: '‡' } }],
  },
  // Se frena al cruzar el estado de transición, que es lo único que hay que mirar.
  speed: (t) => (t > 0.32 && t < 0.64 ? 0.32 : 1),
  badge: (t) => ({
    text: {
      en: 'Backside attack → Walden inversion: the product comes out with the configuration flipped',
      es: 'Ataque por la cara posterior → inversión de Walden: el producto sale con la configuración volteada',
    },
    visible: t > 0.2 && t < 0.85,
  }),
  scheme: [
    { left: 1, right: 2 },
    { left: 3, right: 4 },
  ],
  MoleculeView,
};
