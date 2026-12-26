# End-to-end tests

The tests build the three apps against a mock API, so the backend is not needed.
Run these from the repository root.

```bash
npx playwright install        # once, downloads the browsers
npm test -w @rayza/e2e        # journeys, failures, size budget and accessibility
npm run lighthouse -w @rayza/e2e
```

One browser only: `npm test -w @rayza/e2e -- --project=android`

Ports 3001, 4010, 5173 and 5174 must be free.
