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

import { QUIZZES } from './quizzes';

// Catálogo con categoría química y preguntas conceptuales integradas:
export const REACTIONS: ReactionModule[] = [
  // Sustituciones
  { ...sn2, category: 'substitution', quiz: QUIZZES.sn2 },
  { ...sn1, category: 'substitution', quiz: QUIZZES.sn1 },
  { ...snar, category: 'substitution', quiz: QUIZZES.snar },
  { ...sapon, category: 'substitution', quiz: QUIZZES.sapon },
  // Eliminaciones
  { ...e1, category: 'elimination', quiz: QUIZZES.e1 },
  { ...e1cb, category: 'elimination', quiz: QUIZZES.e1cb },
  { ...e2, category: 'elimination', quiz: QUIZZES.e2 },
  // Adiciones
  { ...grignard, category: 'addition', quiz: QUIZZES.grignard },
  { ...hbr, category: 'addition', quiz: QUIZZES.hbr },
  { ...bromonium, category: 'addition', quiz: QUIZZES.bromonium },
  // Aromáticas
  { ...eas, category: 'aromatic', quiz: QUIZZES.eas },
  // Enolatos y Carbonilo
  { ...aldol, category: 'carbonyl', quiz: QUIZZES.aldol },
  { ...michael, category: 'carbonyl', quiz: QUIZZES.michael },
  { ...imina, category: 'carbonyl', quiz: QUIZZES.imina },
  { ...wittig, category: 'carbonyl', quiz: QUIZZES.wittig },
  // Pericíclicas
  { ...dielsalder, category: 'pericyclic', quiz: QUIZZES.dielsalder },
  // Radicalaria
  { ...radical, category: 'radical', quiz: QUIZZES.radical },
];

export const REACTIONS_BY_KEY: Record<string, ReactionModule> = Object.fromEntries(
  REACTIONS.map((r) => [r.key, r]),
);

export const DEFAULT_REACTION_KEY = REACTIONS[0].key;
