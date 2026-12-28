import type { Lang, LocalizedText, ReactionCategory } from '../engine/types';

export const CATEGORY_NAMES: Record<ReactionCategory, LocalizedText> = {
  substitution: { en: 'Substitution', es: 'Sustitución' },
  elimination: { en: 'Elimination', es: 'Eliminación' },
  addition: { en: 'Addition', es: 'Adición' },
  carbonyl: { en: 'Carbonyls and enolates', es: 'Carbonilos y enolatos' },
  aromatic: { en: 'Aromatic', es: 'Aromáticas' },
  pericyclic: { en: 'Pericyclic', es: 'Pericíclicas' },
  radical: { en: 'Radical', es: 'Radicalarias' },
};

export const CATEGORIES = Object.keys(CATEGORY_NAMES) as ReactionCategory[];

// Diccionario de textos fijos de la UI (todo lo que no es contenido propio
// de una reacción, que vive en LocalizedText dentro de cada módulo).
export const UI = {
  appName: { en: 'Mechanisms in Motion', es: 'Mecanismos en movimiento' },
  backButton: { en: 'All reactions', es: 'Todas las reacciones' },
  energyCoord: { en: 'Reaction coordinate', es: 'Coordenada de reacción' },
  energyReactants: { en: 'Reactants', es: 'Reactivos' },
  energyProducts: { en: 'Products', es: 'Productos' },
  homeTitle: { en: 'Choose a mechanism', es: 'Elige un mecanismo' },
  homeSub: { en: 'Curved arrows drawn step by step, with the energy diagram in sync.', es: 'Flechas curvas dibujadas paso a paso, con el diagrama de energía sincronizado.' },
  stepsTitle: { en: 'The mechanism, step by step', es: 'El mecanismo, paso a paso' },
  stepsHint: { en: 'Scroll or tap a step: the drawing follows. Or press play.', es: 'Desliza o toca un paso: el dibujo lo sigue. También puedes reproducirlo.' },
  modeAnim: { en: 'Animation', es: 'Animación' },
  modeScheme: { en: 'Scheme', es: 'Esquema' },
  modeQuiz: { en: 'Quiz', es: 'Quiz' },
  modeToggleTitle: { en: 'View', es: 'Vista' },
  exportSvgDone: { en: 'Saved', es: 'Guardado' },
  copyLink: { en: 'Copy link', es: 'Copiar enlace' },
  linkCopied: { en: 'Link copied', es: 'Enlace copiado' },
  copyLinkManual: { en: 'Copy this link:', es: 'Copia este enlace:' },
  openInEnlaceCraft: { en: 'Open in EnlaceCraft', es: 'Abrir en EnlaceCraft' },
  wholeMechanism: { en: 'Full mechanism', es: 'Mecanismo completo' },
  speedLabel: { en: 'Speed', es: 'Velocidad' },
  searchPlaceholder: { en: 'Search (e.g. anti, enolate)', es: 'Buscar (ej. anti, enolato)' },
  allCategories: { en: 'All', es: 'Todas' },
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
  schemeTitle: { en: 'Full mechanism', es: 'Mecanismo completo' },
  schemeHint: { en: 'Each drawing shows the arrows that lead to the next one.', es: 'Cada dibujo muestra las flechas que llevan al siguiente.' },
  prevStep: { en: 'Previous step', es: 'Paso anterior' },
  nextStep: { en: 'Next step', es: 'Paso siguiente' },
  prevStepHint: { en: 'Previous step (←)', es: 'Paso anterior (←)' },
  nextStepHint: { en: 'Next step (→)', es: 'Paso siguiente (→)' },
  playHint: { en: 'Play or pause (Space)', es: 'Reproducir o pausar (Espacio)' },
  sliderLabel: { en: 'Reaction progress', es: 'Avance de la reacción' },
  stepNavHint: {
    en: 'Keyboard: Space plays and pauses, ← and → move between steps.',
    es: 'Teclado: Espacio reproduce y pausa, ← y → cambian de paso.',
  },
  play: { en: 'Play', es: 'Reproducir' },
  pause: { en: 'Pause', es: 'Pausar' },
  reset: { en: 'Reset', es: 'Reiniciar' },
  themeSystem: { en: 'System theme', es: 'Tema del sistema' },
  themeLight: { en: 'Light theme', es: 'Tema claro' },
  themeDark: { en: 'Dark theme', es: 'Tema oscuro' },
  themeTitle: { en: 'Change theme (system → light → dark)', es: 'Cambiar tema (sistema → claro → oscuro)' },
  themeAria: { en: 'Current theme:', es: 'Tema actual:' },
  themeAriaClick: { en: 'Click to change.', es: 'Toca para cambiar.' },
  langToggleTitle: { en: 'Change language', es: 'Cambiar idioma' },
  legendArrow: { en: 'Electron pair moving', es: 'Par de electrones que se mueve' },
  legendHalf: { en: 'Single electron moving', es: 'Un electrón que se mueve' },
  legendPartial: { en: 'Bond forming or breaking', es: 'Enlace que se forma o se rompe' },
  pickReaction: { en: 'Reaction', es: 'Reacción' },
  prevReaction: { en: 'Previous reaction', es: 'Reacción anterior' },
  nextReaction: { en: 'Next reaction', es: 'Reacción siguiente' },
  showAll: { en: 'Show all', es: 'Mostrar todas' },
  exportSvgHint: { en: 'Download the figure of this step (SVG)', es: 'Descargar la figura de este paso (SVG)' },
  exportGifHint: { en: 'Download the whole animation (GIF)', es: 'Descargar la animación completa (GIF)' },
  exportGifFailed: { en: 'The GIF could not be created in this browser.', es: 'No se pudo crear el GIF en este navegador.' },
} as const;

export type UIKey = keyof typeof UI;

export function tr(key: UIKey, lang: Lang): string {
  return UI[key][lang];
}
