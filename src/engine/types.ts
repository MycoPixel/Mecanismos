import type { ComponentType } from 'react';

/** Idiomas soportados por la UI y por el contenido de cada reacción. */
export type Lang = 'en' | 'es';

/** Texto con una versión por idioma. Se indexa como `texto[lang]`. */
export type LocalizedText = Record<Lang, string>;

/** Un paso nombrado en la línea de tiempo de la reacción (0 a 1). */
export interface ReactionStep {
  t: number;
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
  /** Curva normalizada de energía en función de la coordenada de reacción x ∈ [0,1] → e ∈ [0,1]. */
  curve: (x: number) => number;
  peaks: EnergyPeak[];
}

/** Props que recibe el componente visual de cada reacción. */
export interface MoleculeViewProps {
  /** Coordenada de reacción actual, 0 (reactivos) a 1 (productos). */
  t: number;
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
  equation: string; // notación química, igual en ambos idiomas
  /** Descripción de una línea para la tarjeta de la pantalla de selección. */
  summary: LocalizedText;
  steps: ReactionStep[];
  energy: EnergyProfile;
  /** Factor de velocidad de reproducción automática según t (para "mesetas" lentas). */
  speed?: (t: number) => number;
  /** Insignia contextual opcional (ej. "inversión de Walden", "racemización"). */
  badge?: (t: number) => { text: LocalizedText; visible: boolean };
  /**
   * Ítems de leyenda propios de esta reacción, además de los tres universales
   * (par del nucleófilo, par del grupo saliente, enlace σ). Ej.: SN1 agrega
   * el orbital p vacío del carbocatión, que no aplica a SN2.
   */
  extraLegend?: LocalizedText[];
  MoleculeView: ComponentType<MoleculeViewProps>;
}
