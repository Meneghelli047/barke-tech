import { notFound } from 'next/navigation';
import { Studio } from '@/components/studio';
import { dictionaries } from '@/content/dictionaries';
import { isLocale, siteUrl, studio } from '@/lib/config';

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const schema = {
    '@context': 'https://schema.org', '@type': 'Organization', name: studio.name,
    url: siteUrl(), logo: `${siteUrl()}/brand/logo.webp`, areaServed: 'BR',
    founder: studio.partners.map(person => ({ '@type': 'Person', name: person.name, jobTitle: 'Co-CEO' })),
    contactPoint: studio.partners.map(person => ({
      '@type': 'ContactPoint', name: person.name, contactType: 'sales',
      email: person.email, telephone: '+' + person.digits,
    })),
  };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g,'\\u003c') }} />
    <Studio locale={locale} d={dictionaries[locale]} /></>;
}
