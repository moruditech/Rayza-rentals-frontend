import type { MetadataRoute } from 'next';
import { publicEnv } from '../lib/env';

export default function robots(): MetadataRoute.Robots {
  return {
    // /saved stays crawlable so that its noindex tag is seen.
    rules: { userAgent: '*', allow: '/', disallow: ['/_internal/', '/preview'] },
    sitemap: `${publicEnv.NEXT_PUBLIC_SITE_URL}/sitemap.xml`,
  };
}
