/**
 * #2759 — when the native deep-link forwarder is registered.
 *
 * Native used to register the RN deep-link forwarder at `configure`, which then emitted every link into whatever JS
 * listeners existed — none, on a cold launch from a push, so the link was lost. Now native registers it only when the
 * facade says, through the INTERNAL `deepLinksDelegateReady(ready)`, that JS has a deep-link delegate; until then the
 * native SDK HOLDS the link, and registering delivers it. The facade tells native:
 *
 *   - on every `deepLinks.setDelegate`, AFTER the `onDeepLinkReceived` listener exists (so a held link finds it);
 *   - again after `configure()` resolves (native builds a fresh forwarder at every configure);
 *   - and `shutdown()` resets the latch.
 */

const listenersByEvent = new Map<string, Array<(payload: unknown) => void>>();
const calls: Array<{ method: string; args: unknown[] }> = [];

function emitterFor(event: string) {
  return (listener: (payload: unknown) => void) => {
    const list = listenersByEvent.get(event) ?? [];
    list.push(listener);
    listenersByEvent.set(event, list);
    return {
      remove: () => {
        const current = listenersByEvent.get(event) ?? [];
        const at = current.indexOf(listener);
        if (at >= 0) current.splice(at, 1);
      },
    };
  };
}

const EVENTS = [
  'onInitDegraded', 'onHostCallback', 'onRemoteConfigChanged', 'onFeatureFlagsChanged', 'onEntitlementsChanged',
  'onPurchaseCompleted', 'onPurchaseFailed', 'onRestoreCompleted', 'onBillingUnavailable', 'onDeepLinkReceived',
];

const mockModule: Record<string, unknown> = {
  configure: jest.fn(async () => {
    calls.push({ method: 'configure', args: [] });
  }),
  shutdown: jest.fn(async () => {
    calls.push({ method: 'shutdown', args: [] });
  }),
  startEntitlementObserver: jest.fn().mockResolvedValue(undefined),
  billingDelegateReady: () => undefined,
  respondToHostCallback: jest.fn(),
  deepLinksDelegateReady: (ready: boolean) => {
    // Recorded with the number of live `onDeepLinkReceived` listeners AT THE MOMENT of the call.
    calls.push({ method: 'deepLinksDelegateReady', args: [ready, (listenersByEvent.get('onDeepLinkReceived') ?? []).length] });
    // Native delivers a held link the moment it is told JS is ready: model that, so the test proves it lands.
    if (ready) for (const l of listenersByEvent.get('onDeepLinkReceived') ?? []) l({ url: 'myapp://settings', params: { appdna_source: 'push' } });
  },
};
for (const event of EVENTS) mockModule[event] = emitterFor(event);

jest.mock('react-native', () => ({
  TurboModuleRegistry: { get: () => mockModule, getEnforcing: () => mockModule },
  Platform: { OS: 'android', select: (spec: Record<string, unknown>) => spec.android ?? spec.default },
}));

import { AppDNA } from '../src/index';
import { removeAllDelegateListeners } from '../src/nativeModule';

const readyCalls = () => calls.filter((c) => c.method === 'deepLinksDelegateReady').map((c) => c.args[0]);

beforeEach(() => {
  removeAllDelegateListeners();
  listenersByEvent.clear();
  calls.length = 0;
});

describe('deepLinksDelegateReady — #2759', () => {
  it('setDelegate says ready AFTER its listener exists, so the link native held reaches the delegate', () => {
    const got: Array<[string, Record<string, unknown>]> = [];
    AppDNA.deepLinks.setDelegate({ onDeepLinkReceived: (url, params) => got.push([url, params]) });
    const last = calls.filter((c) => c.method === 'deepLinksDelegateReady').pop();
    expect(last?.args).toEqual([true, 1]);
    expect(got).toEqual([['myapp://settings', { appdna_source: 'push' }]]);
  });

  it('setDelegate(null) says not ready', () => {
    AppDNA.deepLinks.setDelegate({ onDeepLinkReceived: () => undefined });
    AppDNA.deepLinks.setDelegate(null);
    expect(readyCalls()).toEqual([true, false]);
  });

  it('configure() re-sends the latest value once native is configured', async () => {
    AppDNA.deepLinks.setDelegate({ onDeepLinkReceived: () => undefined });
    calls.length = 0;
    await AppDNA.configure('adn_test_placeholder');
    const order = calls.map((c) => c.method);
    expect(order.indexOf('configure')).toBeLessThan(order.indexOf('deepLinksDelegateReady'));
    expect(readyCalls()).toEqual([true]);
  });

  it('shutdown() resets it: the next configure() does not claim ready', async () => {
    AppDNA.deepLinks.setDelegate({ onDeepLinkReceived: () => undefined });
    await AppDNA.shutdown();
    calls.length = 0;
    await AppDNA.configure('adn_test_placeholder');
    expect(readyCalls()).toEqual([false]);
  });

  it('is internal — not on the public deepLinks facade', () => {
    expect((AppDNA.deepLinks as unknown as Record<string, unknown>).deepLinksDelegateReady).toBeUndefined();
  });
});
