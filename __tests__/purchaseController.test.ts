/**
 * SPEC-557 — a JS purchase controller answers native's purchase / restore requests.
 *
 * Native sends `onHostCallback` with hook `purchaseControllerPurchase` / `purchaseControllerRestore`
 * and decodes the JSON reply into its outcome. These tests pin what lands in
 * `respondToHostCallback`, and that setting / removing a controller toggles native.
 */

const mockReplies: Array<{ callbackId: string; resultJson: string }> = [];
const mockEnabled: boolean[] = [];
let mockHostCallbackListener: ((event: unknown) => void) | undefined;

const mockModule = {
  respondToHostCallback: (callbackId: string, resultJson: string) => {
    mockReplies.push({ callbackId, resultJson });
  },
  setPurchaseControllerEnabled: (enabled: boolean) => {
    mockEnabled.push(enabled);
  },
  onHostCallback: (listener: (event: unknown) => void) => {
    mockHostCallbackListener = listener;
    return { remove: () => undefined };
  },
  onInitDegraded: () => ({ remove: () => undefined }),
};

jest.mock('react-native', () => ({
  TurboModuleRegistry: { get: () => mockModule, getEnforcing: () => mockModule },
  Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios ?? spec.default },
}));

import { AppDNABilling } from '../src/billing';
import type { AppDNAPurchaseController } from '../src/billing';
import { __resetHostCallbacksForTesting } from '../src/hostCallbacks';

async function fire(hook: string, args: Record<string, unknown>, callbackId = 'e1:1') {
  mockHostCallbackListener?.({ callbackId, hook, argsJson: JSON.stringify(args) });
  await new Promise((resolve) => setImmediate(resolve));
  await new Promise((resolve) => setImmediate(resolve));
}

function lastReply(): unknown {
  return JSON.parse(mockReplies[mockReplies.length - 1].resultJson);
}

describe('AppDNABilling.setPurchaseController', () => {
  beforeEach(() => {
    mockReplies.length = 0;
    mockEnabled.length = 0;
    __resetHostCallbacksForTesting?.();
  });

  it('enables native and answers a purchase with the controller outcome and the paywall id', async () => {
    const calls: Array<[string, string | null]> = [];
    const controller: AppDNAPurchaseController = {
      purchase: async (productId, ctx) => {
        calls.push([productId, ctx.paywallId]);
        return { type: 'purchased', transactionId: 'TX-1' };
      },
      restorePurchases: async () => ({ type: 'restored', productIds: ['pro'] }),
    };
    AppDNABilling.setPurchaseController(controller);
    expect(mockEnabled).toEqual([true]);

    await fire('purchaseControllerPurchase', { productId: 'pro_monthly', paywallId: 'pw_1' });
    expect(calls).toEqual([['pro_monthly', 'pw_1']]);
    expect(lastReply()).toEqual({ type: 'purchased', transactionId: 'TX-1' });

    await fire('purchaseControllerRestore', {}, 'e1:2');
    expect(lastReply()).toEqual({ type: 'restored', productIds: ['pro'] });
  });

  it('turns a throwing controller into a failed outcome, never a purchase', async () => {
    AppDNABilling.setPurchaseController({
      purchase: async () => {
        throw new Error('card declined');
      },
      restorePurchases: async () => {
        throw new Error('offline');
      },
    });
    await fire('purchaseControllerPurchase', { productId: 'p', paywallId: null });
    expect(lastReply()).toEqual({ type: 'failed', message: 'card declined' });
    await fire('purchaseControllerRestore', {}, 'e1:2');
    expect(lastReply()).toEqual({ type: 'failed', message: 'offline' });
  });

  it('removing the controller disables native and stops answering (native then reads it as a failure)', async () => {
    AppDNABilling.setPurchaseController({
      purchase: async () => ({ type: 'cancelled' }),
      restorePurchases: async () => ({ type: 'restored', productIds: [] }),
    });
    AppDNABilling.setPurchaseController(null);
    expect(mockEnabled).toEqual([true, false]);
    await fire('purchaseControllerPurchase', { productId: 'p' });
    const reply = lastReply() as Record<string, unknown>;
    expect(reply?.type).toBeUndefined();
  });
});
