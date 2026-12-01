package com.appdna.rn

import android.app.Activity
import ai.appdna.sdk.billing.AppDNAPurchaseContext
import ai.appdna.sdk.billing.AppDNAPurchaseController
import ai.appdna.sdk.billing.AppDNAPurchaseOutcome
import ai.appdna.sdk.billing.AppDNARestoreOutcome

/**
 * SPEC-557 — the native half of a JS purchase controller. Thin by design (ADR-001): it forwards the
 * native SDK's purchase / restore request to JS over the host-callback channel and decodes JS's answer
 * into the native outcome. Every decision (events, paywall routing) stays in the native SDK. The JS
 * provider SDK (react-native-purchases / react-native-adapty) finds the current Activity itself.
 */
internal class AppdnaPurchaseController(
    private val invoker: () -> AppdnaVetoInvoker?,
) : AppDNAPurchaseController {

    override suspend fun purchase(activity: Activity, productId: String, context: AppDNAPurchaseContext): AppDNAPurchaseOutcome {
        val inv = invoker() ?: return AppDNAPurchaseOutcome.Failed(IllegalStateException(NOT_REACHABLE))
        val answer = inv.invoke(
            "purchaseControllerPurchase",
            mapOf("productId" to productId, "paywallId" to context.paywallId),
            ANSWER_TIMEOUT_MS,
        )
        return purchaseOutcome(answer)
    }

    override suspend fun restorePurchases(): AppDNARestoreOutcome {
        val inv = invoker() ?: return AppDNARestoreOutcome.Failed(IllegalStateException(NOT_REACHABLE))
        return restoreOutcome(inv.invoke("purchaseControllerRestore", emptyMap(), ANSWER_TIMEOUT_MS))
    }

    companion object {
        /** A store sheet can stay up for minutes; this is only the "JS never answered" guard. */
        const val ANSWER_TIMEOUT_MS = 30L * 60 * 1000
        private const val NOT_REACHABLE = "The JS purchase controller is not reachable (AppDNA is not configured)."

        /** JS's `AppDNAPurchaseOutcome` → the native outcome. No answer is a failure, never a purchase. */
        fun purchaseOutcome(answer: Any?): AppDNAPurchaseOutcome {
            val map = answer as? Map<*, *>
                ?: return AppDNAPurchaseOutcome.Failed(IllegalStateException("The JS purchase controller returned no outcome."))
            return when (map["type"]) {
                "purchased" -> AppDNAPurchaseOutcome.Purchased(orderId = map["transactionId"] as? String)
                "cancelled" -> AppDNAPurchaseOutcome.Cancelled
                "pending" -> AppDNAPurchaseOutcome.Pending
                else -> AppDNAPurchaseOutcome.Failed(Exception((map["message"] as? String) ?: "The purchase failed."))
            }
        }

        fun restoreOutcome(answer: Any?): AppDNARestoreOutcome {
            val map = answer as? Map<*, *>
            if (map?.get("type") != "restored") {
                return AppDNARestoreOutcome.Failed(Exception((map?.get("message") as? String) ?: "The JS purchase controller returned no restore outcome."))
            }
            return AppDNARestoreOutcome.Restored((map["productIds"] as? List<*>).orEmpty().filterIsInstance<String>())
        }
    }
}
