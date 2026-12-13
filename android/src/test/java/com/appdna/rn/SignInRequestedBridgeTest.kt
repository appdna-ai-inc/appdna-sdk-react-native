package com.appdna.rn

import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.runTest
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.io.File

/**
 * SPEC-571 (#2864) — the React Native Android bridge half of `onSignInRequested`, through the REAL invoker, the REAL
 * pending-callback map and the REAL forwarder:
 *
 *  1. every reply in the shared parse fixture, sent as the JSON a JS host's reply crosses the bridge as, decodes to the
 *     fixture's expected boolean through core's `SignInRequest.decodeBridgeReply`;
 *  2. JS's "no handler registered" sentinel is false (the core then opens the in-flow step or dismisses).
 */
@OptIn(ExperimentalCoroutinesApi::class)
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class SignInRequestedBridgeTest {

    private suspend fun kotlinx.coroutines.test.TestScope.ask(replyJson: String): Boolean {
        val invoker = AppdnaVetoInvoker(1_000L) { payload ->
            backgroundScope.launch {
                delay(0)
                AppdnaHostCallbacks.respond(payload["callbackId"] as String, replyJson)
            }
        }
        return OnboardingForwarder(AppdnaEventEmitter { _, _ -> }, invoker).onSignInRequested("f", "welcome")
    }

    @Test
    fun `every fixture reply decodes as the fixture says`() = runTest {
        val fixture = JSONObject(File(fixturesRoot(), "delegate_contracts/sign_in_requested_reply_parse.fixture.json").readText())
        val cases = fixture.getJSONObject("action").getJSONArray("cases")
        val expected = fixture.getJSONObject("expect").getJSONObject("state_after").getJSONArray("results")
        for (i in 0 until cases.length()) {
            val reply = cases.getJSONObject(i).opt("reply")
            // A string reply crosses as a JSON STRING (`"true"`); `JSONObject.wrap(String).toString()` would drop the quotes.
            val wire = when (reply) {
                null, JSONObject.NULL -> "null"
                is String -> JSONObject.quote(reply)
                else -> JSONObject.wrap(reply).toString()
            }
            assertEquals(cases.getJSONObject(i).getString("name"), expected.getBoolean(i), ask(wire))
        }
    }

    @Test
    fun `no JS handler is false`() = runTest {
        assertFalse(ask("""{"__appdna_unhandled":true}"""))
    }

    private fun fixturesRoot(): File {
        System.getenv("APPDNA_SDK_FIXTURES_DIR")?.let { if (File(it).isDirectory) return File(it) }
        var here: File? = File(".").canonicalFile
        repeat(12) {
            val candidate = File(here, "packages/sdk-shared-fixtures")
            if (candidate.isDirectory) return candidate
            here = here?.parentFile
        }
        error("Could not locate packages/sdk-shared-fixtures. Set APPDNA_SDK_FIXTURES_DIR.")
    }
}
