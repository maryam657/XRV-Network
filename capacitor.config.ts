/**
 * Capacitor Native Wrapper Configuration (Android & iOS)
 * Builds native mobile packages from the unified XRV Network Next.js codebase.
 *
 * Setup:
 *   npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
 *   npm run cap:add:android
 *   npm run cap:add:ios
 *   npm run cap:sync
 */

export interface CapacitorConfig {
  appId: string;
  appName: string;
  webDir: string;
  server?: {
    url?: string;
    cleartext?: boolean;
    androidScheme?: string;
    iosScheme?: string;
  };
  plugins?: {
    SplashScreen?: {
      launchShowDuration?: number;
      launchAutoHide?: boolean;
      backgroundColor?: string;
      androidSplashResourceName?: string;
      showSpinner?: boolean;
    };
    StatusBar?: {
      style?: "DARK" | "LIGHT" | "DEFAULT";
      backgroundColor?: string;
      overlaysWebView?: boolean;
    };
    Keyboard?: {
      resize?: "body" | "ionic" | "native" | "none";
      style?: "DARK" | "LIGHT" | "DEFAULT";
      resizeOnFullScreen?: boolean;
    };
    PushNotifications?: {
      presentationOptions?: ("badge" | "sound" | "alert")[];
    };
  };
  android?: {
    allowMixedContent?: boolean;
    captureInput?: boolean;
    webContentsDebuggingEnabled?: boolean;
  };
  ios?: {
    contentInset?: "always" | "scrollableAxes" | "never" | "automatic";
    scheme?: string;
  };
}

const config: CapacitorConfig = {
  appId: "com.xrvnetwork.app",
  appName: "XRV Network",
  webDir: "out",
  server: {
    androidScheme: "https",
    iosScheme: "xrvnetwork",
    // During local emulator debugging, set CAP_SERVER_URL in env (never ship dev URLs in store builds)
    ...(process.env.CAP_SERVER_URL
      ? { url: process.env.CAP_SERVER_URL, cleartext: true }
      : {}),
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: "#060913",
      showSpinner: false,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#060913",
      overlaysWebView: false,
    },
    Keyboard: {
      resize: "body",
      style: "DARK",
      resizeOnFullScreen: true,
    },
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  ios: {
    contentInset: "automatic",
    scheme: "xrvnetwork",
  },
};

export default config;
