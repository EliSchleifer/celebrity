import type { ReactNode } from 'react';

import { shuffle, type Card } from '../game/engine.ts';
import { DEFAULT_SETTINGS, type Settings } from './db.ts';
import { NAMES } from './names.ts';
import type { Store } from './store';

// Browser preview: SQLite there needs special server headers, so keep the same data in localStorage.

function read<T>(key: string, fallback: T): T {
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(key) ?? '{}') };
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private browsing: the game still works, it just won't remember.
  }
}

const store: Store = {
  drawDeck(count) {
    const played = read<Record<string, number>>('celebrity.played', {});
    const last = (card: Card) => played[card.name] ?? 0;
    const deck = shuffle(NAMES)
      .sort((a, b) => last(a) - last(b))
      .slice(0, count);
    deck.forEach((card) => (played[card.name] = Date.now()));
    write('celebrity.played', played);
    return deck;
  },
  loadSettings: () => read<Settings>('celebrity.settings', DEFAULT_SETTINGS),
  saveSettings: (settings) => write('celebrity.settings', settings),
};

export const StoreProvider = ({ children }: { children: ReactNode }) => children;
export const useStore = () => store;
