// ─── Web Mock for Google Mobile Ads ──────────────────────────────────────
// This prevents Expo from crashing on the web because react-native-google-mobile-ads
// does not support the web platform and uses native-only modules.

export const BannerAd = () => null;
export const BannerAdSize = { ANCHORED_ADAPTIVE_BANNER: "ANCHORED_ADAPTIVE_BANNER" };

const mockAdInstance = () => ({
  addAdEventListener: () => () => {},
  load: () => {},
  show: async () => {},
  loaded: false
});

export const RewardedAd = { createForAdRequest: mockAdInstance };
export const InterstitialAd = { createForAdRequest: mockAdInstance };

export const RewardedAdEventType = { LOADED: "LOADED", EARNED_REWARD: "EARNED_REWARD" };
export const AdEventType = { CLOSED: "CLOSED" };

export const mobileAds = () => ({ initialize: async () => {} });
export default mobileAds;
