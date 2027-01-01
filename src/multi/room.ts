// A room is one game and the phones playing it. The host phone owns the room and is the only
// one that changes it; every other phone sends requests and shows the copy it gets back.
// Playing on a single phone is just a room with only the host in it.

import { reduce, type Action, type GameState } from '../game/engine.ts';

export const HOST = 'host';

export type Player = { id: string; name: string; team: number | null };

export type Room = {
  teams: string[];
  players: Player[];
  /** The phone giving clues, and reviewing afterwards. Null between turns. */
  holder: string | null;
  game: GameState | null;
};

export type RoomEvent =
  | { type: 'teams'; teams: string[] }
  | { type: 'join'; id: string; name: string }
  | { type: 'leave'; id: string }
  | { type: 'pick'; id: string; team: number }
  | { type: 'act'; from: string; action: Action };

export const newRoom = (hostName: string): Room => ({
  teams: [],
  players: [{ id: HOST, name: hostName, team: null }],
  holder: null,
  game: null,
});

/**
 * Whether this phone runs the current turn. Before a turn that is any phone on the team that is
 * up, then only the one that started. A team with no phone of its own borrows the host's.
 */
export function canAct(room: Room, id: string): boolean {
  if (!room.game) return false;
  if (room.holder) return room.holder === id;
  const onTeam = room.players.filter((p) => p.team === room.game!.team);
  return onTeam.length ? onTeam.some((p) => p.id === id) : id === HOST;
}

export function roomReduce(room: Room, event: RoomEvent): Room {
  switch (event.type) {
    case 'teams':
      return {
        ...room,
        teams: event.teams,
        players: room.players.map((p) => (p.team !== null && p.team >= event.teams.length ? { ...p, team: null } : p)),
        holder: null,
        game: null,
      };

    case 'join':
      if (room.players.some((p) => p.id === event.id)) return room;
      return { ...room, players: [...room.players, { id: event.id, name: event.name, team: null }] };

    case 'leave': {
      const players = room.players.filter((p) => p.id !== event.id);
      if (players.length === room.players.length) return room;
      if (room.holder !== event.id) return { ...room, players };
      // The clue-giver's phone dropped out: stop the turn and let a teammate or the host review it.
      return { ...room, players, holder: null, game: reduce(room.game, { type: 'timeUp' }) };
    }

    case 'pick':
      if (event.team < 0 || event.team >= room.teams.length) return room;
      return { ...room, players: room.players.map((p) => (p.id === event.id ? { ...p, team: event.team } : p)) };

    case 'act': {
      const { from, action } = event;
      const hostOnly = action.type === 'newGame' || action.type === 'nextRound';
      if (hostOnly ? from !== HOST : !canAct(room, from)) return room;
      const game = reduce(room.game, action);
      if (game === room.game) return room;
      const inTurn = game?.phase === 'turn' || game?.phase === 'review';
      return { ...room, game, holder: inTurn ? from : null };
    }
  }
}
