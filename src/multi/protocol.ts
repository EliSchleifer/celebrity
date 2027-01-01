import type { Action } from '../game/engine.ts';
import type { Room } from './room.ts';

/** The clue-giver's clock. Sent when it starts, pauses, resumes or loses time to a skip. */
export type Clock = { turn: number; left: number; paused: boolean };

export type Message =
  /** Host to guest: the whole room, and which player you are. */
  | { type: 'room'; you: string; room: Room }
  /** Guest to host: requests. */
  | { type: 'pick'; team: number }
  | { type: 'act'; action: Action }
  /** Clue-giver to everyone, relayed by the host. */
  | { type: 'clock'; clock: Clock };
