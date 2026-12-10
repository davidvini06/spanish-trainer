import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { readJson, writeJson } from '../lib/storage';
import { emptyData, migrate, STORAGE_KEY, type AppData } from './store';

interface Ctx {
  data: AppData;
  update: (fn: (d: AppData) => AppData) => void;
  saveFailed: boolean;
}

const AppStateContext = createContext<Ctx | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => (typeof localStorage === 'undefined' ? emptyData() : migrate(readJson(STORAGE_KEY))));
  const [saveFailed, setSaveFailed] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setSaveFailed(!writeJson(STORAGE_KEY, data));
  }, [data]);

  const update = useCallback((fn: (d: AppData) => AppData) => setData((d) => fn(d)), []);
  const value = useMemo(() => ({ data, update, saveFailed }), [data, update, saveFailed]);
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): Ctx {
  const c = useContext(AppStateContext);
  if (!c) throw new Error('AppStateProvider не подключён');
  return c;
}
