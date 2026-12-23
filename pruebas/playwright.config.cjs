const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: '.', testMatch: '*.spec.cjs', testIgnore: '**/resultados/**', fullyParallel: true, workers: process.env.CI ? 2 : 8, timeout: 30000, retries: 0,
  outputDir: 'resultados/fallas', reporter: [['line'], ['json', { outputFile: 'resultados/resultado.json' }]],
  globalSetup: require.resolve('./preparar.cjs'),
  use: { locale: 'es-CL', timezoneId: 'America/Santiago', actionTimeout: 6000, launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] } }
});
