import assert from 'node:assert/strict';
import { test } from 'node:test';

import { NAMES } from '../data/names.ts';
import { drawDeck, leaders, reduce, totalScore, type Action, type GameState } from './engine.ts';

const play = (state: GameState | null, ...actions: Action['type'][]) =>
  actions.reduce((s, type) => reduce(s, { type } as Action), state)!;

const newGame = (deck = ['a', 'b', 'c']) =>
  reduce(null, { type: 'newGame', teams: ['Red', 'Blue'], seconds: 30, deck })!;

test('starter deck has 97 unique names', () => {
  assert.equal(NAMES.length, 97);
  assert.equal(new Set(NAMES).size, 97);
});

test('guessing every card ends the turn, then the round', () => {
  let s = play(newGame(), 'startTurn', 'correct', 'correct', 'correct');
  assert.equal(s.phase, 'review');
  s = play(s, 'acceptTurn');
  assert.equal(s.phase, 'roundEnd');
  assert.deepEqual(s.scores, [[3, 0, 0], [0, 0, 0]]);
});

test('next round refills the hat and the other team starts', () => {
  const s = play(newGame(), 'startTurn', 'correct', 'correct', 'correct', 'acceptTurn', 'nextRound');
  assert.equal(s.round, 1);
  assert.equal(s.team, 1);
  assert.equal(s.roundFresh, true);
  assert.deepEqual([...s.hat].sort(), ['a', 'b', 'c']);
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
  const rejected = s.results[1].name;
  s = reduce(s, { type: 'toggle', index: 1 })!;
  s = play(s, 'acceptTurn');
  assert.equal(s.phase, 'ready');
  assert.deepEqual(s.hat, [rejected]);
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
  }
  assert.equal(s.phase, 'gameOver');
  assert.equal(totalScore(s, 0) + totalScore(s, 1), 9);
  assert.deepEqual(leaders(s), [1]);
});

test('drawDeck avoids recently used names until it runs out', () => {
  const names = ['a', 'b', 'c', 'd'];
  assert.deepEqual(drawDeck(names, 2, new Set(['a', 'b'])).sort(), ['c', 'd']);
  assert.equal(new Set(drawDeck(names, 4, new Set(['a', 'b', 'c']))).size, 4);
});
