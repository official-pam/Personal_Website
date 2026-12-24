import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'official_pam — Beyond the Interface',
    short_name: 'official_pam',
    description:
      'Engineering intelligent systems. Building ideas into reality. The personal portfolio of John Pam Emmanuel.',
    start_url: '/en',
    display: 'standalone',
    background_color: '#000000',
    theme_color: '#000000',
    lang: 'en',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    ],
  };
}
