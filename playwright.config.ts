/**
 * Multi-Device Playwright E2E Test Configuration
 * Targets phones (360–430px), tablets (portrait & landscape), and laptops/desktops (1280–1920px)
 * across Chromium, WebKit (Safari/iOS), and Firefox engines.
 */

export interface PlaywrightDeviceProject {
  name: string;
  use: {
    browserName: "chromium" | "webkit" | "firefox";
    viewport: { width: number; height: number };
    hasTouch?: boolean;
    isMobile?: boolean;
    deviceScaleFactor?: number;
  };
}

export interface PlaywrightMultiDeviceConfig {
  testDir: string;
  fullyParallel: boolean;
  retries: number;
  timeout: number;
  use: {
    baseURL: string;
    trace: "on-first-retry" | "off";
    screenshot: "only-on-failure" | "on";
  };
  projects: PlaywrightDeviceProject[];
}

const config: PlaywrightMultiDeviceConfig = {
  testDir: "./test",
  fullyParallel: true,
  retries: 1,
  timeout: 30000,
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "Mobile Safari - iPhone 13",
      use: {
        browserName: "webkit",
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
        deviceScaleFactor: 3,
      },
    },
    {
      name: "Mobile Chrome - Pixel 7",
      use: {
        browserName: "chromium",
        viewport: { width: 412, height: 915 },
        hasTouch: true,
        isMobile: true,
        deviceScaleFactor: 2.625,
      },
    },
    {
      name: "Compact Phone - Galaxy S21",
      use: {
        browserName: "chromium",
        viewport: { width: 360, height: 800 },
        hasTouch: true,
        isMobile: true,
        deviceScaleFactor: 3,
      },
    },
    {
      name: "Tablet Portrait - iPad Mini",
      use: {
        browserName: "webkit",
        viewport: { width: 768, height: 1024 },
        hasTouch: true,
        isMobile: false,
        deviceScaleFactor: 2,
      },
    },
    {
      name: "Tablet Landscape - iPad Pro",
      use: {
        browserName: "webkit",
        viewport: { width: 1024, height: 768 },
        hasTouch: true,
        isMobile: false,
        deviceScaleFactor: 2,
      },
    },
    {
      name: "Desktop Chrome",
      use: {
        browserName: "chromium",
        viewport: { width: 1280, height: 800 },
        hasTouch: false,
        isMobile: false,
      },
    },
    {
      name: "Desktop Safari WebKit",
      use: {
        browserName: "webkit",
        viewport: { width: 1440, height: 900 },
        hasTouch: false,
        isMobile: false,
      },
    },
    {
      name: "Desktop Firefox",
      use: {
        browserName: "firefox",
        viewport: { width: 1920, height: 1080 },
        hasTouch: false,
        isMobile: false,
      },
    },
  ],
};

export default config;
