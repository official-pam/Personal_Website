import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ViewTransition } from 'react';
import Experience from '../../components/Experience';
import { getGithubActivity } from '../../lib/github-activity';

// Daily revalidation: the GitHub activity sync refreshes itself, the
// page otherwise stays static. See lib/github-activity.ts.
export const revalidate = 86400;

const copy = {
  en: {
    title: 'official_pam — Beyond the Interface',
    description:
      'Engineering intelligent systems. Building ideas into reality. The personal portfolio of John Pam Emmanuel — mechatronics engineering, machine learning and creative work.',
    ogLocale: 'en_GB',
  },
  de: {
    title: 'official_pam — Jenseits der Oberfläche',
    description:
      'Intelligente Systeme entwickeln. Ideen Wirklichkeit werden lassen. Das persönliche Portfolio von John Pam Emmanuel — Mechatronik, maschinelles Lernen und kreatives Schaffen.',
    ogLocale: 'de_DE',
  },
} as const;

type Locale = keyof typeof copy;

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'de' }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = copy[(locale in copy ? locale : 'en') as Locale];
  return {
    title: t.title,
    description: t.description,
    alternates: {
      canonical: `/${locale in copy ? locale : 'en'}`,
      languages: { en: '/en', de: '/de' },
    },
    openGraph: {
      title: t.title,
      description: t.description,
      locale: t.ogLocale,
      url: `/${locale in copy ? locale : 'en'}`,
    },
  };
}

export default async function LocalizedHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (locale !== 'en' && locale !== 'de') notFound();
  const githubActivity = await getGithubActivity();
  // Crossfade the whole scene on locale switch (EN <-> DE) instead of a
  // hard cut. Browsers without the View Transitions API just navigate.
  return (
    <ViewTransition>
      <Experience locale={locale} githubActivity={githubActivity} />
    </ViewTransition>
  );
}
