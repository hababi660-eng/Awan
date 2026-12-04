import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.osama.towerdefense',
  appName: 'Nee Tower Fight',
  webDir: 'dist',
  bundledWebRuntime: false,
  plugins: {
    AdMob: {
      appId: 'ca-app-pub-6199828614841979~8134799322',
      testingDevices: ['2077ef9a63d2b398840261c8221a0c9b'],
      initializeForTesting: false,
    },
  },
};

export default config;
