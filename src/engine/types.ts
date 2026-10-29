import type { ComponentType } from 'react';

/** Idiomas soportados por la UI y por el contenido de cada reacción. */
export type Lang = 'en' | 'es';

/** Texto con una versión por idioma. Se indexa como `texto[lang]`. */
export type LocalizedText = Record<Lang, string>;

/** Categorías químicas de reacciones. */
export type ReactionCategory =
  | 'substitution'
  | 'elimination'
  | 'addition'
  | 'carbonyl'
  | 'aromatic'
  | 'pericyclic'
  | 'radical';

export interface QuizOption {
  text: LocalizedText;
  correct: boolean;
}

export interface QuizQuestion {
  question: LocalizedText;
  options: QuizOption[];
  explanation: LocalizedText;
}

/** Un paso nombrado en la línea de tiempo de la reacción (0 a 1). */
export interface ReactionStep {
  /** Instante en que el paso se vuelve el activo durante la reproducción. */
  t: number;
  /**
   * Instante que se congela para la FIGURA del paso (la de estilo libro, con la
   * estructura y las flechas de este paso ya dibujadas).
   *
   * No suele ser el mismo que `t`: el paso arranca cuando la flecha empieza a
   * dibujarse, y la figura tiene que mostrarla terminada. Ej. en SN2 el paso 2
   * arranca en t=0.10 con la flecha del ataque recién empezando, pero su figura
   * se congela en t=0.36, con la flecha completa y el enlace C–Br ya punteado.
   */
  figureT: number;
  label: LocalizedText;
  desc: LocalizedText;
}

/** Un pico o valle a etiquetar en el diagrama de energía. */
export interface EnergyPeak {
  x: number;
  label: LocalizedText;
  /** Si es true, la etiqueta se dibuja debajo del punto (útil para valles/intermedios). */
  below?: boolean;
}

export interface EnergyProfile {
  /**
   * Energía en función de la coordenada de reacción x ∈ [0,1], en unidades
   * arbitrarias. El diagrama escala automáticamente el rango vertical, así que
   * la curva puede devolver valores negativos: eso es lo que representa una
   * reacción exotérmica, con los productos por debajo de los reactivos.
   *
   *   endotérmica   curve = (x) => 4 * x * (1 - x) + 0.4 * x
   *   isoenergética curve = (x) => 4 * x * (1 - x)
   *   exotérmica    curve = (x) => 4 * x * (1 - x) - 0.5 * x
   *
   * El 0 es el nivel de referencia de los reactivos: el eje horizontal del
   * diagrama se dibuja ahí.
   */
  curve: (x: number) => number;
  peaks: EnergyPeak[];
}

/**
 * Una fila del esquema de libro (BookScheme): un paso con flechas a la
 * izquierda y el estado resultante, limpio, a la derecha.
 *
 * `left` y `right` son ÍNDICES dentro de `steps`, no instantes: así el esquema
 * se mantiene correcto aunque se retoque la coreografía (los `figureT`). El
 * panel izquierdo se congela en `steps[left].figureT` (flechas completas) y el
 * derecho en `steps[right].figureT` (estado asentado; el contexto HideArrows
 * apaga las flechas que ese instante pudiera tener).
 */
export interface SchemeRow {
  /** Índice del paso con flechas (panel izquierdo). */
  left: number;
  /** Índice del paso-estado resultante (panel derecho). Si falta, t = 1. */
  right?: number;
  /**
   * Instante explícito para el panel derecho, para los casos en que ningún
   * paso-estado captura el intermedio (ej. michael: el enolato post-ataque
   * vive entre dos pasos). Gana contra `right`.
   */
  rightT?: number;
  /** Anotación sobre la flecha, al estilo de libro: "–H₂O", "hν", "H₂O". */
  note?: LocalizedText;
  /** Etiqueta propia de la fila; por defecto se usa `steps[left].label`. */
  label?: LocalizedText;
}

/** Props que recibe el componente visual de cada reacción. */
export interface MoleculeViewProps {
  /** Coordenada de reacción actual, 0 (reactivos) a 1 (productos). */
  t: number;
  /**
   * Modo figura: se dibuja como una imagen de libro (flechas completas, sin el
   * punto de electrón viajero) en vez de como un fotograma de la animación.
   * `StepFigure` lo activa y además recorta el lienzo con `viewBox`.
   */
  figure?: boolean;
  /**
   * Recorte del lienzo, en coordenadas de la vista. Por defecto vale el
   * lienzo completo, dimensionado para que la molécula viaje de lado a lado
   * durante la animación. `StepFigure` lo recalcula con `getBBox()` para que
   * la figura de cada paso se dibuje a tamaño legible.
   */
  viewBox?: string;
}

/**
 * Contrato que debe cumplir cada módulo de reacción para aparecer en el
 * simulador. Agregar una reacción nueva significa crear una carpeta en
 * src/reactions/ que exporte un objeto de este tipo y registrarlo en
 * src/reactions/index.ts — el resto de la app (controles, scrubber,
 * diagrama de energía) es genérico y no necesita tocarse.
 *
 * Todo el texto visible para el usuario debe ir en LocalizedText (con
 * clave `en` y `es`), excepto `equation`, que es notación química y no
 * depende del idioma.
 */
export interface ReactionModule {
  key: string;
  tabLabel: LocalizedText;
  title: LocalizedText; // puede incluir HTML simple (subíndices, etc.)
  /**
   * Notación química con el nombre del intermediario/estado de transición
   * en línea. Es mayormente idioma-independiente, pero esa etiqueta
   * intermedia sí se traduce, así que va como LocalizedText.
   */
  equation: LocalizedText;
  /** Descripción de una línea para la tarjeta de la pantalla de selección. */
  summary: LocalizedText;
  category?: ReactionCategory;
  quiz?: QuizQuestion[];
  steps: ReactionStep[];
  energy: EnergyProfile;
  /** Factor de velocidad de reproducción automática según t (para "mesetas" lentas). */
  speed?: (t: number) => number;
  /** Insignia contextual opcional (ej. "inversión de Walden", "racemización"). */
  badge?: (t: number) => { text: LocalizedText; visible: boolean };
  /**
   * Muestra los tres ítems universales de leyenda (par del nucleófilo/base,
   * par del grupo saliente, enlace σ). Por defecto `true`.
   *
   * Las reacciones de adición —Grignard, hidruro, cuprato— no tienen grupo
   * saliente: deben ponerlo en `false` y describir sus propios ítems con
   * `extraLegend`. Si no, la leyenda afirmaría que hay un grupo saliente en un
   * mecanismo donde nada se va.
   */
  universalLegend?: boolean;
  /**
   * Ítems de leyenda propios de esta reacción, además de los tres universales
   * (par del nucleófilo, par del grupo saliente, enlace σ). Ej.: SN1 agrega
   * el orbital p vacío del carbocatión, que no aplica a SN2.
   */
  extraLegend?: LocalizedText[];
  /**
   * Filas del esquema de libro: la versión estática, "como en un libro", del
   * mecanismo completo. Si falta, BookScheme cae a un modo automático (una
   * fila por paso) que sirve de red, pero conviene autorarlo: marcando qué
   * pasos son cinéticos (con flechas) y cuáles son estados (intermedios o
   * producto), el esquema queda mucho más prolijo.
   */
  scheme?: SchemeRow[];
  MoleculeView: ComponentType<MoleculeViewProps>;
}
