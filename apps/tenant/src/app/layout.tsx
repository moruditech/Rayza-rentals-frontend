import '@rayza/ui/styles/tenant.css';
import '../styles/tenant.css';
import { IconSprite, ToastProvider } from '@rayza/ui';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { publicEnv } from '../lib/env';

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
  title: 'Rayza Rentals',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <IconSprite />
        {/* Without JavaScript these controls cannot work, so they are not shown. */}
        <noscript>
          <style>{'.cta,.pl,.dock,.save,.js-only{display:none!important}'}</style>
        </noscript>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
