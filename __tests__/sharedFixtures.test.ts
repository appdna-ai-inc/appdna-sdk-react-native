/**
 * sharedFixtures.test.ts
 *
 * Cross-platform behavioral fixture runner for React Native
 * step 7.
 *
 * Per ADR-001 the React Native TS layer is a THIN WRAPPER. This runner is
 * leg ONE of two, and it verifies the **bridge contract**: for each
 * fixture's `action`, calling the SDK TS facade triggers the expected
 * `AppdnaModule.<x>` invocation with the correct args.
 *
 * IT CANNOT ASSERT `expect`, AND THAT IS STRUCTURAL — NOT A GAP
 * -------------------------------------------------------------
 * A fixture's `expect` block asserts NATIVE behaviour: an audience rule
 * evaluated, a DTO parsed, an envelope built, a step advanced. Here the
 * native module is MOCKED AWAY, so the wrapper has none of that to do —
 * ADR-001 forbids it from having any. The only honest assertion left on
 * this side of the boundary is the call itself. Making jest "assert
 * `expect`" would mean re-implementing the SDK inside the test and
 * asserting the mirror, which is exactly the fiction this branch exists
 * to kill.
 *
 * LEG TWO — `android/src/test/.../SharedFixtureBridgeTest.kt` — is what
 * discharges AC-24: it drives the SAME fixtures through the SAME bridged
 * `AppdnaModule` methods into a REAL, configured native `AppDNA`
 * singleton under Robolectric, and asserts the fixture's `expect` block
 * against the events native actually persisted, the payloads the wrapper
 * actually pushed across the bridge, and the state native actually holds.
 *
 * Which fixtures may claim `rn` — and the recorded reason for every one
 * that may not — lives in `scripts/check-fixture-coverage.ts`
 * (`RN_NATIVE_ONLY`). A wrapper's bridged surface IS the host's API
 * surface, so a fixture whose action is a UI tap, a raw push payload, or
 * a bare audience-rule evaluation has no host entry point on ANY platform.
 *
 *   - track_event   → AppDNA.track(...)                    — AppdnaModule.track
 *   - identify      → AppDNA.identify(...)                 — AppdnaModule.identify
 *   - show_paywall  → AppDNA.paywall.presentByPlacement()  — AppdnaModule.presentPaywallByPlacement
 *   - classify_push → AppDNA.push.isAppDNAMessage() — AppdnaModule.isAppDNAMessage
 *   - tap_push → AppDNA.push.handleTap() — AppdnaModule.handlePushTap
 *   - receive_push (via) → AppDNA.push.handleMessage() — AppdnaModule.handlePushMessage
 *
 * The three push kinds are host API calls since B2, so this runner asserts their
 * BRIDGE CONTRACT only (the call, with the fixture's payload and action id); the `expect` block is
 * proven by the RN Android JVM runner `SharedFixtureBridgeTest.kt`, driving the same module methods
 * into the live native SDK.
 *
 * FIXTURE PATH RESOLUTION
 * -----------------------
 *   1. APPDNA_SDK_FIXTURES_DIR env var (CI sets this absolute path)
 *   2. Walk up from __dirname until packages/sdk-shared-fixtures/ is found
 *   3. Codespace fallback: /workspaces/appdna-ai/packages/sdk-shared-fixtures
 *
 * react-native is mocked module-globally so importing `../src` works
 * without a real RN runtime. See `jest.mock('react-native', ...)` below.
 *
 * © 2026 AppDNA AI, Inc.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import { resolveFixturesRoot } from './fixtureRoot';

// ---- Mock the entire react-native module surface used by ../src --------

interface CapturedCall {
  readonly method: string;
  readonly args: readonly unknown[];
}

const mockCapturedCalls: CapturedCall[] = [];
/** what the fake native module answers `getAnonymousId` with; the facade must hand it back unchanged. */
const mockNativeAnonId = '00000000-0000-4000-8000-0000000a0001';
/** What the facade handed back to the host, per call that returns a value. */
const mockReturned: unknown[] = [];
const mockEventListeners: Map<string, ((data: unknown) => void)[]> = new Map();

/**
 * A stand-in TurboModule. Under the New Architecture the module exposes methods AND, for each event,
 * an emitter PROPERTY that takes a listener and returns a subscription — `onReady` is the one `on*`
 * name that is a method, and this mock reproduces that quirk rather than papering over it.
 */
const mockAppdnaModule = new Proxy(
  {},
  {
    get(_target, methodName: string) {
      if (methodName === 'then') return undefined; // not a thenable

      if (methodName.startsWith('on') && methodName !== 'onReady') {
        return (callback: (data: unknown) => void) => {
          const list = mockEventListeners.get(methodName) ?? [];
          list.push(callback);
          mockEventListeners.set(methodName, list);
          return { remove: () => undefined };
        };
      }

      return (...args: unknown[]) => {
        mockCapturedCalls.push({ method: methodName, args });
        if (methodName === 'waitForAttribution') return Promise.resolve(true);
        return Promise.resolve(methodName === 'getAnonymousId' ? mockNativeAnonId : null);
      };
    },
  },
) as Record<string, (...args: unknown[]) => Promise<unknown>>;

// NO `{ virtual: true }`: react-native is a REAL module (the `react-native` preset provides it).
// Marking a real module's mock virtual corrupts jest's per-worker mock registry — the NEXT test file
// in the same worker then finds react-native "already handled" and its own `jest.mock('react-native')`
// silently no-ops, so it resolves the REAL module whose `TurboModuleRegistry.get('AppdnaModule')`
// returns null → every suite after this one failed with "native module is not available", ordered by
// jest's sequencer. That was the whole flaky-suite bug.
jest.mock('react-native', () => ({
  TurboModuleRegistry: {
    get: () => mockAppdnaModule,
    getEnforcing: () => mockAppdnaModule,
  },
  Platform: { OS: 'ios', select: <T,>(spec: { default?: T; ios?: T; android?: T }) => spec.ios ?? spec.default },
}));

// Import AFTER mock is registered.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { AppDNA } = require('../src');

// ---- Fixture types + loader -------------------------------------------

interface FixtureAction {
  readonly kind: string;
  // arbitrary additional fields
  readonly [k: string]: unknown;
}

interface Fixture {
  readonly id: string;
  readonly category: string;
  readonly description: string;
  readonly platforms: readonly string[];
  readonly setup?: Record<string, unknown>;
  readonly action: FixtureAction;
  readonly expect: {
    readonly events?: ReadonlyArray<{ name: string; properties?: Record<string, unknown> }>;
    readonly delegate_calls?: ReadonlyArray<{ name: string; args?: Record<string, unknown> }>;
    readonly state_after?: Record<string, unknown>;
    readonly errors?: ReadonlyArray<{ type: string; message?: string }>;
  };
}

// Shared with `mapRouteBridge.test.ts`, which used to hardcode a relative path and died on a
// standalone checkout. One resolver so a third copy cannot diverge — see `./fixtureRoot`.

function walkFixtureFiles(root: string): string[] {
  const out: string[] = [];
  const stack: string[] = [root];
  while (stack.length > 0) {
    const dir = stack.pop()!;
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) {
        stack.push(full);
      } else if (stat.isFile() && name.endsWith('.fixture.json')) {
        out.push(full);
      }
    }
  }
  return out.sort();
}

function loadRnFixtures(): Fixture[] {
  const root = resolveFixturesRoot();
  const fixtures: Fixture[] = [];
  for (const filePath of walkFixtureFiles(root)) {
    const raw = fs.readFileSync(filePath, 'utf8');
    const fixture = JSON.parse(raw) as Fixture;
    // The `platforms` list is the whole filter. It used to be `platforms.includes('rn') && category
    // !== 'render' && category !== 'events'` — a runner-side carve-out that silently ignored the four
    // `events` fixtures' own claim to support `rn`. A fixture that says it covers a platform and is
    // skipped by that platform's runner is coverage theater; the fixtures now say `["ios","android"]`.
    if (fixture.platforms.includes('rn')) {
      fixtures.push(fixture);
    }
  }
  return fixtures;
}

// ---- Drivers + assertions ---------------------------------------------

// the consent-signal `script` fixtures. The wrapper's half is the bridge contract: each SDK call in
// every case's script crosses the bridge, in order, as the matching native call. `relaunch`, `reinstall` and
// `advance_clock_ms` are runner operations on a native process — nothing crosses the bridge for them. The
// consent requests themselves are native HTTP, asserted by the native-backed runner (SharedFixtureBridgeTest.kt).
const CONSENT_BRIDGE_METHODS = new Set(['configure', 'setConsent', 'identify', 'reset', 'shutdown']);
type ScriptOp = { kind: string; analytics?: boolean; userId?: string; require_consent?: boolean };

async function runConsentScript(fixture: Fixture): Promise<void> {
  const cases = fixture.action.cases as Array<{ name: string; script: ScriptOp[] }> | undefined;
  if (!cases?.length) throw new Error(`[${fixture.id}] script fixture has no cases`);
  for (const c of cases) {
    mockCapturedCalls.length = 0;
    const expected: Array<{ method: string; args: unknown[] }> = [];
    for (const op of c.script) {
      const before = mockCapturedCalls.length;
      switch (op.kind) {
        case 'configure':
          await AppDNA.configure('adn_test_consent_fixture', 'sandbox', { requireConsent: op.require_consent ?? false });
          expected.push({ method: 'configure', args: ['adn_test_consent_fixture', 'sandbox', { requireConsent: op.require_consent ?? false }] });
          break;
        case 'set_consent':
          await AppDNA.setConsent(op.analytics as boolean);
          expected.push({ method: 'setConsent', args: [op.analytics] });
          break;
        case 'identify':
          await AppDNA.identify(op.userId as string);
          expected.push({ method: 'identify', args: [op.userId, undefined] });
          break;
        case 'reset':
          await AppDNA.reset();
          expected.push({ method: 'reset', args: [] });
          break;
        case 'shutdown':
          await AppDNA.shutdown();
          expected.push({ method: 'shutdown', args: [] });
          break;
        case 'relaunch':
        case 'reinstall':
        case 'advance_clock_ms':
          // A non-bridge step: nothing may cross the bridge while it runs.
          expect(mockCapturedCalls.length).toBe(before);
          break;
        default:
          throw new Error(`[${fixture.id} / ${c.name}] no driver for script op '${op.kind}'`);
      }
    }
    const crossed = mockCapturedCalls
      .filter((call) => CONSENT_BRIDGE_METHODS.has(call.method))
      .map((call) => ({ method: call.method, args: [...call.args] }));
    expect({ name: c.name, calls: crossed }).toEqual({ name: c.name, calls: expected });
  }
}

async function runFixture(fixture: Fixture): Promise<void> {
  switch (fixture.action.kind) {
    case 'set_attribution_bridge': {
      // the host's calls; normalising is native's, so the payload must cross unchanged.
      await AppDNA.setAttribution(fixture.action.attribution as Record<string, unknown>);
      for (const w of fixture.action.waits as (number | null)[]) {
        mockReturned.push(w === null ? await AppDNA.waitForAttribution() : await AppDNA.waitForAttribution(w));
      }
      return;
    }
    case 'anonymous_id_lifecycle': {
      // the host's calls in order; the id is native's (SharedFixtureBridgeTest.kt proves it).
      for (const step of fixture.action.calls as string[]) {
        if (step === 'read') mockReturned.push(await AppDNA.getAnonymousId());
        else if (step === 'identify') await AppDNA.identify(fixture.action.userId as string);
        else if (step === 'reset') await AppDNA.reset();
        else throw new Error(`[${fixture.id}] step '${step}' is not a host API call`);
      }
      return;
    }
    case 'script':
      await runConsentScript(fixture);
      return;
    case 'track_event': {
      // The fixture key is `event_name`, not `event`. The driver read the wrong key
      // and papered over it with `?? 'unknown'` — so it drove a track('unknown') and asserted
      // against undefined. The suite never ran, so nobody saw it. A missing key is a broken
      // fixture; say so instead of inventing an event name.
      const event = fixture.action.event_name as string | undefined;
      if (!event) throw new Error(`[${fixture.id}] track_event fixture has no 'event_name'`);
      const properties = fixture.action.properties as
        | Record<string, unknown>
        | undefined;
      await AppDNA.track(event, properties);
      return;
    }
    case 'identify': {
      const userId = fixture.action.userId as string | undefined;
      if (!userId) throw new Error(`[${fixture.id}] identify fixture has no 'userId'`);
      let traits = fixture.action.traits as
        | Record<string, unknown>
        | undefined;
      // `location_traits`: each value is a location answer. React Native's getLocationData resolves a
      // plain object of exactly that shape, so the host passes it as is.
      const locationTraits = fixture.action.location_traits as Record<string, unknown> | undefined;
      if (locationTraits) traits = { ...(traits ?? {}), ...locationTraits };
      await AppDNA.identify(userId, traits);
      return;
    }
    case 'report_paying_user': {
      // A plain host API call, driven exactly as identify is. There is no user id to
      // pass: the SDK attaches the identity it already holds.
      await AppDNA.reportPayingUser(
        fixture.action.productId as string | undefined,
        fixture.action.priceCents as number | undefined,
        fixture.action.currency as string | undefined,
      );
      return;
    }
    case 'show_paywall': {
      // Only the PLACEMENT form has a host API. A `trigger_node_id` paywall is fired from inside a
      // native onboarding flow graph; no SDK on any platform exposes that to a host, so a fixture
      // that names one must not claim `rn`.
      const placement = fixture.action.placement as string | undefined;
      if (!placement) {
        throw new Error(
          `[${fixture.id}] show_paywall without a 'placement' — there is no host API for an ` +
            `onboarding paywall-trigger node. Remove "rn" from this fixture's platforms.`,
        );
      }
      await AppDNA.paywall.presentByPlacement(placement);
      return;
    }
    case 'classify_push':
      await AppDNA.push.isAppDNAMessage(pushPayload(fixture));
      return;
    case 'tap_push':
      await AppDNA.push.handleTap(pushPayload(fixture), fixture.action.action_id as string | undefined);
      return;
    // #2759 — JS has no deep-link delegate yet, the link arrives, then (per the fixture) JS sets one.
    case 'open_deep_link': {
      AppDNA.deepLinks.setDelegate(null);
      await AppDNA.deepLinks.handleURL(fixture.action.url as string);
      if (fixture.action.delegate === 'set_after') {
        const allow = fixture.action.should_open !== false;
        AppDNA.deepLinks.setDelegate({ onDeepLinkReceived: () => undefined, ...(allow ? {} : { shouldOpen: () => false }) });
      }
      return;
    }
    case 'receive_push': {
      // Only the `via: handleMessageData` form is a host API call. A raw FCM RemoteMessage through the
      // SDK's own service is not — such a fixture must not claim `rn` (ruling).
      if (fixture.action.via !== 'handleMessageData') {
        throw new Error(`[${fixture.id}] receive_push without via=handleMessageData has no RN entry point`);
      }
      // The host's opt-in that lets the SDK display what it forwards (Android), set first through its own API.
      if ((fixture.setup as Record<string, unknown> | undefined)?.sdk_displays_forwarded_messages === true) {
        await AppDNA.push.setSdkDisplaysForwardedMessages(true);
      }
      await AppDNA.push.handleMessage(pushPayload(fixture));
      return;
    }
    default:
      // 🔴 There used to be a soft-skip here: `{skipped: true, reason: 'not yet implemented'}`, and the
      // harness `console.warn`ed it and RETURNED — inside the `it()`. Jest printed a tick. 35 of the 37
      // rn fixtures were green no-ops, including every paywall, purchase and push fixture. Emptying
      // `AppDNA.presentPaywall` left all five paywall fixtures passing.
      //
      // A fixture the RN runner cannot drive is not a fixture the RN runner may pass. Either the
      // wrapper has a code path for the action — in which case drive it — or the fixture is asserting
      // native behaviour the wrapper does not implement, in which case its `platforms` list must not
      // claim `rn`. Both are honest; a skip that prints ✓ is not.
      throw new Error(
        `[${fixture.id}] no RN driver for action.kind=${fixture.action.kind}. Either add one, or ` +
          `remove "rn" from this fixture's platforms — it asserts behaviour the wrapper does not have.`,
      );
  }
}

function pushPayload(fixture: Fixture): Record<string, unknown> {
  const payload = fixture.action.payload;
  if (!payload || typeof payload !== 'object') {
    throw new Error(`[${fixture.id}] push fixture has no 'payload' object`);
  }
  return payload as Record<string, unknown>;
}

function assertBridgeContract(fixture: Fixture): void {
  if (fixture.action.kind === 'set_attribution_bridge') {
    const state = fixture.expect.state_after as { wait_results: unknown[] };
    const waits = fixture.action.waits as (number | null)[];
    // a module call per host call, in order, the payload unchanged and the default timeout filled by the facade.
    expect(mockCapturedCalls).toEqual([
      { method: 'setAttribution', args: [fixture.action.attribution] },
      ...waits.map((w) => ({ method: 'waitForAttribution', args: [w ?? 1500] })),
    ]);
    expect(mockReturned).toEqual(state.wait_results);
    return;
  }
  if (fixture.action.kind === 'anonymous_id_lifecycle') {
    const steps = fixture.action.calls as string[];
    const methodOf: Record<string, string> = { read: 'getAnonymousId', identify: 'identify', reset: 'reset' };
    expect(mockCapturedCalls.map((c) => c.method)).toEqual(steps.map((s) => methodOf[s]));
    for (const c of mockCapturedCalls.filter((x) => x.method === 'getAnonymousId')) expect(c.args).toEqual([]);
    expect(mockReturned).toEqual(steps.filter((s) => s === 'read').map(() => mockNativeAnonId));
    return;
  }
  const id = fixture.id;
  switch (fixture.action.kind) {
    case 'script':
      // Asserted per case inside runConsentScript.
      break;
    case 'track_event': {
      expect(mockCapturedCalls).toHaveLength(1);
      const c = mockCapturedCalls[0]!;
      expect(c.method).toBe('track');
      expect(c.args[0]).toBe(fixture.action.event_name);
      // The facade passes `properties` AS-IS (undefined when the fixture omits it — the optional-param
      // contract), not `?? null`. Asserting `?? null` was a latent trap: a property-less fixture would
      // fail on `expect(undefined).toEqual(null)`.
      expect(c.args[1]).toEqual(fixture.action.properties);
      break;
    }
    case 'identify': {
      expect(mockCapturedCalls).toHaveLength(1);
      const c = mockCapturedCalls[0]!;
      expect(c.method).toBe('identify');
      expect(c.args[0]).toBe(fixture.action.userId);
      // What crosses the bridge is what the SDK stores (`state_after.user_traits`): a location answer
      // object as is.
      const stateAfter = (fixture.expect as { state_after?: { user_traits?: unknown } } | undefined)?.state_after;
      expect(c.args[1]).toEqual(stateAfter?.user_traits ?? fixture.action.traits);
      break;
    }
    case 'report_paying_user': {
      expect(mockCapturedCalls).toHaveLength(1);
      const rpu = mockCapturedCalls[0]!;
      expect(rpu.method).toBe('reportPayingUser');
      // The bridge carries exactly what the host passed — and NO user id, which is the property
      // that stops a host reporting users that are not its own.
      expect(rpu.args).toEqual([
        fixture.action.productId,
        fixture.action.priceCents,
        fixture.action.currency,
      ]);
      return;
    }
    case 'show_paywall': {
      expect(mockCapturedCalls).toHaveLength(1);
      const c = mockCapturedCalls[0]!;
      expect(c.method).toBe('presentPaywallByPlacement');
      expect(c.args[0]).toBe(fixture.action.placement);
      expect(c.args[1]).toBeUndefined();
      break;
    }
    case 'classify_push': {
      expect(mockCapturedCalls).toHaveLength(1);
      const c = mockCapturedCalls[0]!;
      expect(c.method).toBe('isAppDNAMessage');
      expect(c.args[0]).toEqual(fixture.action.payload);
      break;
    }
    case 'tap_push': {
      expect(mockCapturedCalls).toHaveLength(1);
      const c = mockCapturedCalls[0]!;
      expect(c.method).toBe('handlePushTap');
      expect(c.args[0]).toEqual(fixture.action.payload);
      // `undefined` when the fixture has no tapped button.
      expect(c.args[1]).toBe(fixture.action.action_id as string | undefined);
      break;
    }
    case 'open_deep_link': {
      // The wrapper's half: native is told JS has no delegate, gets the link, and is told when JS has one (only then
      // does native register its forwarder and deliver the link it held).
      const want: Array<[string, unknown]> = [['deepLinksDelegateReady', false], ['handleDeepLink', fixture.action.url]];
      if (fixture.action.delegate === 'set_after') want.push(['deepLinksDelegateReady', true]);
      expect(mockCapturedCalls.map((c) => [c.method, c.args[0]])).toEqual(want);
      break;
    }
    case 'receive_push': {
      const optIn = (fixture.setup as Record<string, unknown> | undefined)?.sdk_displays_forwarded_messages === true;
      expect(mockCapturedCalls).toHaveLength(optIn ? 2 : 1);
      if (optIn) {
        expect(mockCapturedCalls[0]!.method).toBe('setSdkDisplaysForwardedMessages');
        expect(mockCapturedCalls[0]!.args[0]).toBe(true);
      }
      const c = mockCapturedCalls[optIn ? 1 : 0]!;
      expect(c.method).toBe('handlePushMessage');
      expect(c.args[0]).toEqual(fixture.action.payload);
      break;
    }
    default:
      throw new Error(`[${id}] no bridge-contract assertion registered`);
  }
}

// ---- Test harness -----------------------------------------------------

const fixtures = loadRnFixtures();

describe('SharedFixtures (React Native bridge contract)', () => {
  beforeEach(() => {
    mockCapturedCalls.length = 0;
    mockReturned.length = 0;
    mockEventListeners.clear();
  });

  it('fixtures directory contains at least one rn-applicable fixture', () => {
    expect(fixtures.length).toBeGreaterThan(0);
  });

  describe.each(fixtures.map((f) => [f.id, f] as const))('%s', (_id, fixture) => {
    it(fixture.description, async () => {
      await runFixture(fixture);
      assertBridgeContract(fixture);
    });
  });
});
