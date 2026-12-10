import type { UnitPack } from '../index';
import { WORDS_U1, WORDS_U2, WORDS_U3, WORDS_U4 } from './words';
import { U1_TASKS, U2_TASKS, U3_TASKS, U4_TASKS } from './tasks';

export const UNIT_PACKS_1_4: UnitPack[] = [
  { unit: 1, title: 'Знакомство: приветствия, числа, профессии', words: WORDS_U1, tasks: U1_TASKS },
  { unit: 2, title: 'Досуг, языки, presente', words: WORDS_U2, tasks: U2_TASKS },
  { unit: 3, title: 'Страны, география, hay / estar', words: WORDS_U3, tasks: U3_TASKS },
  { unit: 4, title: 'Одежда, цвета, покупки', words: WORDS_U4, tasks: U4_TASKS },
];
