import type { SQLiteDatabase } from 'expo-sqlite';

import type { Card } from '../game/engine.ts';
import { NAMES } from './names.ts';

/** The part of the database API used here, so tests can run on Node's SQLite. */
export type Db = Pick<SQLiteDatabase, 'execSync' | 'runSync' | 'getFirstSync' | 'getAllSync' | 'withTransactionSync'>;

export type Settings = {
  teamCount: number;
  /** Always four, so names survive switching the team count back and forth. */
  teamNames: string[];
  cards: number;
  seconds: number;
  /** Shuffle the hat whenever play passes to the next team. */
  shuffle: boolean;
  /** What other phones call this one. */
  playerName: string;
};

export const DEFAULT_SETTINGS: Settings = {
  teamCount: 2,
  teamNames: ['Team 1', 'Team 2', 'Team 3', 'Team 4'],
  cards: 40,
  seconds: 30,
  shuffle: true,
  playerName: '',
};

export async function migrate(db: Db) {
  const version = db.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0;
  if (version < 1) {
    db.execSync(`
      CREATE TABLE names (
        name TEXT PRIMARY KEY NOT NULL,
        description TEXT NOT NULL,
        last_played INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
      PRAGMA user_version = 1;
    `);
  }
  syncNames(db, NAMES);
}

/** Makes the table match `cards`, keeping each surviving name's play history. */
export function syncNames(db: Db, cards: readonly Card[]) {
  const json = JSON.stringify(cards);
  db.withTransactionSync(() => {
    db.runSync(`DELETE FROM names WHERE name NOT IN (SELECT value ->> 'name' FROM json_each(?))`, json);
    db.runSync(
      `INSERT INTO names (name, description)
       SELECT value ->> 'name', value ->> 'description' FROM json_each(?) WHERE true
       ON CONFLICT (name) DO UPDATE SET description = excluded.description`,
      json,
    );
  });
}

/** Deals names that have gone longest without being played, and marks them as played. */
export function drawDeck(db: Db, count: number, now = Date.now()): Card[] {
  const deck = db.getAllSync<Card>('SELECT name, description FROM names ORDER BY last_played, random() LIMIT ?', count);
  db.runSync(
    'UPDATE names SET last_played = ? WHERE name IN (SELECT value FROM json_each(?))',
    now,
    JSON.stringify(deck.map((c) => c.name)),
  );
  return deck;
}

export function loadSettings(db: Db): Settings {
  const row = db.getFirstSync<{ value: string }>(`SELECT value FROM settings WHERE key = 'game'`);
  return row ? { ...DEFAULT_SETTINGS, ...JSON.parse(row.value) } : DEFAULT_SETTINGS;
}

export function saveSettings(db: Db, settings: Settings) {
  db.runSync(
    `INSERT INTO settings (key, value) VALUES ('game', ?)
     ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
    JSON.stringify(settings),
  );
}
