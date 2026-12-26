/** Boundaries from the architecture document, section 7.1. */
module.exports = {
  forbidden: [
    {
      name: 'apps-never-import-each-other',
      severity: 'error',
      from: { path: '^apps/([^/]+)/' },
      to: { path: '^apps/', pathNot: '^apps/$1/' },
    },
    {
      name: 'packages-never-import-apps',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: '^apps/' },
    },
    {
      name: 'ui-imports-only-utils-and-content',
      severity: 'error',
      from: { path: '^packages/ui/' },
      to: { path: '^packages/', pathNot: '^packages/(ui|utils|content|config)/' },
    },
    {
      name: 'api-client-has-no-ui',
      severity: 'error',
      from: { path: '^packages/api-client/' },
      to: { path: '^packages/ui/' },
    },
    {
      name: 'api-client-has-no-react',
      severity: 'error',
      from: { path: '^packages/api-client/' },
      to: { path: '(^|node_modules/)(react|react-dom)(/|$)' },
    },
    {
      name: 'no-backend-code',
      severity: 'error',
      from: {},
      to: { path: '(^\\.\\./|rayza-rentals|@rayza/server|packages/server)' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '(^|/)(dist|\\.next)/' },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'types', 'default'],
    },
  },
};
