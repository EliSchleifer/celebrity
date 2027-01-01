import assert from 'node:assert/strict';
import { test } from 'node:test';

import { leaders, reduce, totalScore, type Action, type Card, type GameState } from './engine.ts';

const play = (state: GameState | null, ...actions: Action['type'][]) =>
  actions.reduce((s, type) => reduce(s, { type } as Action), state)!;

const names = (cards: Card[]) => cards.map((c) => c.name);

const newGame = (deck = ['a', 'b', 'c'], shuffle = true) =>
  reduce(null, {
    type: 'newGame',
    teams: ['Red', 'Blue'],
    seconds: 30,
    shuffle,
    deck: deck.map((name) => ({ name, description: `About ${name}.` })),
  })!;

test('guessing every card ends the turn, then the round', () => {
  let s = play(newGame(), 'startTurn', 'correct', 'correct', 'correct');
  assert.equal(s.phase, 'review');
  s = play(s, 'acceptTurn');
  assert.equal(s.phase, 'roundEnd');
  assert.deepEqual(s.scores, [
    [3, 0, 0],
    [0, 0, 0],
  ]);
});

test('next round refills the hat and the other team starts', () => {
  const s = play(newGame(), 'startTurn', 'correct', 'correct', 'correct', 'acceptTurn', 'nextRound', 'nextRound');
  assert.equal(s.round, 1);
  assert.equal(s.team, 1);
  assert.equal(s.roundFresh, true);
  assert.deepEqual(names(s.hat).sort(), ['a', 'b', 'c']);
});

test('skip sends the card to the bottom of the hat', () => {
  const s = play(newGame(), 'startTurn');
  const [first, second, third] = s.hat;
  assert.deepEqual(play(s, 'skip').hat, [second, third, first]);
});

test('the last card cannot be skipped', () => {
  const s = play(newGame(['a']), 'startTurn');
  assert.equal(play(s, 'skip'), s);
});

test('time up returns the unguessed card to the hat and passes the phone', () => {
  const s = play(newGame(), 'startTurn', 'correct', 'timeUp', 'acceptTurn');
  assert.equal(s.phase, 'ready');
  assert.equal(s.team, 1);
  assert.equal(s.hat.length, 2);
  assert.equal(totalScore(s, 0), 1);
});

test('a last-second guess can be credited in review', () => {
  let s = play(newGame(['a']), 'startTurn', 'timeUp');
  s = reduce(s, { type: 'toggle', index: 0 })!;
  s = play(s, 'acceptTurn');
  assert.equal(s.phase, 'roundEnd');
  assert.equal(totalScore(s, 0), 1);
});

test('rejecting a card in review puts it back, even if the hat was empty', () => {
  let s = play(newGame(), 'startTurn', 'correct', 'correct', 'correct');
  const rejected = s.results[1].card.name;
  s = reduce(s, { type: 'toggle', index: 1 })!;
  s = play(s, 'acceptTurn');
  assert.equal(s.phase, 'ready');
  assert.deepEqual(names(s.hat), [rejected]);
  assert.equal(totalScore(s, 0), 2);
});

test('late taps after the buzzer are ignored', () => {
  const s = play(newGame(), 'startTurn', 'timeUp');
  assert.equal(play(s, 'correct', 'skip', 'timeUp'), s);
});

test('three rounds end the game with every card scored once per round', () => {
  let s = newGame();
  for (let r = 0; r < 3; r++) {
    s = play(s, 'startTurn', 'correct', 'timeUp', 'acceptTurn');
    s = play(s, 'startTurn', 'correct', 'correct', 'acceptTurn', 'nextRound');
    if (s.phase === 'learn') s = play(s, 'nextRound');
  }
  assert.equal(s.phase, 'gameOver');
  assert.equal(totalScore(s, 0) + totalScore(s, 1), 9);
  assert.deepEqual(leaders(s), [1]);
});

test('the learn step comes after round one only', () => {
  const round = ['startTurn', 'correct', 'correct', 'correct', 'acceptTurn', 'nextRound'] as const;
  let s = play(newGame(), ...round);
  assert.equal(s.phase, 'learn');
  assert.equal(s.round, 0);
  s = play(s, 'nextRound', ...round);
  assert.equal(s.phase, 'ready');
  assert.equal(s.round, 2);
});

test('a second swipe on a card that has already gone is ignored', () => {
  const s = play(newGame(), 'startTurn');
  const name = s.hat[0].name;
  const once = reduce(s, { type: 'correct', name })!;
  assert.equal(reduce(once, { type: 'correct', name }), once);
  assert.equal(reduce(once, { type: 'skip', name }), once);
});

test('with shuffle off, the next team carries on in order and misses go to the bottom', () => {
  const s = play(newGame(['a', 'b', 'c', 'd'], false), 'startTurn', 'correct');
  const [cutOff, next, last] = names(s.hat);
  assert.deepEqual(names(play(s, 'timeUp', 'acceptTurn').hat), [next, last, cutOff]);
});

test('the card cut off by the buzzer never opens the next turn', () => {
  for (const shuffle of [true, false]) {
    for (let i = 0; i < 200; i++) {
      const s = play(newGame(['a', 'b', 'c'], shuffle), 'startTurn', 'timeUp');
      const cutOff = s.results[0].card.name;
      const next = play(s, 'acceptTurn');
      assert.equal(next.hat.length, 3);
      assert.notEqual(next.hat[0].name, cutOff);
    }
  }
});
