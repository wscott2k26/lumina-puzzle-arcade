/**
 * Lumina — native store bridge (Capacitor shells only).
 *
 * Installs the contract the web client (src/lib/premium.js) expects:
 *
 *   window.LuminaStoreBridge = {
 *     getEntitlement(): Promise<CustomerInfo-like>,
 *     purchase({ productId }): Promise<MakePurchaseResult-like>,
 *     restorePurchases(): Promise<CustomerInfo-like>,
 *     getProduct({ productId }): Promise<{ priceString } | null>,
 *   }
 *
 * Purchases delegate to RevenueCat's Purchases Capacitor plugin — the
 * billing pattern used across this publisher's portfolio (Prison Tymes,
 * Aegis Spire) — behind the narrow calls below so the plugin can be
 * swapped or pinned without touching the client.
 *
 * FAIL-CLOSED RULE (do not weaken): this script installs
 * window.LuminaStoreBridge ONLY when every precondition holds —
 *   1. running inside a native Capacitor shell (android or ios),
 *   2. the RevenueCat Purchases plugin is installed and loadable,
 *   3. a RevenueCat public API key for the current platform was provided
 *      to the native build via window.LuminaNativeBilling.
 * If any precondition fails, the bridge stays ABSENT and the client keeps
 * reporting purchases as unavailable in this build. Nothing here emulates
 * a purchase or fabricates a receipt.
 *
 * The single sellable product is the lifetime unlock:
 *   productId  "lumina_premium_lifetime"  (Play Console + RevenueCat)
 *   entitlement "premium"
 */
(function installLuminaStoreBridge(global) {
  "use strict";

  var PRODUCT_ID = "lumina_premium_lifetime";

  function log() {
    try { console.info.apply(console, ["[lumina-billing]"].concat([].slice.call(arguments))); } catch (e) { /* noop */ }
  }

  var Capacitor = global.Capacitor;
  if (!Capacitor || typeof Capacitor.isNativePlatform !== "function" || !Capacitor.isNativePlatform()) {
    return; // web / desktop — billing is native-only by design (Play policy)
  }
  if (typeof Capacitor.registerPlugin !== "function") return;

  var platform = typeof Capacitor.getPlatform === "function" ? Capacitor.getPlatform() : "";
  if (platform !== "android" && platform !== "ios") return;

  var billingConfig = global.LuminaNativeBilling || {};
  var apiKey = platform === "android" ? billingConfig.revenueCatApiKeyAndroid : billingConfig.revenueCatApiKeyIos;
  if (!apiKey) {
    log("no RevenueCat public key for", platform, "— bridge not installed");
    return;
  }

  var Purchases;
  try {
    Purchases = Capacitor.registerPlugin("Purchases");
  } catch (error) {
    log("Purchases plugin not loadable — bridge not installed", error);
    return;
  }
  if (!Purchases || typeof Purchases.configure !== "function") return;

  var configured = null;
  function ensureConfigured() {
    if (!configured) {
      configured = Purchases.configure({ apiKey: apiKey }).catch(function (error) {
        configured = null;
        throw error;
      });
    }
    return configured;
  }

  function customerInfo() {
    return ensureConfigured().then(function () { return Purchases.getCustomerInfo(); });
  }

  function findPackage(offerings) {
    var current = offerings && offerings.current;
    var packages = (current && current.availablePackages) || [];
    for (var i = 0; i < packages.length; i += 1) {
      var pack = packages[i];
      if (pack && pack.product && pack.product.identifier === PRODUCT_ID) return pack;
    }
    return null;
  }

  global.LuminaStoreBridge = {
    getEntitlement: function getEntitlement() {
      return customerInfo();
    },

    getProduct: function getProduct(options) {
      var productId = (options && options.productId) || PRODUCT_ID;
      return ensureConfigured()
        .then(function () { return Purchases.getProducts({ productIdentifiers: [productId] }); })
        .then(function (products) {
          var product = (products || [])[0] || null;
          if (!product) return null;
          return { identifier: product.identifier, priceString: product.priceString || null };
        })
        .catch(function () { return null; });
    },

    purchase: function purchase(options) {
      var productId = (options && options.productId) || PRODUCT_ID;
      return ensureConfigured()
        .then(function () { return Purchases.getOfferings(); })
        .then(function (offerings) {
          var pack = findPackage(offerings);
          if (pack && typeof Purchases.purchasePackage === "function") {
            return Purchases.purchasePackage({ aPackage: pack });
          }
          if (typeof Purchases.purchaseStoreProduct === "function") {
            return Purchases.purchaseStoreProduct({ product: { identifier: productId } });
          }
          if (typeof Purchases.purchaseProduct === "function") {
            return Purchases.purchaseProduct({ productIdentifier: productId });
          }
          throw new Error("No purchase method available in this plugin version");
        });
    },

    restorePurchases: function restorePurchases() {
      return ensureConfigured().then(function () { return Purchases.restorePurchases(); });
    },
  };

  log("bridge installed for", platform);
})(typeof window !== "undefined" ? window : this);
