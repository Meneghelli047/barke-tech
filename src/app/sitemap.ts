import type { MetadataRoute } from 'next';
import { locales, siteUrl } from '@/lib/config';
export default function sitemap():MetadataRoute.Sitemap {return locales.map(locale=>({url:`${siteUrl()}/${locale}`,changeFrequency:'monthly',priority:locale==='pt'?1:0.9,alternates:{languages:{en:`${siteUrl()}/en`,'pt-BR':`${siteUrl()}/pt`,es:`${siteUrl()}/es`}}}));}
