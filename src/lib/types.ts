export type UnitId = 1 | 2 | 3 | 4 | 5 | 6;
export const ALL_UNITS: UnitId[] = [1, 2, 3, 4, 5, 6];

export type SectionId = 'kr' | 'zachet';

/** Типы заданий. t1–t13 — юниты 5–6 (и не только), t14–t22 — из КР по юнитам 1–2, t23+ — юниты 3–4. */
export type TaskType =
  | 't1' | 't2' | 't3' | 't4' | 't5' | 't6' | 't7' | 't8' | 't9' | 't10' | 't11' | 't12' | 't13'
  | 't14' | 't15' | 't16' | 't17' | 't18' | 't19' | 't20' | 't21' | 't22'
  | 't23' | 't24' | 't25' | 't26'
  // аудирование и произношение
  | 'au1' | 'au2' | 'au3' | 'au4' | 'pr';

/** Один пропуск. accept — допустимые ответы (уже раскрытые), первый — эталон. options — если ответ выбирается кнопками. */
export interface Blank {
  accept: string[];
  options?: string[];
  /** Ответ — целая фраза (тип 11, 12, время словами): нормализуем мягче (запятые, ¿¡ внутри). */
  full?: boolean;
}

/** Одна строка задания: текст, где каждый пропуск обозначен «___». */
export interface Item {
  text: string;
  blanks: Blank[];
  /** Короткое объяснение на русском. */
  explain?: string;
  /** Тема (для заданий с рамкой: из одной темы собираем рамку). */
  topic?: string;
  /** Служебные данные для тестов (глагол и лицо, время). */
  meta?: unknown;
}

export interface Task {
  id: string;
  type: TaskType;
  unit: UnitId;
  /** Инструкция поверх стандартной для типа. */
  instruction?: string;
  /** Текст перед вопросами (мини-текст про семью, транскрипт). */
  context?: string;
  /** Рамка со словами. */
  box?: string[];
  items: Item[];
  /** Задание из генератора (а не ручное). */
  generated?: boolean;
}

export interface TaskTypeInfo {
  id: TaskType;
  title: string;
  instruction: string;
  units: UnitId[];
}
