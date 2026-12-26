import '@rayza/ui/styles/dashboard.css';
import './styles/landlord.css';
import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { Providers } from './providers';
import { router } from './router';

// Component preview at /preview, left out of production builds.
const Preview = import.meta.env.DEV
  ? lazy(() => import('@rayza/ui/preview').then((module) => ({ default: module.DashboardGallery })))
  : null;

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root element');

createRoot(root).render(
  <StrictMode>
    {Preview && window.location.pathname === '/preview' ? (
      <Suspense fallback={null}>
        <Preview product="Landlords" />
      </Suspense>
    ) : (
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    )}
  </StrictMode>,
);
