import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';

import { DEFAULT_SETTINGS, drawDeck, loadSettings, migrate, saveSettings, syncNames, type Db } from './db.ts';
import { NAMES } from './names.ts';

async function openDb() {
  const sqlite = new DatabaseSync(':memory:');
  const db = {
    execSync: (sql: string) => sqlite.exec(sql),
    runSync: (sql: string, ...args: (string | number)[]) => sqlite.prepare(sql).run(...args),
    getFirstSync: (sql: string, ...args: (string | number)[]) => sqlite.prepare(sql).get(...args) ?? null,
    getAllSync: (sql: string, ...args: (string | number)[]) => sqlite.prepare(sql).all(...args),
    withTransactionSync: (task: () => void) => task(),
  } as unknown as Db;
  await migrate(db);
  return db;
}

test('97 unique names, each with a one-line description', () => {
  assert.equal(NAMES.length, 97);
  assert.equal(new Set(NAMES.map((n) => n.name)).size, 97);
  for (const { name, description } of NAMES) {
    assert.match(description, /[.?!]"?$/, name);
    assert.ok(description.length <= 100, `${name} is ${description.length} characters`);
  }
});

test('migrating twice keeps one copy of each name', async () => {
  const db = await openDb();
  await migrate(db);
  assert.equal(drawDeck(db, 500).length, 97);
});

test('a new game deals names that were not in the last one', async () => {
  const db = await openDb();
  const first = drawDeck(db, 40, 1).map((c) => c.name);
  const second = drawDeck(db, 40, 2).map((c) => c.name);
  assert.equal(new Set([...first, ...second]).size, 80);
  // Only 17 are unplayed; the rest come from the first game, never the second.
  const third = drawDeck(db, 40, 3).map((c) => c.name);
  assert.equal(third.filter((n) => second.includes(n)).length, 0);
});

test('syncing updates descriptions, drops removed names and keeps play history', async () => {
  const db = await openDb();
  syncNames(db, [
    { name: 'A', description: 'old' },
    { name: 'B', description: 'b' },
  ]);
  drawDeck(db, 1, 5);
  const [played] = db.getAllSync<{ name: string }>('SELECT name FROM names WHERE last_played = 5');
  syncNames(db, [
    { name: played.name, description: 'new' },
    { name: 'C', description: 'c' },
  ]);
  const rows = db.getAllSync<object>('SELECT * FROM names ORDER BY last_played');
  assert.deepEqual(
    rows.map((r) => ({ ...r })),
    [
      { name: 'C', description: 'c', last_played: 0 },
      { name: played.name, description: 'new', last_played: 5 },
    ],
  );
});

test('settings default to 40 cards and 30 seconds, then are remembered', async () => {
  const db = await openDb();
  assert.equal(loadSettings(db).cards, 40);
  assert.equal(loadSettings(db).seconds, 30);
  const changed = { ...DEFAULT_SETTINGS, cards: 20, seconds: 60 };
  saveSettings(db, changed);
  await migrate(db);
  assert.deepEqual(loadSettings(db), changed);
});
