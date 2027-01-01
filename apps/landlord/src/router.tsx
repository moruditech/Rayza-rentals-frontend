import { createBrowserRouter, Navigate } from 'react-router';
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
      { path: '/login', lazy: () => import('./routes/auth/login') },
      { path: '/register', lazy: () => import('./routes/auth/register') },
      { path: '/verify-email', lazy: () => import('./routes/auth/verify-email') },
      { path: '/confirm-email', lazy: () => import('./routes/auth/confirm-new-email') },
      { path: '/forgot-password', lazy: () => import('./routes/auth/forgot') },
      { path: '/accept-invite', lazy: () => import('./routes/auth/accept-invite') },
      { path: '/reset-password', lazy: () => import('./routes/auth/reset') },
      { path: '/confirm-availability', lazy: () => import('./routes/availability/availability') },
      { path: '/contact-admin', lazy: () => import('./routes/contact-admin/contact-admin') },
      { path: '/terms', lazy: () => import('./routes/terms/terms') },
      { path: '/privacy', lazy: () => import('./routes/privacy/privacy') },
      { path: '/popia', lazy: () => import('./routes/popia/popia') },
      {
        element: <RequireSession />,
        children: [
          { path: '/', lazy: () => import('./routes/overview/overview') },
          // Emails from the API link here.
          { path: '/dashboard', element: <Navigate to="/" replace /> },
          { path: '/listings', lazy: () => import('./routes/listings/listings') },
          { path: '/listings/new', lazy: () => import('./routes/editor/editor') },
          { path: '/listings/:listingId/edit', lazy: () => import('./routes/editor/editor') },
          { path: '/listings/:listingId/rent', lazy: () => import('./routes/rent/rent') },
          { path: '/rent', lazy: () => import('./routes/rent/overview') },
          { path: '/verification', lazy: () => import('./routes/verification/verification') },
          { path: '/account', lazy: () => import('./routes/account/account') },
        ],
      },
      { path: '*', lazy: () => import('./routes/not-found') },
    ],
  },
]);
