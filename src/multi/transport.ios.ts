import { isRunningInExpoGo } from 'expo';

import type { Handlers, Transport } from './transport';

// Apple's Multipeer Connectivity: Bluetooth and peer-to-peer Wi-Fi, no router or internet needed.

type Nearby = typeof import('expo-nearby-connections');

function create(nearby: Nearby): Transport {
  let unsubscribe: (() => void)[] = [];
  let live = false;
  let report: Handlers['onError'] = () => {};

  const fail = (error: unknown) => report(error instanceof Error ? error.message : String(error));

  const stop = () => {
    unsubscribe.forEach((off) => off());
    unsubscribe = [];
    if (live) nearby.disconnect().catch(() => {});
    live = false;
  };

  const listen = (handlers: Handlers) => {
    stop();
    live = true;
    report = handlers.onError;
    unsubscribe = [
      nearby.onConnected(({ peerId, name }) => handlers.onConnect({ id: peerId, name })),
      nearby.onDisconnected(({ peerId }) => handlers.onDisconnect(peerId)),
      nearby.onTextReceived(({ peerId, text }) => handlers.onText(peerId, text)),
    ];
  };

  return {
    stop,
    host(name, handlers) {
      listen(handlers);
      // Joining is a tap on a phone in the same room, so let everyone in.
      unsubscribe.push(nearby.onInvitationReceived(({ peerId }) => nearby.acceptConnection(peerId).catch(fail)));
      nearby.startAdvertise(name).catch(fail);
    },
    browse(name, handlers) {
      listen(handlers);
      unsubscribe.push(
        nearby.onPeerFound(({ peerId, name: found }) => handlers.onFound?.({ id: peerId, name: found })),
        nearby.onPeerLost(({ peerId }) => handlers.onLost?.(peerId)),
      );
      nearby.startDiscovery(name).catch(fail);
    },
    connect: (id) => void nearby.requestConnection(id).catch(fail),
    // A send can only fail because the peer is gone, which onDisconnected reports.
    send: (id, text) => void nearby.sendText(id, text).catch(() => {}),
  };
}

// Expo Go doesn't contain the native module, and importing it there throws.
export const transport: Transport | null = isRunningInExpoGo()
  ? null
  : // eslint-disable-next-line @typescript-eslint/no-require-imports
    create(require('expo-nearby-connections') as Nearby);
