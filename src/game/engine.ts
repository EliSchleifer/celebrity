// Rules of the game as a pure reducer. No React, no clock: the turn screen owns
// the countdown and dispatches `timeUp`.

export type Round = {
  title: string;
  rule: string;
  detail: string;
  /** Seconds lost when the clue-giver skips a card. */
  skipPenalty: number;
};

export const ROUNDS: readonly Round[] = [
  {
    title: 'Who am I…',
    rule: 'Say anything except the name.',
    detail: 'No part of the name, no spelling, no "rhymes with", no translating. Skipping costs 5 seconds.',
    skipPenalty: 5,
  },
  {
    title: 'One word',
    rule: 'One single word per card.',
    detail: 'You can repeat it, but not add to it. Your team gets one guess per card. Skips are free.',
    skipPenalty: 0,
  },
  {
    title: 'Charades',
    rule: 'Not a word. Mime only.',
    detail: 'No talking and no mouthing. Your team gets one guess per card. Skips are free.',
    skipPenalty: 0,
  },
];

/** `learn` comes once, after round one: everyone reads who the names are. */
export type Phase = 'ready' | 'turn' | 'review' | 'roundEnd' | 'learn' | 'gameOver';
export type Card = { name: string; description: string };
export type Result = { card: Card; got: boolean };

export type GameState = {
  teams: string[];
  seconds: number;
  /** Shuffle the hat whenever play passes to the next team. */
  shuffle: boolean;
  /** Every card in the game; refills the hat each round. */
  deck: Card[];
  /** Cards still to be guessed this round. hat[0] is the card on screen. */
  hat: Card[];
  round: number;
  /** True until the first turn of a round starts. */
  roundFresh: boolean;
  team: number;
  phase: Phase;
  /** Counts turns, so a late clock message can't be mistaken for this turn's. */
  turn: number;
  /** True when the last turn ended on the buzzer rather than an empty hat. */
  outOfTime: boolean;
  /** Cards handled in the current turn, editable during review. */
  results: Result[];
  /** scores[team][round] */
  scores: number[][];
};

export type Action =
  | { type: 'newGame'; teams: string[]; seconds: number; shuffle: boolean; deck: Card[] }
  | { type: 'startTurn' }
  /** `name` is the card that was swiped; ignored if that card has already gone. */
  | { type: 'correct'; name?: string }
  | { type: 'skip'; name?: string }
  | { type: 'timeUp' }
  | { type: 'toggle'; index: number }
  | { type: 'acceptTurn' }
  | { type: 'nextRound' };

type Rng = () => number;

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const totalScore = (state: GameState, team: number) => state.scores[team].reduce((a, b) => a + b, 0);

/** Indexes of the team(s) with the top score; more than one means a tie. */
export function leaders(state: GameState): number[] {
  const totals = state.teams.map((_, i) => totalScore(state, i));
  const best = Math.max(...totals);
  return totals.flatMap((t, i) => (t === best ? [i] : []));
}

export function reduce(state: GameState | null, action: Action, rng: Rng = Math.random): GameState | null {
  if (action.type === 'newGame') {
    return {
      teams: action.teams,
      seconds: action.seconds,
      shuffle: action.shuffle,
      deck: action.deck,
      hat: shuffle(action.deck, rng),
      round: 0,
      roundFresh: true,
      team: 0,
      phase: 'ready',
      turn: 0,
      outOfTime: false,
      results: [],
      scores: action.teams.map(() => ROUNDS.map(() => 0)),
    };
  }
  if (!state) return state;

  switch (action.type) {
    case 'startTurn':
      if (state.phase !== 'ready') return state;
      return { ...state, phase: 'turn', turn: state.turn + 1, outOfTime: false, roundFresh: false, results: [] };

    case 'correct': {
      if (state.phase !== 'turn') return state;
      const [card, ...hat] = state.hat;
      if (action.name && action.name !== card.name) return state;
      return {
        ...state,
        hat,
        results: [...state.results, { card, got: true }],
        phase: hat.length === 0 ? 'review' : 'turn',
      };
    }

    case 'skip': {
      if (state.phase !== 'turn' || state.hat.length < 2) return state;
      const [card, ...rest] = state.hat;
      if (action.name && action.name !== card.name) return state;
      return { ...state, hat: [...rest, card] };
    }

    case 'timeUp': {
      if (state.phase !== 'turn') return state;
      // The card on screen joins the review as a miss, so a last-second guess can be credited.
      const [card, ...hat] = state.hat;
      return { ...state, hat, results: [...state.results, { card, got: false }], outOfTime: true, phase: 'review' };
    }

    case 'toggle':
      if (state.phase !== 'review') return state;
      return {
        ...state,
        results: state.results.map((r, i) => (i === action.index ? { ...r, got: !r.got } : r)),
      };

    case 'acceptTurn': {
      if (state.phase !== 'review') return state;
      const missed = state.results.filter((r) => !r.got).map((r) => r.card);
      const gained = state.results.length - missed.length;
      const left = [...state.hat, ...missed];
      const hat = state.shuffle ? shuffle(left, rng) : left;
      // The next team has just heard clues for the card the buzzer cut off, so never open with it.
      const cutOff = state.outOfTime ? state.results.at(-1)?.card : undefined;
      if (cutOff && hat[0] === cutOff) hat.push(hat.shift()!);
      return {
        ...state,
        hat,
        results: [],
        scores: state.scores.map((row, t) =>
          t === state.team ? row.map((s, r) => (r === state.round ? s + gained : s)) : row,
        ),
        team: (state.team + 1) % state.teams.length,
        phase: hat.length === 0 ? 'roundEnd' : 'ready',
      };
    }

    case 'nextRound':
      if (state.phase !== 'roundEnd' && state.phase !== 'learn') return state;
      if (state.phase === 'roundEnd' && state.round === 0) return { ...state, phase: 'learn' };
      if (state.round === ROUNDS.length - 1) return { ...state, phase: 'gameOver' };
      return {
        ...state,
        round: state.round + 1,
        roundFresh: true,
        hat: shuffle(state.deck, rng),
        phase: 'ready',
      };
  }
}
