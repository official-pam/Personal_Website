import type { MetadataRoute } from 'next';

const base = 'https://official-pam.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  return (['en', 'de'] as const).map((locale) => ({
    url: `${base}/${locale}`,
    changeFrequency: 'monthly',
    priority: locale === 'en' ? 1 : 0.8,
    alternates: {
      languages: { en: `${base}/en`, de: `${base}/de` },
    },
  }));
}
