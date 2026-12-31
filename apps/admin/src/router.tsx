import { createBrowserRouter } from 'react-router';
import { RequireSession } from './features/session/require-session';
import { RootError } from './layouts/root-error';
import { RootLayout } from './layouts/root-layout';

/** Every page is loaded only when it is first visited. */
export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RootError />,
    hydrateFallbackElement: <></>,
    children: [
      { path: '/login', lazy: () => import('./routes/login') },
      { path: '/accept-invite', lazy: () => import('./routes/accept-invite') },
      { path: '/forgot-password', lazy: () => import('./routes/forgot-password') },
      { path: '/reset-password', lazy: () => import('./routes/reset-password') },
      { path: '/confirm-email', lazy: () => import('./routes/confirm-email') },
      {
        element: <RequireSession />,
        children: [
          { path: '/', lazy: () => import('./routes/overview') },
          { path: '/listings', lazy: () => import('./routes/listings') },
          { path: '/verifications', lazy: () => import('./routes/verifications') },
          { path: '/reports', lazy: () => import('./routes/reports') },
          { path: '/contact-requests', lazy: () => import('./routes/contact-requests') },
          { path: '/landlords', lazy: () => import('./routes/landlords') },
          { path: '/locations', lazy: () => import('./routes/locations') },
          { path: '/blocklist', lazy: () => import('./routes/blocklist') },
          { path: '/audit-log', lazy: () => import('./routes/audit-log') },
          { path: '/system', lazy: () => import('./routes/system') },
          { path: '/security', lazy: () => import('./routes/security') },
          { path: '/team', lazy: () => import('./routes/team') },
          { path: '*', lazy: () => import('./routes/not-found') },
        ],
      },
    ],
  },
]);
