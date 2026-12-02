/**
 * The paywall's Back button reaches the JS host as Back, not as a close.
 *
 * Both native SDKs used to send a Back tap down the close's path, so a host saw one
 * `onPaywallDismissed` and could not tell Back from Close. Native now emits `onPaywallBack` first and
 * `onPaywallDismissed` after it (the paywall still leaves the screen). This wrapper only forwards, so
 * what it must prove is that the event it is handed reaches the host's `onPaywallBack`, in that order,
 * with its paywall id — and that a close still arrives as a close alone.
 */

const listenersByEvent = new Map<string, Array<(payload: unknown) => void>>();

function emitterFor(event: string) {
  return (listener: (payload: unknown) => void) => {
    const list = listenersByEvent.get(event) ?? [];
    list.push(listener);
    listenersByEvent.set(event, list);
    return { remove: () => listenersByEvent.set(event, (listenersByEvent.get(event) ?? []).filter((l) => l !== listener)) };
  };
}

const EVENTS = [
  'onInitDegraded', 'onHostCallback', 'onRemoteConfigChanged', 'onFeatureFlagsChanged',
  'onOnboardingStarted', 'onOnboardingStepChanged', 'onOnboardingCompleted', 'onOnboardingDismissed',
  'onPermissionResult', 'onPaywallPresented', 'onPaywallDismissed', 'onPaywallBack', 'onPaywallAction',
  'onPaywallPurchaseStarted', 'onPaywallPurchaseCompleted', 'onPaywallPurchaseFailed',
  'onPaywallRestoreStarted', 'onPaywallRestoreCompleted', 'onPaywallRestoreFailed',
  'onPostPurchaseDeepLink', 'onPostPurchaseNextStep', 'onSurveyPresented', 'onSurveyCompleted',
  'onSurveyDismissed', 'onMessageShown', 'onMessageAction', 'onMessageDismissed',
  'onPushTokenRegistered', 'onPushReceived', 'onPushTapped', 'onDeepLinkReceived',
  'onSdkRuntimeLocked', 'onSdkRuntimeUnlocked', 'onScreenPresented', 'onScreenDismissed',
  'onFlowCompleted', 'onWebEntitlementChanged', 'onEntitlementsChanged', 'onPurchaseCompleted',
  'onPurchaseFailed', 'onRestoreCompleted', 'onBillingUnavailable',
];

const mockModule: Record<string, unknown> = {
  configure: jest.fn().mockResolvedValue(undefined),
  shutdown: jest.fn().mockResolvedValue(undefined),
  respondToHostCallback: jest.fn(),
};
for (const event of EVENTS) mockModule[event] = emitterFor(event);

jest.mock('react-native', () => ({
  TurboModuleRegistry: { get: () => mockModule, getEnforcing: () => mockModule },
  Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios ?? spec.default },
}));

import { AppDNA } from '../src/index';
import { removeAllDelegateListeners } from '../src/nativeModule';

beforeEach(() => {
  removeAllDelegateListeners();
  listenersByEvent.clear();
});

/** The payloads the native forwarders emit — see AppdnaDelegates.kt / AppdnaDelegates.swift. */
function emitNative(event: string, payload: Record<string, unknown>) {
  for (const listener of listenersByEvent.get(event) ?? []) listener(payload);
}

describe('the paywall Back button reaches the JS host as Back', () => {
  it('forwards onPaywallBack, then onPaywallDismissed, with the paywall id', () => {
    const seen: string[] = [];
    AppDNA.paywall.setDelegate({
      onPaywallBack: (id: string) => seen.push(`back:${id}`),
      onPaywallDismissed: (id: string) => seen.push(`dismissed:${id}`),
    });

    // The order native emits them in on a Back tap.
    emitNative('onPaywallBack', { paywallId: 'pw_back' });
    emitNative('onPaywallDismissed', { paywallId: 'pw_back' });

    expect(seen).toEqual(['back:pw_back', 'dismissed:pw_back']);
  });

  it('a close is still a close: no onPaywallBack without the native Back event', () => {
    const seen: string[] = [];
    AppDNA.paywall.setDelegate({
      onPaywallBack: (id: string) => seen.push(`back:${id}`),
      onPaywallDismissed: (id: string) => seen.push(`dismissed:${id}`),
    });

    emitNative('onPaywallDismissed', { paywallId: 'pw_close' });

    expect(seen).toEqual(['dismissed:pw_close']);
  });

  it('a host that implements only onPaywallDismissed still hears the paywall leave', () => {
    const seen: string[] = [];
    AppDNA.paywall.setDelegate({ onPaywallDismissed: (id: string) => seen.push(id) });

    emitNative('onPaywallBack', { paywallId: 'pw_back' });
    emitNative('onPaywallDismissed', { paywallId: 'pw_back' });

    expect(seen).toEqual(['pw_back']);
  });
});
