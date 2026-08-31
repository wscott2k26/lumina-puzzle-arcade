import Capacitor
import StoreKit

@objc(NixIapPlugin)
public class NixIapPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "NixIapPlugin"
    public let jsName = "NixIap"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getProduct", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise)
    ]

    @objc public func getProduct(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? "nix_nest_forever"
        Task {
            do {
                let products = try await Product.products(for: [id])
                guard let product = products.first else {
                    call.resolve(["id": id, "available": false, "reason": "product-missing"])
                    return
                }
                call.resolve([
                    "id": id,
                    "title": product.displayName,
                    "price": product.displayPrice,
                    "available": true
                ])
            } catch {
                call.reject("iap-unavailable")
            }
        }
    }

    @objc public func purchase(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? "nix_nest_forever"
        Task {
            do {
                let products = try await Product.products(for: [id])
                guard let product = products.first else {
                    call.reject("product-missing")
                    return
                }
                let result = try await product.purchase()
                switch result {
                case .success(let verification):
                    if case .verified(let transaction) = verification {
                        await transaction.finish()
                        call.resolve(["owned": true, "id": id])
                    } else {
                        call.resolve(["owned": false, "reason": "unverified", "id": id])
                    }
                case .userCancelled:
                    call.resolve(["owned": false, "reason": "cancelled", "id": id])
                default:
                    call.resolve(["owned": false, "reason": "pending", "id": id])
                }
            } catch {
                call.reject("purchase-failed")
            }
        }
    }

    @objc public func restore(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? "nix_nest_forever"
        Task {
            do {
                try await AppStore.sync()
                var owned = false
                for await entitlement in Transaction.currentEntitlements {
                    if case .verified(let transaction) = entitlement, transaction.productID == id {
                        owned = true
                    }
                }
                call.resolve(["owned": owned, "id": id])
            } catch {
                call.reject("restore-failed")
            }
        }
    }
}
