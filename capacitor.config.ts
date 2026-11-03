import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tolakstudio.merge2048',
  appName: 'Merge 2048',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#0a0a1a',
  },
  plugins: {
    AdMob: {
      androidAppId: 'ca-app-pub-3940256099942544~3347511713', // Test — replace with real
    },
  },
};

export default config;

