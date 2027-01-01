import { createContext, useContext, useMemo, useReducer, type Dispatch, type ReactNode } from 'react';

import { reduce, type Action, type GameState } from './engine.ts';

type Value = { game: GameState | null; dispatch: Dispatch<Action> };

const GameContext = createContext<Value | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [game, dispatch] = useReducer(
    (state: GameState | null, action: Action) => reduce(state, action),
    null,
  );
  const value = useMemo(() => ({ game, dispatch }), [game]);
  return <GameContext value={value}>{children}</GameContext>;
}

export function useGame(): Value {
  const value = useContext(GameContext);
  if (!value) throw new Error('useGame must be used inside GameProvider');
  return value;
}
