import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'https://aidarsig.github.io/pearl/',
    ...(process.env.PW_SINGLE_PROCESS && {
      launchOptions: { args: ['--single-process', '--no-zygote', '--in-process-gpu'] },
    }),
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } } },
  ],
})
