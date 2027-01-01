import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { useMemo, type ReactNode } from 'react';

import type { Card } from '../game/engine.ts';
import { drawDeck, loadSettings, migrate, saveSettings, type Settings } from './db.ts';

/** What screens need from storage. Phones use SQLite; see store.web.tsx for the browser. */
export type Store = {
  drawDeck: (count: number) => Card[];
  loadSettings: () => Settings;
  saveSettings: (settings: Settings) => void;
};

export function StoreProvider({ children }: { children: ReactNode }) {
  return (
    <SQLiteProvider databaseName="celebrity.db" onInit={migrate}>
      {children}
    </SQLiteProvider>
  );
}

export function useStore(): Store {
  const db = useSQLiteContext();
  return useMemo(
    () => ({
      drawDeck: (count) => drawDeck(db, count),
      loadSettings: () => loadSettings(db),
      saveSettings: (settings) => saveSettings(db, settings),
    }),
    [db],
  );
}
