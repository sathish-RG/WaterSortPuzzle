import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

// Default mocks (same as web)
export let BannerAd: any = () => null;
export let BannerAdSize: any = { ANCHORED_ADAPTIVE_BANNER: "ANCHORED_ADAPTIVE_BANNER" };

const mockAdInstance = () => ({
  addAdEventListener: () => () => {},
  load: () => {},
  show: async () => {},
  loaded: false
});

export let RewardedAd: any = { createForAdRequest: mockAdInstance };
export let InterstitialAd: any = { createForAdRequest: mockAdInstance };
export let RewardedAdEventType: any = { LOADED: "LOADED", EARNED_REWARD: "EARNED_REWARD" };
export let AdEventType: any = { CLOSED: "CLOSED" };
export let mobileAds: any = () => ({ initialize: async () => {} });

// Only require the real module if we are outside Expo Go and not on web
if (!isExpoGo && Platform.OS !== 'web') {
  try {
    const realAds = require('react-native-google-mobile-ads');
    BannerAd = realAds.BannerAd;
    BannerAdSize = realAds.BannerAdSize;
    RewardedAd = realAds.RewardedAd;
    InterstitialAd = realAds.InterstitialAd;
    RewardedAdEventType = realAds.RewardedAdEventType;
    AdEventType = realAds.AdEventType;
    mobileAds = realAds.default || realAds.mobileAds;
  } catch (err) {
    console.warn("Failed to load react-native-google-mobile-ads", err);
  }
}

export default mobileAds;
