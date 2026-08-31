package com.stormandme.lumina.iap;

import androidx.annotation.NonNull;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.Collections;
import java.util.List;

@CapacitorPlugin(name = "NixIap")
public class NixIapPlugin extends Plugin {
    private BillingClient billingClient;
    private PluginCall pendingPurchase;
    private String pendingProductId = "nix_nest_forever";

    @Override
    public void load() {
        try {
            initBilling();
        } catch (Exception ignored) {
            billingClient = null;
        }
    }

    private void initBilling() {
        billingClient = BillingClient.newBuilder(getContext())
            .setListener((result, purchases) -> {
                if (pendingPurchase == null) {
                    if (result.getResponseCode() == BillingClient.BillingResponseCode.OK && purchases != null) {
                        for (Purchase purchase : purchases) acknowledge(purchase);
                    }
                    return;
                }
                PluginCall call = pendingPurchase;
                pendingPurchase = null;
                if (result.getResponseCode() == BillingClient.BillingResponseCode.USER_CANCELED) {
                    JSObject data = new JSObject();
                    data.put("owned", false);
                    data.put("reason", "cancelled");
                    data.put("id", pendingProductId);
                    call.resolve(data);
                    return;
                }
                boolean owned = false;
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK && purchases != null) {
                    for (Purchase purchase : purchases) {
                        if (purchase.getProducts().contains(pendingProductId)
                            && purchase.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                            owned = true;
                            acknowledge(purchase);
                        }
                    }
                }
                JSObject data = new JSObject();
                data.put("owned", owned);
                data.put("id", pendingProductId);
                if (!owned) data.put("reason", "purchase-failed");
                call.resolve(data);
            })
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .build();
        billingClient.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(@NonNull BillingResult billingResult) { }

            @Override
            public void onBillingServiceDisconnected() { }
        });
    }

    @PluginMethod
    public void getProduct(PluginCall call) {
        String id = call.getString("id", "nix_nest_forever");
        if (!ready()) {
            call.reject("iap-unavailable");
            return;
        }
        QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
            .setProductList(Collections.singletonList(
                QueryProductDetailsParams.Product.newBuilder()
                    .setProductId(id)
                    .setProductType(BillingClient.ProductType.INAPP)
                    .build()
            ))
            .build();
        billingClient.queryProductDetailsAsync(params, (result, details) -> {
            if (result.getResponseCode() != BillingClient.BillingResponseCode.OK
                || details == null || details.isEmpty()) {
                JSObject data = new JSObject();
                data.put("id", id);
                data.put("available", false);
                data.put("reason", "product-missing");
                call.resolve(data);
                return;
            }
            ProductDetails product = details.get(0);
            JSObject data = new JSObject();
            data.put("id", id);
            data.put("title", product.getTitle());
            data.put("available", true);
            if (product.getOneTimePurchaseOfferDetails() != null) {
                data.put("price", product.getOneTimePurchaseOfferDetails().getFormattedPrice());
            }
            call.resolve(data);
        });
    }

    @PluginMethod
    public void purchase(PluginCall call) {
        String id = call.getString("id", "nix_nest_forever");
        if (!ready()) {
            call.reject("iap-unavailable");
            return;
        }
        QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
            .setProductList(Collections.singletonList(
                QueryProductDetailsParams.Product.newBuilder()
                    .setProductId(id)
                    .setProductType(BillingClient.ProductType.INAPP)
                    .build()
            ))
            .build();
        billingClient.queryProductDetailsAsync(params, (result, details) -> {
            if (result.getResponseCode() != BillingClient.BillingResponseCode.OK
                || details == null || details.isEmpty()) {
                call.reject("product-missing");
                return;
            }
            ProductDetails product = details.get(0);
            BillingFlowParams flow = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(Collections.singletonList(
                    BillingFlowParams.ProductDetailsParams.newBuilder()
                        .setProductDetails(product)
                        .build()
                ))
                .build();
            pendingPurchase = call;
            pendingProductId = id;
            BillingResult launch = billingClient.launchBillingFlow(getActivity(), flow);
            if (launch.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                pendingPurchase = null;
                call.reject("purchase-failed");
            }
        });
    }

    @PluginMethod
    public void restore(PluginCall call) {
        String id = call.getString("id", "nix_nest_forever");
        queryOwned(id, call);
    }

    private void queryOwned(String id, PluginCall call) {
        if (!ready()) {
            call.reject("iap-unavailable");
            return;
        }
        billingClient.queryPurchasesAsync(
            QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
            (result, purchases) -> {
                boolean owned = false;
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    for (Purchase purchase : purchases) {
                        List<String> products = purchase.getProducts();
                        if (products.contains(id) && purchase.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                            owned = true;
                            acknowledge(purchase);
                        }
                    }
                }
                JSObject data = new JSObject();
                data.put("owned", owned);
                data.put("id", id);
                call.resolve(data);
            }
        );
    }

    private void acknowledge(Purchase purchase) {
        if (purchase.isAcknowledged()) return;
        billingClient.acknowledgePurchase(
            AcknowledgePurchaseParams.newBuilder().setPurchaseToken(purchase.getPurchaseToken()).build(),
            result -> { }
        );
    }

    private boolean ready() {
        return billingClient != null && billingClient.isReady();
    }
}
