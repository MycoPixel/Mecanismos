import type { ReactionModule } from '../engine/types';
import { sn2 } from './sn2';
import { sn1 } from './sn1';
import { e1 } from './e1';

// Para agregar una reacción nueva (E2, ...):
//   1. Crear src/reactions/<clave>/MoleculeView.tsx y src/reactions/<clave>/index.tsx
//      (usar sn2/, sn1/ o e1/ como plantilla — mismo contrato ReactionModule).
//   2. Importarla y agregarla acá abajo, en el orden en que quieras que
//      aparezca en las pestañas y en la pantalla inicial.
export const REACTIONS: ReactionModule[] = [sn2, sn1, e1];

export const REACTIONS_BY_KEY: Record<string, ReactionModule> = Object.fromEntries(
  REACTIONS.map((r) => [r.key, r]),
);

export const DEFAULT_REACTION_KEY = REACTIONS[0].key;
