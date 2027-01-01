import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import type { Action } from '../game/engine.ts';
import type { Clock, Message } from './protocol.ts';
import { HOST, newRoom, roomReduce, type Room, type RoomEvent } from './room.ts';
import { transport, type Peer } from './transport';

type Mode = 'solo' | 'host' | 'browsing' | 'guest';

type State = {
  mode: Mode;
  /** This phone's player id within the room. */
  me: string;
  /** Null only while a guest has no host. */
  room: Room | null;
  clock: Clock | null;
  /** Nearby games found while browsing. */
  found: Peer[];
  /** Why browsing restarted or nothing connects, for the join screen. */
  notice: string | null;
};

const SOLO: State = { mode: 'solo', me: HOST, room: newRoom('This phone'), clock: null, found: [], notice: null };

function createSession(publish: (state: State) => void) {
  let state = SOLO;
  let hostId = '';

  const set = (patch: Partial<State>) => {
    state = { ...state, ...patch };
    publish(state);
  };
  const post = (id: string, message: Message) => transport?.send(id, JSON.stringify(message));
  const guests = () => state.room?.players.filter((p) => p.id !== HOST) ?? [];

  /** Host only: change the room, then send everyone the new copy. */
  const apply = (event: RoomEvent) => {
    if (!state.room) return;
    const room = roomReduce(state.room, event);
    if (room === state.room) return;
    set({ room });
    guests().forEach((p) => post(p.id, { type: 'room', you: p.id, room }));
  };

  const shareClock = (clock: Clock, from: string) => {
    if (state.room?.holder !== from) return;
    set({ clock });
    guests().forEach((p) => p.id !== from && post(p.id, { type: 'clock', clock }));
  };

  const session = {
    /** Ends any multi-phone session and goes back to playing on this phone alone. */
    leave() {
      if (state === SOLO) return;
      transport?.stop();
      state = SOLO;
      publish(state);
    },

    host(name: string) {
      set({ ...SOLO, mode: 'host', room: newRoom(name) });
      transport?.host(name, {
        onConnect: (peer) => apply({ type: 'join', ...peer }),
        onDisconnect: (id) => apply({ type: 'leave', id }),
        onError: (notice) => set({ notice }),
        onText(from, text) {
          const message = JSON.parse(text) as Message;
          if (message.type === 'pick') apply({ type: 'pick', id: from, team: message.team });
          if (message.type === 'act') apply({ type: 'act', from, action: message.action });
          if (message.type === 'clock') shareClock(message.clock, from);
        },
      });
    },

    browse(name: string, notice: string | null = null) {
      set({ ...SOLO, mode: 'browsing', me: '', room: null, notice });
      transport?.browse(name, {
        onFound: (peer) => set({ found: [...state.found.filter((p) => p.id !== peer.id), peer] }),
        onLost: (id) => set({ found: state.found.filter((p) => p.id !== id) }),
        onConnect: (peer) => {
          hostId = peer.id;
        },
        onDisconnect(id) {
          // Also fires when an attempt to join fails.
          if (state.mode === 'guest' && id !== hostId) return;
          session.browse(
            name,
            state.mode === 'guest' ? 'Lost the host. Tap the game to rejoin.' : "Couldn't join. Try again.",
          );
        },
        onError: (message) => set({ notice: message }),
        onText(from, text) {
          const message = JSON.parse(text) as Message;
          if (from !== hostId) return;
          if (message.type === 'room') set({ mode: 'guest', me: message.you, room: message.room, notice: null });
          if (message.type === 'clock') set({ clock: message.clock });
        },
      });
    },

    join: (id: string) => transport?.connect(id),

    setTeams: (teams: string[]) => apply({ type: 'teams', teams }),

    pickTeam(team: number) {
      if (state.mode === 'guest') post(hostId, { type: 'pick', team });
      else apply({ type: 'pick', id: HOST, team });
    },

    dispatch(action: Action) {
      if (state.mode === 'guest') post(hostId, { type: 'act', action });
      else apply({ type: 'act', from: HOST, action });
    },

    sendClock(clock: Clock) {
      if (state.mode === 'guest') post(hostId, { type: 'clock', clock });
      else shareClock(clock, HOST);
    },
  };
  return session;
}

type Session = State & ReturnType<typeof createSession> & { available: boolean };

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(SOLO);
  const [session] = useState(() => createSession(setState));
  const leave = useRef(session.leave);
  useEffect(() => leave.current, []);

  const value = useMemo(() => ({ ...state, ...session, available: transport !== null }), [state, session]);
  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession(): Session {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession must be used inside SessionProvider');
  return value;
}
