import { Capacitor, registerPlugin } from "@capacitor/core";
import type { PluginListenerHandle } from "@capacitor/core";
import { AdMob, RewardAdPluginEvents } from "@capacitor-community/admob";

interface NativeAdsConfig {
  debug: boolean;
  appOpenAdUnitId: string;
  rewardedAdUnitId: string;
}

interface NativeAdsPlugin {
  getConfig(): Promise<NativeAdsConfig>;
  showAppOpen(): Promise<{ status: string }>;
}

// The Android plugin chooses Google's official test units for debug builds
// and the production units for release builds from BuildConfig.DEBUG. The web
// bundle therefore never decides by itself whether a real ad may be requested.
const NativeAds = registerPlugin<NativeAdsPlugin>("SouqAds");

export interface RewardResult {
  earned: boolean;
  message?: string;
}

export const adsSupported =
  Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";

// On the web the rewarded button is only a development simulation. A
// production web build hides it instead of pretending an ad was shown.
export const rewardedAvailable = adsSupported || import.meta.env.DEV;

let configPromise: Promise<NativeAdsConfig> | null = null;
let readyPromise: Promise<boolean> | null = null;
let appOpenPromise: Promise<void> | null = null;
let appOpenStarted = false;
let rewardedInProgress = false;

function nativeConfig(): Promise<NativeAdsConfig> {
  if (!configPromise) {
    configPromise = NativeAds.getConfig().catch((error) => {
      configPromise = null;
      throw error;
    });
  }
  return configPromise;
}

async function ensureAdsReady(): Promise<boolean> {
  if (!adsSupported) return false;
  if (readyPromise) return readyPromise;

  readyPromise = (async () => {
    try {
      const config = await nativeConfig();

      // UMP consent must be resolved before requesting any ad. If Google
      // says ads cannot be requested, do not initialize/show anything.
      let consent = await AdMob.requestConsentInfo();
      if (!consent.canRequestAds && consent.isConsentFormAvailable) {
        consent = await AdMob.showConsentForm();
      }
      if (!consent.canRequestAds) return false;

      await AdMob.initialize({ initializeForTesting: config.debug });
      return true;
    } catch {
      return false;
    }
  })();

  const ready = await readyPromise;
  if (!ready) readyPromise = null; // Allow a later retry, e.g. after reconnecting.
  return ready;
}

/**
 * Shows the App Open ad once for this cold start. The native plugin also
 * enforces the once-only rule and refuses to show an ad that loads too late.
 * Failures are intentionally silent so the game always remains playable.
 */
export function startAppOpenAd(): void {
  if (!adsSupported || appOpenStarted) return;
  appOpenStarted = true;
  appOpenPromise = (async () => {
    try {
      if (await ensureAdsReady()) await NativeAds.showAppOpen();
    } catch {
      // Ads are optional; never block or break the game because one failed.
    }
  })();
}

export async function rewarded(): Promise<RewardResult> {
  if (!adsSupported) {
    if (import.meta.env.DEV) {
      const earned = window.confirm(
        "محاكاة إعلان اختباري فقط. إكمال العرض للحصول على المكافأة؟",
      );
      return earned
        ? { earned: true }
        : { earned: false, message: "لم تكتمل محاكاة الإعلان، فلم تُمنح المكافأة." };
    }
    return {
      earned: false,
      message: "إعلان المكافأة متاح في تطبيق أندرويد فقط.",
    };
  }

  if (rewardedInProgress) {
    return { earned: false, message: "الإعلان قيد التحميل أو العرض بالفعل." };
  }

  rewardedInProgress = true;
  const handles: PluginListenerHandle[] = [];
  try {
    // Never overlap the rewarded ad with the cold-start App Open attempt.
    if (appOpenPromise) await appOpenPromise;

    if (!(await ensureAdsReady())) {
      return {
        earned: false,
        message:
          "تعذر طلب الإعلان الآن. تحقق من الاتصال وإعدادات الخصوصية ثم حاول مجدداً.",
      };
    }

    const config = await nativeConfig();
    let earned = false;
    let finish: (value: boolean) => void = () => undefined;
    const finished = new Promise<boolean>((resolve) => {
      finish = resolve;
    });
    const timeout = window.setTimeout(() => finish(earned), 10 * 60 * 1000);

    try {
      handles.push(
        await AdMob.addListener(RewardAdPluginEvents.Rewarded, () => {
          earned = true;
        }),
        await AdMob.addListener(RewardAdPluginEvents.Dismissed, () => {
          finish(earned);
        }),
        await AdMob.addListener(RewardAdPluginEvents.FailedToShow, () => {
          finish(false);
        }),
      );

      await AdMob.prepareRewardVideoAd({
        adId: config.rewardedAdUnitId,
        isTesting: false,
        immersiveMode: true,
      });

      // The plugin promise resolves on the reward event but does not settle
      // when the user closes early, so completion is driven by the events
      // above. The reward is granted only if the Rewarded event arrived.
      void AdMob.showRewardVideoAd()
        .then(() => {
          earned = true;
        })
        .catch(() => finish(false));

      const completedWithReward = await finished;
      return completedWithReward
        ? { earned: true }
        : {
            earned: false,
            message: "أُغلق الإعلان قبل استحقاق المكافأة، فلم تُمنح المكافأة.",
          };
    } finally {
      window.clearTimeout(timeout);
    }
  } catch {
    return {
      earned: false,
      message: "تعذر تحميل إعلان المكافأة الآن، فلم تُمنح المكافأة.",
    };
  } finally {
    await Promise.allSettled(handles.map((handle) => handle.remove()));
    rewardedInProgress = false;
  }
}
