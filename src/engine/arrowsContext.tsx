import { createContext, useContext } from 'react';

/**
 * Contexto que apaga TODAS las flechas curvas de una MoleculeView.
 *
 * Lo usa el esquema de libro (BookScheme) para el panel derecho de cada fila:
 * ahí se quiere el estado RESULTANTE del paso, limpio, sin flechas — que en un
 * libro el resultado de la fila N es la estructura desnuda que la fila N+1
 * vuelve a dibujar con sus propias flechas.
 *
 * Por qué un contexto y no una prop más: las 17 MoleculeView renderizan sus
 * CurvedArrow sin intermediarios; tocar cada una sería un cambio en todos los
 * módulos, mientras que el contexto se cuelga UNA sola vez, acá, y CurvedArrow
 * —el único punto por donde pasa toda flecha— lo consume abajo de todo.
 */
export const HideArrowsContext = createContext(false);

/** true cuando la vista está dentro de un panel "sin flechas" del esquema. */
export function useHideArrows(): boolean {
  return useContext(HideArrowsContext);
}
