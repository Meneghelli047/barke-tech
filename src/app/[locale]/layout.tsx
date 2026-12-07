import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { notFound } from 'next/navigation';
import { dictionaries } from '@/content/dictionaries';
import { isLocale, locales, siteUrl } from '@/lib/config';
import '@fontsource/manrope/latin-400.css';
import '@fontsource/manrope/latin-500.css';
import '@fontsource/manrope/latin-600.css';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '../globals.css';

export function generateStaticParams() { return locales.map(locale => ({locale})); }
export async function generateMetadata({params}: {params: Promise<{locale:string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  const d = dictionaries[locale];
  const base = siteUrl();
  return { metadataBase:new URL(base), title:d.meta.title, description:d.meta.description,
    alternates:{canonical:`/${locale}`, languages:{en:'/en', 'pt-BR':'/pt', es:'/es', 'x-default':'/pt'}},
    openGraph:{type:'website', siteName:'Barke Tech', title:d.meta.title, description:d.meta.description, url:`/${locale}`, locale: {en:'en_US',pt:'pt_BR',es:'es_ES'}[locale], images:[{url:'/brand/logo.webp',width:1408,height:768,alt:'Barke Tech'}]},
    twitter:{card:'summary_large_image',title:d.meta.title,description:d.meta.description,images:['/brand/logo.webp']},
    icons:{icon:[{url:'/brand/favicon.png',sizes:'64x64',type:'image/png'}],apple:'/brand/apple-touch-icon.png'},
  };
}
export default async function LocaleLayout({children,params}:{children:React.ReactNode;params:Promise<{locale:string}>}) {
  const {locale}=await params;
  if (!isLocale(locale)) notFound();
  return <html data-scroll-behavior="smooth" lang={locale==='pt'?'pt-BR':locale}><body>{children}<Analytics /></body></html>;
}
