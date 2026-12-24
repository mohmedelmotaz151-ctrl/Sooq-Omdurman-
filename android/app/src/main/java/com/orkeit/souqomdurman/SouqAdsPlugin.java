package com.orkeit.souqomdurman;

import android.app.Activity;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.appopen.AppOpenAd;

/**
 * Small local Capacitor plugin for the two pieces the community AdMob plugin
 * v7 does not provide: App Open ads and build-type-based ad unit selection.
 *
 * Debug Android builds always receive Google's official test units, even when
 * they contain a production Vite bundle. Release builds receive the real
 * Souq Omdurman units. This is the guard against invalid traffic while
 * testing a debug APK/AAB.
 */
@CapacitorPlugin(name = "SouqAds")
public class SouqAdsPlugin extends Plugin {

    private static final String PRODUCTION_APP_OPEN_ID =
        "ca-app-pub-6392100417582868/5103755346";
    private static final String PRODUCTION_REWARDED_ID =
        "ca-app-pub-6392100417582868/5985592170";

    // Google's official Android demo units:
    // https://developers.google.com/admob/android/test-ads
    private static final String TEST_APP_OPEN_ID =
        "ca-app-pub-3940256099942544/9257395921";
    private static final String TEST_REWARDED_ID =
        "ca-app-pub-3940256099942544/5224354917";

    private static final long APP_OPEN_LOAD_DEADLINE_MS = 8_000L;

    // Static so a WebView reload in the same process cannot show it again.
    // A new process (cold start) gets one new attempt.
    private static boolean appOpenAttempted = false;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private PluginCall pendingCall;
    private AppOpenAd appOpenAd;
    private Runnable loadTimeout;
    private long loadStartedAt;
    private boolean showing;
    private boolean settled = true;

    @PluginMethod
    public void getConfig(PluginCall call) {
        JSObject result = new JSObject();
        result.put("debug", BuildConfig.DEBUG);
        result.put("appOpenAdUnitId", appOpenAdUnitId());
        result.put("rewardedAdUnitId", rewardedAdUnitId());
        call.resolve(result);
    }

    @PluginMethod
    public void showAppOpen(PluginCall call) {
        Activity activity = getActivity();
        if (activity == null) {
            resolveStatus(call, "unavailable");
            return;
        }

        activity.runOnUiThread(() -> {
            if (appOpenAttempted) {
                resolveStatus(call, "already-attempted");
                return;
            }
            appOpenAttempted = true;
            pendingCall = call;
            settled = false;
            showing = false;
            loadStartedAt = SystemClock.elapsedRealtime();

            loadTimeout = () -> {
                if (!showing) settle("timeout");
            };
            handler.postDelayed(loadTimeout, APP_OPEN_LOAD_DEADLINE_MS);

            AppOpenAd.load(
                activity,
                appOpenAdUnitId(),
                new AdRequest.Builder().build(),
                new AppOpenAd.AppOpenAdLoadCallback() {
                    @Override
                    public void onAdLoaded(AppOpenAd ad) {
                        long elapsed =
                            SystemClock.elapsedRealtime() - loadStartedAt;
                        if (settled || elapsed > APP_OPEN_LOAD_DEADLINE_MS) {
                            settle("timeout");
                            return;
                        }
                        if (activity.isFinishing() || activity.isDestroyed()) {
                            settle("unavailable");
                            return;
                        }

                        appOpenAd = ad;
                        ad.setFullScreenContentCallback(
                            new FullScreenContentCallback() {
                                @Override
                                public void onAdShowedFullScreenContent() {
                                    showing = true;
                                }

                                @Override
                                public void onAdFailedToShowFullScreenContent(
                                    AdError adError
                                ) {
                                    showing = false;
                                    settle("show-failed");
                                }

                                @Override
                                public void onAdDismissedFullScreenContent() {
                                    showing = false;
                                    settle("dismissed");
                                }
                            }
                        );

                        showing = true;
                        ad.show(activity);
                    }

                    @Override
                    public void onAdFailedToLoad(LoadAdError loadAdError) {
                        settle("load-failed");
                    }
                }
            );
        });
    }

    @Override
    protected void handleOnDestroy() {
        if (!settled) settle("destroyed");
        super.handleOnDestroy();
    }

    private void settle(String status) {
        if (settled) return;
        settled = true;
        showing = false;
        appOpenAd = null;
        if (loadTimeout != null) {
            handler.removeCallbacks(loadTimeout);
            loadTimeout = null;
        }
        PluginCall call = pendingCall;
        pendingCall = null;
        if (call != null) resolveStatus(call, status);
    }

    private void resolveStatus(PluginCall call, String status) {
        JSObject result = new JSObject();
        result.put("status", status);
        result.put("debug", BuildConfig.DEBUG);
        call.resolve(result);
    }

    private String appOpenAdUnitId() {
        return BuildConfig.DEBUG ? TEST_APP_OPEN_ID : PRODUCTION_APP_OPEN_ID;
    }

    private String rewardedAdUnitId() {
        return BuildConfig.DEBUG ? TEST_REWARDED_ID : PRODUCTION_REWARDED_ID;
    }
}
