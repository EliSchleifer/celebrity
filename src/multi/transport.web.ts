import type { Handlers, Transport } from './transport';

// For testing: windows of the same browser act as nearby phones. Off unless the
// EXPO_PUBLIC_WEB_NEARBY variable is set, because it can't reach a real second phone.

type Packet = {
  kind: 'seek' | 'advert' | 'join' | 'welcome' | 'text' | 'bye';
  from: string;
  to?: string;
  name: string;
  text?: string;
};

function create(): Transport {
  let channel: BroadcastChannel | null = null;
  let me = { id: '', name: '' };
  const peers = new Set<string>();

  const post = (kind: Packet['kind'], to?: string, text?: string) =>
    channel?.postMessage({ kind, from: me.id, to, name: me.name, text } satisfies Packet);

  const stop = () => {
    post('bye');
    channel?.close();
    channel = null;
    peers.clear();
  };

  const open = (name: string, hosting: boolean, handlers: Handlers) => {
    stop();
    me = { id: Math.random().toString(36).slice(2), name };
    channel = new BroadcastChannel('celebrity');
    channel.onmessage = ({ data }: MessageEvent<Packet>) => {
      const { kind, from, to, text = '' } = data;
      if (to && to !== me.id) return;
      const peer = { id: from, name: data.name };
      if (kind === 'seek' && hosting) post('advert', from);
      if (kind === 'advert' && !hosting) handlers.onFound?.(peer);
      if (kind === 'join' && hosting) {
        peers.add(from);
        post('welcome', from);
        handlers.onConnect(peer);
      }
      if (kind === 'welcome') {
        peers.add(from);
        handlers.onConnect(peer);
      }
      if (kind === 'text' && peers.has(from)) handlers.onText(from, text);
      if (kind === 'bye') {
        if (peers.delete(from)) handlers.onDisconnect(from);
        else handlers.onLost?.(from);
      }
    };
    post(hosting ? 'advert' : 'seek');
  };

  if (typeof window !== 'undefined') window.addEventListener('pagehide', stop);

  return {
    stop,
    host: (name, handlers) => open(name, true, handlers),
    browse: (name, handlers) => open(name, false, handlers),
    connect: (id) => post('join', id),
    send: (id, text) => post('text', id, text),
  };
}

export const transport: Transport | null = process.env.EXPO_PUBLIC_WEB_NEARBY ? create() : null;
