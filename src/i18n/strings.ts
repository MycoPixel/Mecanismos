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
  stepPrefix: { en: 'Step', es: 'Paso' },
  stepOf: { en: 'of', es: 'de' },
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
