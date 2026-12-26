/** Shared Vitest settings. */
export const vitestPreset = {
  include: ['{apps,packages}/**/*.test.{ts,tsx}'],
  exclude: ['**/node_modules/**', '**/dist/**', '**/.next/**'],
  environment: 'node',
};
