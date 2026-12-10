import type { Deck } from '../lib/leitner';
import type { Item, SectionId, TaskType, UnitId } from '../lib/types';
import type { BoxMode } from '../content';

export const STORAGE_KEY = 'spanish-trainer:v1';

export interface Stat {
  ok: number;
  total: number;
}

export interface Mistake {
  key: string;
  type: TaskType;
  unit: UnitId;
  item: Item;
  context?: string;
  wrong: string;
  count: number;
  last: number;
}

export interface ExamRecord {
  at: number;
  score: number;
  max: number;
  minutes: number;
  byBlock: Record<string, Stat>;
  writing?: { done: number; total: number };
  units: UnitId[];
}

export interface SectionProgress {
  byType: Record<string, Stat>;
  byUnit: Record<string, Stat>;
  mistakes: Record<string, Mistake>;
  exams: ExamRecord[];
  /** Счётчик ошибок по ключу категории (для «самых частых ошибок»). */
  errorTags: Record<string, number>;
}

export interface Settings {
  voiceURI?: string;
  rate: number;
  examMinutes: number;
  boxMode: BoxMode;
  zachetUnits: UnitId[];
  autoSpeak: boolean;
}

export interface AppData {
  v: 1;
  deck: Record<SectionId, Deck>;
  sections: Record<SectionId, SectionProgress>;
  settings: Settings;
}

const emptySection = (): SectionProgress => ({ byType: {}, byUnit: {}, mistakes: {}, exams: [], errorTags: {} });

export function emptyData(): AppData {
  return {
    v: 1,
    deck: { kr: {}, zachet: {} },
    sections: { kr: emptySection(), zachet: emptySection() },
    settings: { rate: 0.85, examMinutes: 45, boxMode: 'extra', zachetUnits: [1, 2, 3, 4, 5, 6], autoSpeak: true },
  };
}

/** Подмешивает недостающие поля (после обновлений приложения). */
export function migrate(raw: unknown): AppData {
  const base = emptyData();
  if (!raw || typeof raw !== 'object' || (raw as AppData).v !== 1) return base;
  const d = raw as Partial<AppData>;
  return {
    v: 1,
    deck: { ...base.deck, ...d.deck },
    sections: {
      kr: { ...emptySection(), ...d.sections?.kr },
      zachet: { ...emptySection(), ...d.sections?.zachet },
    },
    settings: { ...base.settings, ...d.settings },
  };
}

const bump = (s: Stat | undefined, ok: boolean): Stat => ({ ok: (s?.ok ?? 0) + (ok ? 1 : 0), total: (s?.total ?? 0) + 1 });

export const mistakeKey = (type: TaskType, item: Item) => `${type}|${item.text}`;

/** Записывает ответ на один пункт. */
export function recordItem(
  data: AppData,
  section: SectionId,
  type: TaskType,
  unit: UnitId,
  item: Item,
  ok: boolean,
  wrong: string,
  context?: string,
): AppData {
  const sp = data.sections[section];
  const key = mistakeKey(type, item);
  const mistakes = { ...sp.mistakes };
  if (ok) {
    if (mistakes[key]) {
      const m = mistakes[key];
      if (m.count <= 1) delete mistakes[key];
      else mistakes[key] = { ...m, count: m.count - 1 };
    }
  } else {
    const prev = mistakes[key];
    mistakes[key] = { key, type, unit, item, context, wrong, count: (prev?.count ?? 0) + 1, last: Date.now() };
    const keys = Object.keys(mistakes);
    if (keys.length > 300) {
      const oldest = keys.sort((a, b) => mistakes[a].last - mistakes[b].last)[0];
      delete mistakes[oldest];
    }
  }
  const errorTags = { ...sp.errorTags };
  if (!ok) errorTags[type] = (errorTags[type] ?? 0) + 1;
  return {
    ...data,
    sections: {
      ...data.sections,
      [section]: {
        ...sp,
        byType: { ...sp.byType, [type]: bump(sp.byType[type], ok) },
        byUnit: { ...sp.byUnit, [unit]: bump(sp.byUnit[unit], ok) },
        mistakes,
        errorTags,
      },
    },
  };
}
