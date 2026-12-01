import Foundation
#if !APPDNA_CORE_BUNDLED
import AppDNASDK
#endif

/**
 * SPEC-557 — the native half of a JS purchase controller. Thin by design (ADR-001): it forwards the
 * native SDK's purchase / restore request to JS over the host-callback channel and decodes JS's answer
 * into the native outcome. Every decision (events, paywall routing, re-buy detection) stays in the
 * native SDK.
 */
final class AppdnaPurchaseController: AppDNAPurchaseController {
    /// A store sheet can stay up for minutes; this is only the "JS never answered" guard.
    static let answerTimeout: TimeInterval = 30 * 60

    private let invoker: () -> AppdnaVetoInvoker?

    init(invoker: @escaping () -> AppdnaVetoInvoker?) {
        self.invoker = invoker
    }

    struct BridgeError: LocalizedError {
        let message: String
        var errorDescription: String? { message }
    }

    func purchase(productId: String, context: AppDNAPurchaseContext) async -> AppDNAPurchaseOutcome {
        guard let invoker = invoker() else {
            return .failed(BridgeError(message: "The JS purchase controller is not reachable (AppDNA is not configured)."))
        }
        var args: [String: Any] = ["productId": productId]
        args["paywallId"] = context.paywallId ?? NSNull()
        let answer = await invoker.invoke("purchaseControllerPurchase", args, timeout: Self.answerTimeout)
        return Self.purchaseOutcome(answer)
    }

    func restorePurchases() async -> AppDNARestoreOutcome {
        guard let invoker = invoker() else {
            return .failed(BridgeError(message: "The JS purchase controller is not reachable (AppDNA is not configured)."))
        }
        let answer = await invoker.invoke("purchaseControllerRestore", [:], timeout: Self.answerTimeout)
        return Self.restoreOutcome(answer)
    }

    /// JS's `AppDNAPurchaseOutcome` → the native outcome. No answer is a failure, never a purchase.
    static func purchaseOutcome(_ answer: Any?) -> AppDNAPurchaseOutcome {
        guard let map = answer as? [String: Any], let type = map["type"] as? String else {
            return .failed(BridgeError(message: "The JS purchase controller returned no outcome."))
        }
        switch type {
        case "purchased":
            return .purchased(transactionId: map["transactionId"] as? String,
                              originalTransactionId: map["originalTransactionId"] as? String)
        case "cancelled": return .cancelled
        case "pending": return .pending
        default:
            return .failed(BridgeError(message: (map["message"] as? String) ?? "The purchase failed."))
        }
    }

    static func restoreOutcome(_ answer: Any?) -> AppDNARestoreOutcome {
        guard let map = answer as? [String: Any], map["type"] as? String == "restored" else {
            let message = ((answer as? [String: Any])?["message"] as? String) ?? "The JS purchase controller returned no restore outcome."
            return .failed(BridgeError(message: message))
        }
        return .restored(productIds: (map["productIds"] as? [Any] ?? []).compactMap { $0 as? String })
    }
}
