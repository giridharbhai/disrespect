// Ads: one place for everything ad-related, so a real ad service can be plugged in later.
//
// Today (testing): no ads. SKIP just skips.
// Later (GT's plan): "Watch an ad to skip this person". Set ADS_ON = true and fill in showAd()
// with the ad plugin's "rewarded ad" call (for the Android/iOS app, e.g. a Capacitor AdMob plugin).

/** false = SKIP works right away (for testing). true = SKIP asks to watch an ad first. */
export const ADS_ON = false;

/** The label on the skip button. */
export const SKIP_LABEL = ADS_ON ? 'AD: SKIP ⏩' : 'SKIP ⏩';

/**
 * Show a rewarded ad, then call onReward() only if it was watched to the end.
 * onCancel() runs if it was closed early or failed to load.
 */
export function showAd(onReward, onCancel = () => {}) {
  if (!ADS_ON) return onReward(); // testing: no ad
  // TODO (later): call the ad plugin here, e.g. AdMob.showRewardVideoAd(), and call
  // onReward() from its "rewarded" event, onCancel() from "dismissed" / "failed".
  onCancel();
}
