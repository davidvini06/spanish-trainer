import { lazy, Suspense, useEffect } from 'react';
import { navigate, useRoute } from './lib/router';
import { useAppState } from './state/AppState';
import { useAccentHotkeys } from './components/Accents';
import { HomeMode } from './modes/HomeMode';
import type { SectionId } from './lib/types';

const PracticeMode = lazy(() => import('./modes/PracticeMode').then((m) => ({ default: m.PracticeMode })));
const CardsMode = lazy(() => import('./modes/CardsMode').then((m) => ({ default: m.CardsMode })));
const ProgressMode = lazy(() => import('./modes/ProgressMode').then((m) => ({ default: m.ProgressMode })));
const NotesMode = lazy(() => import('./modes/NotesMode').then((m) => ({ default: m.NotesMode })));
const ExamMode = lazy(() => import('./modes/ExamMode').then((m) => ({ default: m.ExamMode })));
const WritingMode = lazy(() => import('./modes/WritingMode').then((m) => ({ default: m.WritingMode })));
const ListeningMode = lazy(() => import('./modes/ListeningMode').then((m) => ({ default: m.ListeningMode })));
const KrListeningMode = lazy(() => import('./modes/KrListeningMode').then((m) => ({ default: m.KrListeningMode })));
const SpeakingMode = lazy(() => import('./modes/SpeakingMode').then((m) => ({ default: m.SpeakingMode })));

export interface ModeDef {
  id: string;
  label: string;
  sections: SectionId[];
}

export const MODES: ModeDef[] = [
  { id: 'notes', label: 'Конспект', sections: ['kr', 'zachet'] },
  { id: 'cards', label: 'Слова', sections: ['kr', 'zachet'] },
  { id: 'practice', label: 'Тренировка', sections: ['kr', 'zachet'] },
  { id: 'writing', label: 'Письмо', sections: ['kr', 'zachet'] },
  { id: 'exam', label: 'Пробный вариант', sections: ['kr', 'zachet'] },
  { id: 'listening', label: 'Аудирование', sections: ['kr', 'zachet'] },
  { id: 'speaking', label: 'Произношение', sections: ['zachet'] },
  { id: 'progress', label: 'Прогресс', sections: ['kr', 'zachet'] },
];

/** Цифры 1–8 переключают режимы раздела (когда фокус не в поле ввода). */
function useModeDigits(section: SectionId | null) {
  useEffect(() => {
    if (!section) return;
    const modes = MODES.filter((m) => m.sections.includes(section));
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (e.key === 'Escape') return navigate('');
      const i = Number(e.key) - 1;
      if (Number.isInteger(i) && i >= 0 && i < modes.length) navigate(section, modes[i].id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [section]);
}

export function App() {
  const route = useRoute();
  const { saveFailed } = useAppState();
  useAccentHotkeys();
  const section: SectionId | null = route.mode === 'kr' || route.mode === 'zachet' ? route.mode : null;
  const [modeId, ...rest] = (route.arg ?? '').split('/');
  const modes = section ? MODES.filter((m) => m.sections.includes(section)) : [];
  const mode = modes.find((m) => m.id === modeId)?.id ?? 'practice';
  const arg = rest.length ? rest.join('/') : null;
  useModeDigits(section);

  return (
    <div className="app">
      <header className="topbar">
        <button type="button" className="brand" onClick={() => navigate('')} title="На главную (Esc)">
          <span className="brand-mark" aria-hidden>ñ</span>
          <div>
            <div className="brand-title">Испанский A1</div>
            <div className="brand-sub">{section === 'kr' ? 'КР · юниты 5–6' : section === 'zachet' ? 'Зачёт · юниты 1–6' : 'КР и зачёт · Aula internacional Plus 1'}</div>
          </div>
        </button>
        {section && (
          <nav className="tabs" aria-label="Режимы">
            {modes.map((m, i) => (
              <button key={m.id} type="button" className={`tab ${mode === m.id ? 'active' : ''}`} aria-current={mode === m.id ? 'page' : undefined} onClick={() => navigate(section, m.id)} title={`${m.label} (${i + 1})`}>
                {m.label}
              </button>
            ))}
          </nav>
        )}
      </header>
      {saveFailed && <div className="warning save-warning">Браузер не даёт сохранить прогресс (приватный режим или переполнено хранилище) — он пропадёт после закрытия вкладки.</div>}
      <main className={`content mode-${section ? mode : 'home'}`}>
        <Suspense fallback={<div className="muted loading">Загрузка…</div>}>
          {!section && <HomeMode />}
          {section && mode === 'practice' && <PracticeMode section={section} arg={arg} />}
          {section && mode === 'cards' && <CardsMode section={section} />}
          {section && mode === 'progress' && <ProgressMode section={section} />}
          {section && mode === 'notes' && <NotesMode section={section} />}
          {section && mode === 'exam' && <ExamMode section={section} />}
          {section && mode === 'writing' && <WritingMode section={section} />}
          {section === 'zachet' && mode === 'listening' && <ListeningMode section={section} />}
          {section === 'kr' && mode === 'listening' && <KrListeningMode section={section} />}
          {section && mode === 'speaking' && <SpeakingMode section={section} />}
        </Suspense>
      </main>
    </div>
  );
}
