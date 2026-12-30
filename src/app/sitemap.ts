import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || 'https://cobidaluot-cu.vercel.app';

  const lastModified = new Date('2026-12-26T00:00:00.000Z');

  const routes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: 'daily',
      priority: 1,
    },
  ];

  for (let i = 1; i <= 50; i++) {
    const id = `CO-${String(i).padStart(2, '0')}`;
    routes.push({
      url: `${siteUrl}/product/${id}`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  for (let i = 1; i <= 30; i++) {
    const id = `PK-${String(i).padStart(2, '0')}`;
    routes.push({
      url: `${siteUrl}/product/${id}`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.6,
    });
  }

  for (let i = 1; i <= 20; i++) {
    const id = `DV-${String(i).padStart(2, '0')}`;
    routes.push({
      url: `${siteUrl}/product/${id}`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.6,
    });
  }

  return routes;
}
