import { profileCurve } from '../../engine/math';
import type { ReactionModule } from '../../engine/types';
import { MoleculeView } from './MoleculeView';

// Cuatro barreras, tres valles reales. La adición es rápida; el paso lento es
// la deshidratación (protonar el OH y perder agua cuesta), que es donde la
// catálisis ácida hace su trabajo real: sin H⁺ el grupo saliente sería OH⁻,
// un pésimo grupo saliente en medio ácido. El ion iminio queda alto (perder
// agua es endergónico) pero la desprotonación final lo baja casi al nivel de
// los reactivos: la condensación es reversible, y sólo retirar el agua la
// lleva hasta el final — por eso las síntesis de iminas destilan o secan.
const PROFILE: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  [0.22, 0.75], // ‡1: ataque del N al carbonilo
  [0.34, 0.32], // tetraédrico O⁻/N⁺
  [0.48, 0.5], // ‡2: el protón salta del N⁺ al O⁻
  [0.62, 0.15], // carbinolamina
  [0.78, 0.88], // ‡3: protonación del OH + salida del agua (el paso lento)
  [0.87, 0.5], // ion iminio + agua
  [0.94, 0.62], // ‡4: desprotonación
  [1.0, -0.08], // imina + H3O⁺: apenas exergónica, reversible
];

const curve = profileCurve(PROFILE);

export const imina: ReactionModule = {
  key: 'imina',
  tabLabel: { en: 'Imine formation', es: 'Formación de iminas' },
  title: {
    en: 'Imine formation: aldehyde + primary amine (acid-catalyzed)',
    es: 'Formación de una imina: aldehído + amina primaria (catálisis ácida)',
  },
  equation: {
    en: 'CH<sub>3</sub>–CHO + CH<sub>3</sub>–NH<sub>2</sub> &nbsp;→&nbsp; <b>carbinolamine</b> &nbsp;→&nbsp; <b>iminium ion</b> &nbsp;→&nbsp; CH<sub>3</sub>–CH=N–CH<sub>3</sub> + H<sub>2</sub>O',
    es: 'CH<sub>3</sub>–CHO + CH<sub>3</sub>–NH<sub>2</sub> &nbsp;→&nbsp; <b>carbinolamina</b> &nbsp;→&nbsp; <b>ion iminio</b> &nbsp;→&nbsp; CH<sub>3</sub>–CH=N–CH<sub>3</sub> + H<sub>2</sub>O',
  },
  summary: {
    en: 'The amine adds to the carbonyl, protons shuffle to the right seats, and an acid-catalyzed dehydration leaves C=N. The same scaffold explains hydrazones, oximes and enamines.',
    es: 'La amina se suma al carbonilo, los protones se reacomodan y una deshidratación catalizada por ácido deja el C=N. El mismo andamiaje explica hidrazonas, oximas y enaminas.',
  },
  steps: [
    {
      t: 0.0,
      figureT: 0.02,
      label: { en: 'Reactants', es: 'Reactivos' },
      desc: {
        en: 'Acetaldehyde and methylamine. The amine nitrogen carries the lone pair that makes it a nucleophile, and the carbonyl carbon is the electrophile: the C=O π bond has already leaned its electrons toward oxygen, leaving the carbon hungry. Everything that follows is acid-base choreography around one addition, so watch the protons — the reaction runs only in a narrow pH window: too acidic and the amine is protonated (no lone pair, no attack), too basic and the OH that must leave stays a poor leaving group.',
        es: 'Acetaldehído y metilamina. El nitrógeno de la amina tiene el par libre que lo hace nucleófilo, y el carbono del carbonilo es el electrófilo: el enlace π del C=O ya inclinó sus electrones hacia el oxígeno y dejó al carbono con hambre. Todo lo que sigue es coreografía ácido–base alrededor de una adición, así que mirá los protones: la reacción sólo anda en una ventana estrecha de pH — demasiado ácido y la amina se protona (sin par libre no hay ataque), demasiado básico y el OH que tiene que salir sigue siendo un mal grupo saliente.',
      },
    },
    {
      t: 0.1,
      figureT: 0.34,
      label: { en: 'Nucleophilic attack', es: 'Ataque nucleofílico' },
      desc: {
        en: 'Two arrows, one step: the nitrogen lone pair bonds to the carbonyl carbon, and the π pair retires onto the oxygen. The tetrahedral intermediate is a zwitterion — O⁻ and N⁺ born in the same motion, charges that add to zero. This is exactly the first half of every carbonyl addition (Grignard, hydride, hydration): attack and π-break are one event, not two.',
        es: 'Dos flechas, un paso: el par libre del nitrógeno se enlaza al carbono del carbonilo y el par π se retira sobre el oxígeno. El intermediario tetraédrico es un zwitterion — O⁻ y N⁺ nacen en el mismo movimiento, cargas que suman cero. Es exactamente la primera mitad de toda adición a carbonilo (Grignard, hidruro, hidratación): el ataque y la rotura del π son un solo evento, no dos.',
      },
    },
    {
      t: 0.38,
      figureT: 0.57,
      label: { en: 'The protons rearrange', es: 'Los protones se reacomodan' },
      desc: {
        en: 'The alkoxide O⁻ is a strong base, and the nearest proton available is the one hanging on the N⁺ that just attacked. One arrow: the N–H bond pair travels to the oxygen. Both charges cancel in the same motion and the intermediate settles as a neutral carbinolamine — the alcohol-amine that every imine, oxime and hydrazone passes through. In water this shuttling is done by the solvent; drawing it intramolecularly just keeps the arrows on one molecule.',
        es: 'El alcóxido O⁻ es una base fuerte, y el protón más a mano es el que cuelga del N⁺ que recién atacó. Una flecha: el par del enlace N–H viaja hacia el oxígeno. Las dos cargas se cancelan en el mismo movimiento y el intermediario queda como carbinolamina neutra — el alcohol-amina por el que pasan todas las iminas, oximas e hidrazonas. En agua este lanzadera lo hace el solvente; dibujarlo intramolecular sólo mantiene las flechas sobre una molécula.',
      },
    },
    {
      t: 0.62,
      figureT: 0.86,
      label: { en: 'Protonation and loss of water', es: 'Protonación y salida del agua' },
      desc: {
        en: 'This is the acid catalysis doing real work. First the hydronium hands a proton to the OH — turning a bad leaving group into a superb one. Then two concerted arrows: the nitrogen lone pair builds the C=N π bond while the C–O bond breaks and the pair leaves with the water. The iminium ion is born charged, and the water that just left drifts away carrying its own pair. Notice the bookkeeping: the π of C=N comes from the N lone pair, not from anywhere else.',
        es: 'Acá la catálisis ácida hace trabajo de verdad. Primero el hidronio le entrega un protón al OH — convirtiendo un mal grupo saliente en uno excelente. Después dos flechas concertadas: el par libre del nitrógeno arma el π del C=N mientras el enlace C–O se rompe y el par se va con el agua. El ion iminio nace con carga, y el agua que recién salió se aleja llevándose su propio par. Fijate en la contabilidad: el π del C=N sale del par libre del N, no de otro lado.',
      },
    },
    {
      t: 0.9,
      figureT: 0.985,
      label: { en: 'Deprotonation: the imine', es: 'Desprotonación: la imina' },
      desc: {
        en: 'A water molecule takes the last proton off the iminium nitrogen. Two arrows: the base lone pair grabs the H, and the N–H pair falls back onto the nitrogen, neutralizing it. The base leaves as H₃O⁺ — the acid is regenerated, which is what "catalyzed" means: H⁺ is consumed in one step and reborn in the next. The product is the imine, C=N, the nitrogen cousin of the carbonyl.',
        es: 'Una molécula de agua le quita el último protón al nitrógeno del ion iminio. Dos flechas: el par libre de la base toma el H y el par del N–H cae de vuelta sobre el nitrógeno, neutralizándolo. La base se retira como H₃O⁺ — el ácido se regenera, que es justo lo que significa "catalizado": el H⁺ se consume en un paso y renace en el siguiente. El producto es la imina, C=N, la prima nitrogenada del carbonilo.',
      },
    },
    {
      t: 1.0,
      figureT: 1.0,
      label: { en: 'Product', es: 'Producto' },
      desc: {
        en: 'N-methyl ethanimine plus water. The net change: the C=O oxygen traded places with the N–H of the amine, and one H₂O paid the bill. Because every step is reversible, the flask needs help — removing water (molecular sieves, azeotropic distillation) or using excess amine pushes the equilibrium to the right. Le Chatelier at the service of synthesis.',
        es: 'N-metil etanimina más agua. El cambio neto: el oxígeno del C=O cambió de lugar con el N–H de la amina, y un H₂O pagó la cuenta. Como todos los pasos son reversibles, el matraz necesita ayuda — retirar agua (tamices moleculares, destilación azeotrópica) o usar amina en exceso empuja el equilibrio hacia la derecha. Le Chatelier al servicio de la síntesis.',
      },
    },
  ],
  energy: {
    curve,
    peaks: [
      { x: 0.22, label: { en: '‡₁', es: '‡₁' } },
      { x: 0.34, label: { en: 'zwitterion', es: 'zwitterion' }, below: true },
      { x: 0.48, label: { en: '‡₂', es: '‡₂' } },
      { x: 0.62, label: { en: 'carbinolamine', es: 'carbinolamina' }, below: true },
      { x: 0.78, label: { en: '‡₃', es: '‡₃' } },
      { x: 0.87, label: { en: 'iminium', es: 'ion iminio' }, below: true },
      { x: 0.94, label: { en: '‡₄', es: '‡₄' } },
    ],
  },
  // Mesetas lentas sobre las cuatro ventanas de flechas.
  speed: (t) => ((t > 0.1 && t < 0.34) || (t > 0.38 && t < 0.57) || (t > 0.58 && t < 0.86) || (t > 0.9 && t < 0.99) ? 0.3 : 1),
  badge: (t) => ({
    text: {
      en: 'Acid catalysis: protonating OH turns a poor leaving group into H₂O — but too much acid kills the nucleophile. The pH optimum is a compromise.',
      es: 'Catálisis ácida: protonar el OH convierte un mal grupo saliente en H₂O — pero demasiado ácido mata al nucleófilo. El pH óptimo es un compromiso.',
    },
    visible: t > 0.5 && t < 0.92,
  }),
  universalLegend: true,
  extraLegend: [
    {
      en: 'Lone pairs of the water shuttles (hydronium acid, water base)',
      es: 'Pares libres de las moléculas de agua (lanzadera de protones)',
    },
  ],
  scheme: [
    // los intermedios de esta reacción viven ENTRE pasos (no hay pasos-estado):
    // rightT apunta a cada instante limpio: tetraédrico (0.35), carbinolamina
    // (0.57), ion iminio + agua (0.9), imina final (paso 5)
    { left: 1, rightT: 0.35 },
    { left: 2, rightT: 0.57 },
    { left: 3, rightT: 0.9, note: { en: '–H₂O', es: '–H₂O' } },
    { left: 4, right: 5, note: { en: '–H⁺', es: '–H⁺' } },
  ],
  MoleculeView,
};
