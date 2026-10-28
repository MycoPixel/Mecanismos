import type { ReactionModule } from '../../engine/types';
import { profileCurve } from '../../engine/math';
import { MoleculeView } from './MoleculeView';

// Perfil de energía construido por tramos entre puntos de control, con
// smoothstep entre ellos. Se usa `profileCurve` (compartido con el resto de los
// mecanismos de dos barreras) en vez de sumar gaussianas porque la caída lineal
// arrastraba los ápices hacia la izquierda y además abría un valle espurio muy
// cerca de t=0. Con los tramos, cada extremo cae exactamente donde lo declaramos
// en `peaks`, así las etiquetas quedan alineadas.
//
// La forma cuenta la historia real de la reacción: la adición nucleofílica tiene
// una barrera notable pero el alcóxido queda MUY por debajo de los reactivos (se
// acaba de formar un enlace C–C y de romper un π C=O, y la carga negativa está en
// un oxígeno electronegativo: es netamente exotérmica), el protón-magnetismo con
// agua es casi sin barrera, y el balance global es fuertemente exotérmico.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  [0.3, 0.55], //  estado de transición de la adición
  [0.66, -0.72], //  el alcóxido (intermediario real, un valle)
  [0.8, -0.6], //  protón-magnetismo: barrera minúscula
  [1.0, -1.05], //  alcohol + MgBrOH
];

const curve = profileCurve(PROFILE);

export const grignard: ReactionModule = {
  key: 'grignard',
  tabLabel: {
    en: 'Grignard · nucleophilic addition',
    es: 'Grignard · adición nucleofílica',
  },
  title: {
    en: 'Grignard addition to a carbonyl (C–Mg as a masked carbanion)',
    es: 'Adición de Grignard a un carbonilo (el enlace C–Mg como carbanión enmascarado)',
  },
  equation: {
    en: '(CH<sub>3</sub>)<sub>2</sub>C=O + CH<sub>3</sub>MgBr &nbsp;→&nbsp; (CH<sub>3</sub>)<sub>3</sub>C–O<sup>–</sup>MgBr<sup>+</sup> &nbsp;→&nbsp; <sub>H<sub>2</sub>O</sub>&nbsp;&nbsp; (CH<sub>3</sub>)<sub>3</sub>C–OH',
    es: '(CH<sub>3</sub>)<sub>2</sub>C=O + CH<sub>3</sub>MgBr &nbsp;→&nbsp; (CH<sub>3</sub>)<sub>3</sub>C–O<sup>–</sup>MgBr<sup>+</sup> &nbsp;→&nbsp; <sub>H<sub>2</sub>O</sub>&nbsp;&nbsp; (CH<sub>3</sub>)<sub>3</sub>C–OH',
  },
  summary: {
    en: 'A Grignard reagent delivers a carbon to the carbonyl carbon and the π electrons fall onto oxygen, giving a magnesium alkoxide. Nothing leaves the molecule — the alcohol only appears after the acidic workup protonates the alkoxide.',
    es: 'Un reactivo de Grignard entrega un carbono al carbono del carbonilo y los electrones π caen sobre el oxígeno, dando un alcóxido de magnesio. No sale nada de la molécula — el alcohol sólo aparece cuando el trabajo ácido protona el alcóxido.',
  },
  steps: [
    {
      t: 0.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.04,
      label: { en: 'Reactants', es: 'Reactivos' },
      desc: {
        en: 'Acetone and methylmagnesium bromide. The C–Mg bond is not a normal covalent bond: magnesium is far less electronegative than carbon, so the bond is strongly polarized, C δ− and Mg δ+. We draw it the ionic way — CH₃⁻ with a lone pair and a negative charge, and MgBr⁺ as the counterion. That carbanion-like carbon is a powerful nucleophile, which is exactly why Grignard reagents react with almost every carbonyl.',
        es: 'Acetona y bromuro de metilmagnesio. El enlace C–Mg no es un enlace covalente normal: el magnesio es mucho menos electronegativo que el carbono, así que el enlace está muy polarizado, C δ− y Mg δ+. Lo dibujamos de forma iónica — CH₃⁻ con un par libre y una carga negativa, y MgBr⁺ como contraión. Ese carbono tipo carbanión es un nucleófilo potente, y por eso los reactivos de Grignard reaccionan con casi cualquier carbonilo.',
      },
    },
    {
      t: 0.18,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.4,
      label: { en: 'The carbanion attacks the carbonyl carbon', es: 'El carbanión ataca al carbono del carbonilo' },
      desc: {
        en: 'The carbon of CH₃⁻ pushes its lone pair onto the carbonyl carbon, and it attacks roughly perpendicular to the C=O bond — from above and to one side, not straight down the oxygen. That approach angle matters: it is what sets the stereochemistry you get. Meanwhile the C=O π electrons must go somewhere, and they move onto the oxygen. Two arrows, one step — this is a concerted addition, not a substitution.',
        es: 'El carbono del CH₃⁻ empuja su par libre hacia el carbono del carbonilo, y ataca aproximadamente perpendicular al enlace C=O — desde arriba y por un lado, no en línea recta hacia el oxígeno. Ese ángulo de aproximación importa: es lo que fija la estereoquímica del producto. Mientras tanto los electrones π del C=O tienen que ir a algún lado, y pasan al oxígeno. Dos flechas, un solo paso — es una adición concertada, no una sustitución.',
      },
    },
    {
      t: 0.46,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.52,
      label: { en: 'Magnesium alkoxide intermediate', es: 'Intermediario alcóxido de magnesio' },
      desc: {
        en: 'The carbonyl carbon now has four bonds and is sp³: the π bond is gone and a new C–C bond has taken its place. Watch the oxygen as the charge bookkeeping runs — it started with two lone pairs, and the π pair it just received makes three, plus a formal negative charge. That charge on an electronegative atom is why this step is strongly exothermic. Crucially, nothing has left the molecule: this is an alkoxide, not an alcohol.',
        es: 'El carbono del carbonilo ahora tiene cuatro enlaces y es sp³: el enlace π desapareció y en su lugar hay un enlace C–C nuevo. Mirá el oxígeno mientras corre la contabilidad de cargas — empezó con dos pares libres, y el par π que acaba de recibir hace tres, más una carga negativa formal. Esa carga sobre un átomo electronegativo es la razón de que este paso sea fuertemente exotérmico. Lo importante: no salió nada de la molécula; esto es un alcóxido, no un alcohol.',
      },
    },
    {
      t: 0.64,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 0.84,
      label: { en: 'The alkoxide is protonated', es: 'El alcóxido se protona' },
      desc: {
        en: 'This is the workup, and it is a second concerted two-arrow step. A lone pair on the alkoxide oxygen grabs a hydrogen from water, and the electrons of that O–H bond fall back onto the water\'s oxygen. Watch what that does to the water: it had two hydrogens, and it gave one away, so it is no longer water but hydroxide — a third lone pair and a negative charge appear on it as the bond breaks. The alkoxide charge is cancelled at the same moment: the alcohol\'s oxygen is neutral and keeps just two lone pairs, because one of its three became the new O–H bond. This barrier is almost flat — proton transfer is far faster than the C–C bond-forming step.',
        es: 'Este es el trabajo final, y es un segundo paso concertado de dos flechas. Un par libre del oxígeno del alcóxido toma un hidrógeno del agua, y los electrones de ese enlace O–H vuelven al oxígeno del agua. Mirá lo que le pasa al agua: tenía dos hidrógenos y le dio uno, así que ya no es agua sino hidróxido — un tercer par libre y una carga negativa aparecen en ella mientras el enlace se rompe. La carga del alcóxido se cancela en el mismo instante: el oxígeno del alcohol es neutro y conserva sólo dos pares libres, porque uno de los tres se convirtió en el nuevo enlace O–H. Esta barrera es casi plana — la transferencia de protones es muchísimo más rápida que el paso que forma el enlace C–C.',
      },
    },
    {
      t: 1.0,
      // instante congelado para la figura del paso (ver ReactionStep.figureT)
      figureT: 1.0,
      label: { en: 'Products', es: 'Productos' },
      desc: {
        en: 'tert-Butanol, plus the hydroxide that pairs with the magnesium to give a magnesium salt in the aqueous layer. Note that all three substituents on the carbonyl carbon are now identical, so the tetrahedral intermediate was never stereogenic and there is no stereochemistry to report — with two different groups on the ketone, this same mechanism would hand back a racemic alcohol. In practice you would acidify with H₃O⁺ rather than plain water, but the step that matters is the same one drawn here: the alkoxide only becomes the alcohol when something donates it a proton.',
        es: 'tert-Butanol, más el hidróxido que se empareja con el magnesio para dar una sal de magnesio en la fase acuosa. Notá que los tres sustituyentes del carbono del carbonilo son ahora iguales, así que el intermediario tetraédrico nunca fue estereogénico y no hay estereoquímica que informar — con dos grupos distintos en la cetona, este mismo mecanismo devolvería un alcohol racémico. En la práctica se acidifica con H₃O⁺ en vez de agua sola, pero el paso que importa es el mismo que se dibuja acá: el alcóxido sólo se vuelve alcohol cuando algo le dona un protón.',
      },
    },
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.3, label: { en: '‡', es: '‡' } },
      { x: 0.66, label: { en: 'alkoxide', es: 'alcóxido' }, below: true },
      { x: 0.8, label: { en: 'H⁺ transfer', es: 'transferencia H⁺' } },
    ],
  },
  // Se frena durante las dos ventanas de flechas, que son lo que hay que mirar.
  speed: (t) => ((t > 0.15 && t < 0.42) || (t > 0.63 && t < 0.9) ? 0.3 : 1),
  badge: (t) => ({
    text: {
      en: 'No leaving group: nothing departs — the alkoxide only becomes the alcohol when it gets a proton',
      es: 'Sin grupo saliente: no sale nada — el alcóxido sólo se vuelve alcohol cuando recibe un protón',
    },
    visible: t > 0.44 && t < 0.8,
  }),
  // Reacción de adición: no hay grupo saliente, así que los tres ítems
  // universales (par del nucleófilo, par del grupo saliente, enlace σ)
  // mentirían. El bloque genérico se apaga con universalLegend: false.
  universalLegend: false,
  extraLegend: [
    {
      en: 'Carbanion-like carbon (polarized C–Mg bond)',
      es: 'Carbono tipo carbanión (enlace C–Mg polarizado)',
    },
    {
      en: 'Negative charge on oxygen — the alkoxide, before the workup',
      es: 'Carga negativa en el oxígeno: el alcóxido, antes del trabajo final',
    },
  ],
  scheme: [
    { left: 1, right: 2 },
    { left: 3, right: 4, note: { en: 'H₂O', es: 'H₂O' } },
  ],
  MoleculeView,
};