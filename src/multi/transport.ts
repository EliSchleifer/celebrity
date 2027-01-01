export type Peer = { id: string; name: string };

export type Handlers = {
  /** Joining: a nearby game appeared or went away. */
  onFound?: (peer: Peer) => void;
  onLost?: (id: string) => void;
  onConnect: (peer: Peer) => void;
  onDisconnect: (id: string) => void;
  onText: (from: string, text: string) => void;
  onError: (message: string) => void;
};

/** Finds nearby phones and carries text between them. */
export type Transport = {
  host: (name: string, handlers: Handlers) => void;
  browse: (name: string, handlers: Handlers) => void;
  connect: (id: string) => void;
  send: (id: string, text: string) => void;
  stop: () => void;
};

// Android: not supported yet. See transport.ios.ts and transport.web.ts.
export const transport: Transport | null = null;
