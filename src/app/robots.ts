import type { MetadataRoute } from 'next';

import { getPublicEnvironment } from '@/config/environment.client';
import { ROBOTS_DISALLOW_PATHS } from '@/constants/seo.constant';
import { isNoIndexDeployment } from '@/utils/seo';

export default function robots(): MetadataRoute.Robots {
  const { NEXT_PUBLIC_SITE_URL } = getPublicEnvironment();
  const noIndex = isNoIndexDeployment({
    siteUrl: NEXT_PUBLIC_SITE_URL,
  });

  if (noIndex) {
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
    };
  }

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [...ROBOTS_DISALLOW_PATHS],
    },
    sitemap: new URL('/sitemap.xml', NEXT_PUBLIC_SITE_URL).toString(),
  };
}
