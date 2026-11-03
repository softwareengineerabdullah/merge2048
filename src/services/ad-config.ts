// ============================================
// Merge2048 — Ad Configuration
// ============================================

export const AD_CONFIG = {
  // Real AdMob IDs (update with actual IDs when created in AdMob console)
  appId: 'ca-app-pub-3940256099942544~3347511713', // Test App ID — replace with real
  interstitialId: 'ca-app-pub-3940256099942544/1033173712', // Test — replace with real
  rewardedId: 'ca-app-pub-3940256099942544/5224354917', // Test — replace with real
  bannerId: 'ca-app-pub-3940256099942544/6300978111', // Test — replace with real

  // Google Test IDs (Development)
  testInterstitialId: 'ca-app-pub-3940256099942544/1033173712',
  testRewardedId: 'ca-app-pub-3940256099942544/5224354917',
  testBannerId: 'ca-app-pub-3940256099942544/6300978111',

  get isTestMode(): boolean {
    // Always test mode until real AdMob IDs are configured
    return true;
  },

  // Frequency Rules
  interstitialEveryNGames: 2,
  maxInterstitialsPerSession: 10,
  maxRewardedPerSession: 12,

  // Timing
  interstitialDelayMs: 600,
  minTimeBetweenInterstitialsMs: 30_000,

  packageName: 'com.tolakstudio.merge2048',
} as const;
