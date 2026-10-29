import type { Lang } from '../engine/types';

// Diccionario de textos fijos de la UI (todo lo que no es contenido propio
// de una reacción, que vive en LocalizedText dentro de cada módulo).
export const UI = {
  appName: { en: 'Mechanisms in Motion', es: 'Mecanismos en movimiento' },
  backButton: { en: '← Choose another reaction', es: '← Elegir otra reacción' },
  energyCoord: { en: 'Reaction coordinate', es: 'Coordenada de reacción' },
  energyReactants: { en: 'Reactants', es: 'Reactivos' },
  energyProducts: { en: 'Products', es: 'Productos' },
  legendNucleophile: { en: 'Electron pair of the nucleophile/base', es: 'Par electrónico del nucleófilo/base' },
  legendLeaving: { en: 'Electron pair of the leaving group', es: 'Par electrónico del grupo saliente' },
  legendSigma: { en: 'σ bond', es: 'Enlace σ' },
  homeTitle: { en: 'Choose a mechanism', es: 'Elige un mecanismo' },
  homeSub: {
    en: 'Step-by-step electron-pushing arrow animations, with a synchronized energy diagram.',
    es: 'Animaciones paso a paso de flechas de electrones, con diagrama de energía sincronizado.',
  },
  stepsTitle: { en: 'The mechanism, step by step', es: 'El mecanismo, paso a paso' },
  stepsHint: {
    en: 'Scroll down to read through the reaction — the animation follows you. Or press play and read along.',
    es: 'Scrolleá para recorrer la reacción — la animación te sigue. O presioná reproducir y leé junto con ella.',
  },
  stepFigureLabel: { en: 'Structure with curved arrows', es: 'Estructura con flechas curvas' },
  modeAnim: { en: '⚡ Simulation', es: '⚡ Simulación' },
  modeScheme: { en: '📖 Book scheme', es: '📖 Esquema de libro' },
  modeQuiz: { en: '🎯 Concept Quiz', es: '🎯 Quiz conceptual' },
  modeToggleTitle: {
    en: 'Same mechanism: animated simulation, full textbook scheme, or concept quiz',
    es: 'Mismo mecanismo: simulación animada, esquema completo de libro o quiz conceptual',
  },
  exportSvg: { en: '💾 Save SVG figure', es: '💾 Guardar figura SVG' },
  exportSvgDone: { en: '✓ SVG saved', es: '✓ SVG guardado' },
  speedLabel: { en: 'Speed:', es: 'Velocidad:' },
  searchPlaceholder: { en: 'Search mechanism, concept (e.g. anti, carbocation, enolate)...', es: 'Buscar mecanismo, concepto (ej. anti, carbocatión, enolato)...' },
  allCategories: { en: 'All categories', es: 'Todas las familias' },
  catSubstitution: { en: 'Substitution (SN1, SN2, SNAr)', es: 'Sustitución (SN1, SN2, SNAr)' },
  catElimination: { en: 'Elimination (E1, E2, E1cB)', es: 'Eliminación (E1, E2, E1cb)' },
  catAddition: { en: 'Addition (HBr, Br₂, Grignard)', es: 'Adición (HBr, Br₂, Grignard)' },
  catCarbonyl: { en: 'Carbonyl & Enolates', es: 'Carbonilo y Enolatos' },
  catAromatic: { en: 'Aromatic (EAS)', es: 'Aromáticas (SEAr)' },
  catPericyclic: { en: 'Pericyclic (Diels–Alder)', es: 'Pericíclicas (Diels–Alder)' },
  catRadical: { en: 'Radical (Cl₂/hν)', es: 'Radicalaria (Cl₂/hν)' },
  quizTitle: { en: 'Concept check & mechanism mastery', es: 'Comprobación conceptual y práctica' },
  quizHint: {
    en: 'Test your understanding of orbital interactions, stereochemistry, and rate-determining steps.',
    es: 'Pon a prueba tu comprensión de orbitales, estereoquímica y pasos determinantes de la velocidad.',
  },
  quizCorrect: { en: 'Correct! Excellent chemical reasoning.', es: '¡Correcto! Excelente razonamiento químico.' },
  quizIncorrect: { en: 'Not quite. Check the orbital rationale below.', es: 'No exactamente. Consulta el fundamento a continuación.' },
  quizScore: { en: 'Score:', es: 'Puntaje:' },
  quizReset: { en: 'Retry quiz', es: 'Reintentar quiz' },
  noResults: { en: 'No mechanisms found matching your search.', es: 'No se encontraron mecanismos que coincidan con la búsqueda.' },
  schemeTitle: { en: 'The complete mechanism, as in a book', es: 'El mecanismo completo, como en un libro' },
  schemeHint: {
    en: 'Every step in sequence: curved arrows over the reacting structure (left) and the result of that step (right). Scroll to read the whole mechanism in one page.',
    es: 'Todos los pasos en secuencia: las flechas curvas sobre la estructura que reacciona (izquierda) y el resultado de ese paso (derecha). Scrolleá para leer el mecanismo entero en una página.',
  },
  schemeResultLabel: { en: 'Resulting structure', es: 'Estructura resultante' },
  prevStep: { en: '◀ Step', es: '◀ Paso' },
  nextStep: { en: 'Step ▶', es: 'Paso ▶' },
  prevStepHint: { en: 'Previous step (←)', es: 'Paso anterior (←)' },
  nextStepHint: { en: 'Next step (→)', es: 'Paso siguiente (→)' },
  playHint: { en: 'Play or pause (Space)', es: 'Reproducir o pausar (Espacio)' },
  sliderLabel: { en: 'Reaction progress', es: 'Avance de la reacción' },
  stepNavHint: {
    en: 'Keyboard: Space plays and pauses, ← and → move between steps.',
    es: 'Teclado: Espacio reproduce y pausa, ← y → cambian de paso.',
  },
  play: { en: '▶ Play', es: '▶ Reproducir' },
  pause: { en: '⏸ Pause', es: '⏸ Pausar' },
  reset: { en: 'Reset', es: 'Reiniciar' },
  themeSystem: { en: '🖥️ System', es: '🖥️ Sistema' },
  themeLight: { en: '☀️ Light', es: '☀️ Claro' },
  themeDark: { en: '🌙 Dark', es: '🌙 Oscuro' },
  themeTitle: { en: 'Change theme (system → light → dark)', es: 'Cambiar tema (sistema → claro → oscuro)' },
  themeAria: { en: 'Current theme:', es: 'Tema actual:' },
  themeAriaClick: { en: 'Click to change.', es: 'Click para cambiar.' },
  langToggleTitle: { en: 'Change language', es: 'Cambiar idioma' },
} as const;

export type UIKey = keyof typeof UI;

export function tr(key: UIKey, lang: Lang): string {
  return UI[key][lang];
}
