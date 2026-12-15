/**
 * Просим браузер не удалять данные сайта автоматически (navigator.storage.persist).
 * Chrome решает сам (закладка, частые визиты, установка как приложение); Safari 17+ обычно разрешает.
 */
export type PersistState = 'granted' | 'denied' | 'unsupported';

export async function requestPersist(): Promise<PersistState> {
  const st = typeof navigator !== 'undefined' ? navigator.storage : undefined;
  if (!st?.persist || !st.persisted) return 'unsupported';
  try {
    if (await st.persisted()) return 'granted';
    return (await st.persist()) ? 'granted' : 'denied';
  } catch {
    return 'unsupported';
  }
}
