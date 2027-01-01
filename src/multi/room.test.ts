import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Action } from '../game/engine.ts';
import { canAct, HOST, newRoom, roomReduce, type Room, type RoomEvent } from './room.ts';

const run = (room: Room, ...events: RoomEvent[]) => events.reduce(roomReduce, room);
const act = (from: string, type: Exclude<Action['type'], 'newGame' | 'toggle'>): RoomEvent => ({
  type: 'act',
  from,
  action: { type } as Action,
});
const teams = ['Red', 'Blue'];
const deck = ['a', 'b', 'c'].map((name) => ({ name, description: '' }));
const deal = (from = HOST): RoomEvent => ({
  type: 'act',
  from,
  action: { type: 'newGame', teams, seconds: 30, shuffle: true, deck },
});

/** Host on Red, ann and bob on Blue. */
const threePhones = () =>
  run(
    newRoom('Host'),
    { type: 'teams', teams },
    { type: 'join', id: 'ann', name: 'Ann' },
    { type: 'join', id: 'bob', name: 'Bob' },
    { type: 'pick', id: HOST, team: 0 },
    { type: 'pick', id: 'ann', team: 1 },
    { type: 'pick', id: 'bob', team: 1 },
    deal(),
  );

test('a single phone runs every turn', () => {
  let room = run(newRoom('Me'), { type: 'teams', teams }, deal());
  assert.ok(canAct(room, HOST));
  room = run(room, act(HOST, 'startTurn'), act(HOST, 'timeUp'), act(HOST, 'acceptTurn'));
  assert.equal(room.game?.team, 1);
  assert.ok(canAct(room, HOST));
});

test('only a phone on the team that is up can start', () => {
  const room = threePhones();
  assert.equal(run(room, act('ann', 'startTurn')), room);
  assert.equal(run(room, act(HOST, 'startTurn')).holder, HOST);
});

test('once a teammate starts, only that phone holds the cards', () => {
  let room = run(threePhones(), act(HOST, 'startTurn'), act(HOST, 'timeUp'), act(HOST, 'acceptTurn'));
  assert.ok(canAct(room, 'ann') && canAct(room, 'bob') && !canAct(room, HOST));
  room = run(room, act('bob', 'startTurn'));
  assert.equal(room.holder, 'bob');
  assert.ok(!canAct(room, 'ann'));
  assert.equal(run(room, act('ann', 'correct'), act('ann', 'startTurn')), room);
  assert.equal(run(room, act('bob', 'timeUp')).holder, 'bob');
});

test('guests cannot deal or advance the round', () => {
  const room = threePhones();
  assert.equal(run(room, deal('ann')), room);
  const done = run(
    room,
    act(HOST, 'startTurn'),
    act(HOST, 'correct'),
    act(HOST, 'correct'),
    act(HOST, 'correct'),
    act(HOST, 'acceptTurn'),
  );
  assert.equal(done.game?.phase, 'roundEnd');
  assert.equal(run(done, act('ann', 'nextRound')), done);
  assert.equal(run(done, act(HOST, 'nextRound')).game?.phase, 'learn');
});

test('if the clue-giver drops out, the turn stops and a teammate reviews it', () => {
  let room = run(
    threePhones(),
    act(HOST, 'startTurn'),
    act(HOST, 'timeUp'),
    act(HOST, 'acceptTurn'),
    act('bob', 'startTurn'),
  );
  room = run(room, { type: 'leave', id: 'bob' });
  assert.equal(room.game?.phase, 'review');
  assert.ok(canAct(room, 'ann'));
  room = run(room, { type: 'leave', id: 'ann' });
  assert.ok(canAct(room, HOST));
});

test('choosing fewer teams clears picks that no longer exist', () => {
  let room = run(newRoom('Host'), { type: 'teams', teams: ['A', 'B', 'C'] }, { type: 'pick', id: HOST, team: 2 });
  room = run(room, { type: 'teams', teams });
  assert.equal(room.players[0].team, null);
});
