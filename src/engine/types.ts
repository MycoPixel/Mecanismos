import type { ComponentType } from 'react';

/** Un paso nombrado en la línea de tiempo de la reacción (0 a 1). */
export interface ReactionStep {
  t: number;
  label: string;
  desc: string;
}

/** Un pico o valle a etiquetar en el diagrama de energía. */
export interface EnergyPeak {
  x: number;
  label: string;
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
 * simulador. Agregar una reacción nueva (E1, E2, ...) significa crear una
 * carpeta en src/reactions/ que exporte un objeto de este tipo y registrarlo
 * en src/reactions/index.ts — el resto de la app (controles, scrubber,
 * diagrama de energía) es genérico y no necesita tocarse.
 */
export interface ReactionModule {
  key: string;
  tabLabel: string;
  title: string; // puede incluir HTML simple (subíndices, etc.)
  equation: string; // ídem
  /** Descripción de una línea para la tarjeta de la pantalla de selección. */
  summary: string;
  steps: ReactionStep[];
  energy: EnergyProfile;
  /** Factor de velocidad de reproducción automática según t (para "mesetas" lentas). */
  speed?: (t: number) => number;
  /** Insignia contextual opcional (ej. "inversión de Walden", "racemización"). */
  badge?: (t: number) => { text: string; visible: boolean };
  /**
   * Ítems de leyenda propios de esta reacción, además de los tres universales
   * (par del nucleófilo, par del grupo saliente, enlace σ). Ej.: SN1 agrega
   * el orbital p vacío del carbocatión, que no aplica a SN2.
   */
  extraLegend?: string[];
  MoleculeView: ComponentType<MoleculeViewProps>;
}
