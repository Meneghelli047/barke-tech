export const locales = ['pt', 'en', 'es'] as const;
export type Locale = typeof locales[number];
export const isLocale = (value: string): value is Locale => locales.includes(value as Locale);

export const studio = {
  name: 'Barke Tech',
  partners: [
    { name: 'Thiago Meneghelli Barkemeyer', firstName: 'Thiago', email: 'thiagomeneghellibarkemeyer@gmail.com', phone: '+55 (47) 99289-0760', digits: '5547992890760' },
    { name: 'Lucas Felipe de Souza Barkemeyer', firstName: 'Lucas', email: 'lucasfelipe26souza@gmail.com', phone: '+55 (47) 93381-3639', digits: '5547933813639' },
  ],
};

export function siteUrl() {
  const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  return (process.env.NEXT_PUBLIC_SITE_URL || (domain ? `https://${domain}` : 'http://localhost:3000')).replace(/\/$/, '');
}
