import { tmpdir } from "node:os";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.E2E_PORT || 3100);
const localDataDir =
  process.env.E2E_LOCAL_DATA_DIR ||
  path.join(tmpdir(), `scalability-book-e2e-data-${port}`);
const buildDir =
  process.env.E2E_BUILD_DIR ||
  path.join(tmpdir(), `scalability-book-e2e-build-${port}`);

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: "on-first-retry",
    viewport: { width: 1280, height: 900 },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "webkit",
      testMatch: [
        "benchmark-simulation-demo.spec.ts",
        "browser-compatibility-demo.spec.ts",
        "orchestration-demo.spec.ts",
        "course-workspace.spec.ts",
        "concept-navigation.spec.ts",
        "concept-semantic-zoom.spec.ts",
        "concept-subgroups.spec.ts",
        "theme-initialization.spec.ts",
        "setup-guide-navigation.spec.ts",
        "site-navigation.spec.ts",
        "reader-search.spec.ts",
        "toc-highlight.spec.ts",
        "learning-workspace.spec.ts",
        "learning-demo-bridge.spec.ts",
        "learning-peer-inquiry.spec.ts",
        "learning-onboarding.spec.ts",
        "learning-local-model.spec.ts",
        "demo-result.spec.ts",
        "account-learning.spec.ts",
      ],
      use: { ...devices["Desktop Safari"] },
    },
  ],
  webServer: {
    command: `PORT=${port} BUILD_DIR=${buildDir} LOCAL_DATA_DIR=${localDataDir} RESET_LOCAL_COMMENTS=1 SOURCE_WATCHING=manual COURSE_TEST_IDENTITIES=1 npm run dev`,
    url: `http://127.0.0.1:${port}/chapters/introduction/`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
