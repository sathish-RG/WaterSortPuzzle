/**
 * ads/adConfig.ts
 *
 * Central registry for all AdMob unit IDs.
 * Swap the `production` strings for real IDs before release.
 *
 * Test App IDs (safe to commit):
 *   Android : ca-app-pub-3940256099942544~3347511713
 *   iOS     : ca-app-pub-3940256099942544~1458002511
 */

// ─── App-level IDs (used in app.json plugin config) ──────────────────────────

export const ADMOB_APP_ID = {
  android: 'ca-app-pub-3940256099942544~3347511713',
  ios:     'ca-app-pub-3940256099942544~1458002511',
};

// ─── Ad unit registry ─────────────────────────────────────────────────────────

interface AdUnit {
  test:       string;
  production: string; // ← replace before release
}

const AD_UNITS = {
  banner: {
    test:       'ca-app-pub-3940256099942544/6300978111',
    production: 'YOUR_BANNER_AD_UNIT_ID',
  } as AdUnit,

  interstitial: {
    test:       'ca-app-pub-3940256099942544/1033173712',
    production: 'YOUR_INTERSTITIAL_AD_UNIT_ID',
  } as AdUnit,

  rewarded: {
    test:       'ca-app-pub-3940256099942544/5224354917',
    production: 'YOUR_REWARDED_AD_UNIT_ID',
  } as AdUnit,
};

// ─── Resolved IDs (auto-switches based on __DEV__) ────────────────────────────

function resolve(unit: AdUnit): string {
  return __DEV__ ? unit.test : unit.production;
}

export const BANNER_UNIT_ID        = resolve(AD_UNITS.banner);
export const INTERSTITIAL_UNIT_ID  = resolve(AD_UNITS.interstitial);
export const REWARDED_UNIT_ID      = resolve(AD_UNITS.rewarded);

// ─── Ad behaviour constants ───────────────────────────────────────────────────

/** Show an interstitial after every N level completions in a session */
export const INTERSTITIAL_FREQUENCY = 3;
