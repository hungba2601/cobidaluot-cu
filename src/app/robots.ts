import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || 'https://cobidaluot-cu.vercel.app';

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/product/'],
        disallow: ['/admin'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
