import type { ReactionModule } from '../engine/types';
import { sn2 } from './sn2';
import { sn1 } from './sn1';
import { snar } from './snar';
import { e1 } from './e1';
import { e1cb } from './e1cb';
import { e2 } from './e2';
import { grignard } from './grignard';
import { hbr } from './hbr';
import { bromonium } from './bromonium';
import { eas } from './eas';
import { aldol } from './aldol';
import { michael } from './michael';
import { imina } from './imina';
import { wittig } from './wittig';
import { dielsalder } from './dielsalder';
import { sapon } from './sapon';
import { radical } from './radical';

// Para agregar una reacción nueva:
//   1. Crear src/reactions/<clave>/MoleculeView.tsx y src/reactions/<clave>/index.tsx
//      (usar sn2/, sn1/, e1/ o e2/ como plantilla — mismo contrato ReactionModule,
//      con todo el texto visible en LocalizedText, clave `en` y `es`).
//   2. Importarla y agregarla acá abajo, en el orden en que quieras que
//      aparezca en las pestañas y en la pantalla inicial.
export const REACTIONS: ReactionModule[] = [
  // sustituciones
  sn2,
  sn1,
  snar,
  // eliminaciones
  e1,
  e1cb,
  e2,
  // adiciones al carbonilo y al alqueno
  grignard,
  hbr,
  bromonium,
  // aromáticas
  eas,
  // química de enolatos
  aldol,
  michael,
  // química del carbonilo: N y P
  imina,
  wittig,
  // pericíclicas
  dielsalder,
  // sustitución acílica
  sapon,
  // radicalaria
  radical,
];

export const REACTIONS_BY_KEY: Record<string, ReactionModule> = Object.fromEntries(
  REACTIONS.map((r) => [r.key, r]),
);

export const DEFAULT_REACTION_KEY = REACTIONS[0].key;
