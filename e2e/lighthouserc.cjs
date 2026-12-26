/** The tenant pages on a throttled mid-range phone (NFR-P1, NFR-P2). Run from the e2e folder. */
const at = (path) => `http://localhost:3001${path}`;

module.exports = {
  ci: {
    collect: {
      startServerCommand: 'node lighthouse-server.mjs',
      startServerReadyPattern: 'Ready',
      startServerReadyTimeout: 240000,
      url: [at('/'), at('/rooms/example-room')],
      numberOfRuns: 3,
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:seo': ['error', { minScore: 0.95 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 3000 }],
        'total-byte-weight': ['error', { maxNumericValue: 512000 }],
      },
    },
    upload: { target: 'filesystem', outputDir: './lighthouse-report' },
  },
};
