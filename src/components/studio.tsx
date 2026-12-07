'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, MotionConfig, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ArrowDown, ArrowUp, Plus, Menu, X, Globe2, Layers3, RotateCw, Pause, Play } from 'lucide-react';
import { filters, projects, type ProjectFilter } from '@/content/projects';
import type { Dictionary } from '@/content/dictionaries';
import { locales, studio, type Locale } from '@/lib/config';
import { DirectContact } from './direct-contact';
import { ServiceExplorer } from './service-explorer';
import { ProjectShowcase } from './project-showcase';
import { PointerEffects } from './pointer-effects';
import { Positioning } from './positioning';
import { ScrollChoreography } from './scroll-choreography';

const Hero3DScene = dynamic(() => import('./hero-3d-scene').then(module => module.Hero3DScene), { ssr: false });
const Showcase3DScene = dynamic(() => import('./showcase-3d-scene').then(module => module.Showcase3DScene), { ssr: false });
const sceneLabels = {
  pt: { pause: 'Pausar animações', play: 'Retomar animações', layers: 'Separar camadas', rotate: 'Girar monograma', controls: 'Controles da cena' },
  en: { pause: 'Pause animations', play: 'Resume animations', layers: 'Separate layers', rotate: 'Rotate monogram', controls: 'Scene controls' },
  es: { pause: 'Pausar animaciones', play: 'Reanudar animaciones', layers: 'Separar capas', rotate: 'Girar monograma', controls: 'Controles de la escena' },
};

const anchors=['services','work','process','about','contact'];
function Brand({footer=false}:{footer?:boolean}) {return <a href="#top" className={`brand ${footer?'footer-brand':''}`} aria-label="Barke Tech"><Image src="/brand/monogram.webp" width={38} height={48} alt=""/><span>BARKE<span className="brand-tech">TECH</span></span></a>;}
export function Studio({locale,d}:{locale:Locale;d:Dictionary}) {
  const [menu,setMenu]=useState(false);
  const [scrolled,setScrolled]=useState(false);
  const [filter,setFilter]=useState<ProjectFilter>('all');
  const [preview,setPreview]=useState(false);
  const [paused,setPaused]=useState(false);
  const [exploded,setExploded]=useState(false);
  const [turn,setTurn]=useState(0);
  const root=useRef<HTMLDivElement>(null);
  const menuButton=useRef<HTMLButtonElement>(null);
  const reduce=useReducedMotion();
  const labels=sceneLabels[locale];
  useEffect(()=>{
    const update=()=>setScrolled(window.scrollY>30);update();window.addEventListener('scroll',update,{passive:true});
    return ()=>window.removeEventListener('scroll',update);
  },[]);
  useEffect(()=>{
    if(!menu)return;
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){setMenu(false);menuButton.current?.focus();}};
    document.addEventListener('keydown',escape);return()=>document.removeEventListener('keydown',escape);
  },[menu]);
  useEffect(()=>{if(new URLSearchParams(window.location.search).get('preview')==='1')setPreview(true);},[]);
  function chooseIntent(wantsPreview: boolean) {
    setPreview(wantsPreview);
    const url = new URL(window.location.href);
    if (wantsPreview) url.searchParams.set('preview', '1');
    else url.searchParams.delete('preview');
    url.hash = 'contact';
    window.history.replaceState(window.history.state, '', url);
  }
  function requestPreview(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    chooseIntent(true);
    const section = document.getElementById('contact');
    section?.focus({ preventScroll: true });
    section?.scrollIntoView({ behavior: reduce || paused ? 'instant' : 'smooth' });
  }
  return <MotionConfig reducedMotion={paused?'always':'user'}><div ref={root} id="top" data-motion-paused={paused}><PointerEffects paused={paused}/><ScrollChoreography root={root} paused={paused}/>
    <a className="skip-link" href="#main">{d.skip}</a>
    <header className={`header ${scrolled?'is-scrolled':''}`}>
      <span className="reading-progress" aria-hidden="true"/>
      <div className="nav-shell"><Brand/>
        <nav className="desktop-nav" aria-label={d.nav.join(', ')}>{anchors.map((id,i)=><a href={`#${id}`} key={id}>{d.nav[i]}</a>)}</nav>
        <div className="nav-actions"><div className="languages" aria-label={d.language}>{locales.map(l=><Link key={l} href={`/${l}`} hrefLang={l==='pt'?'pt-BR':l} lang={l} aria-current={locale===l?'page':undefined} onClick={()=>setMenu(false)}>{l.toUpperCase()}</Link>)}</div><a className="nav-contact" href="#contact">{d.contactUs}<ArrowUpRight size={15}/></a><button ref={menuButton} className="menu-toggle" onClick={()=>setMenu(!menu)} aria-expanded={menu} aria-controls="mobile-menu" aria-label={menu?d.closeMenu:d.menu}>{menu?<X/>:<Menu/>}</button></div>
      </div>
      {menu&&<nav id="mobile-menu" className="mobile-nav" aria-label={d.menu}>{anchors.map((id,i)=><a href={`#${id}`} key={id} onClick={()=>setMenu(false)}><span>0{i+1}</span>{d.nav[i]}<ArrowUpRight size={20}/></a>)}</nav>}
    </header>
    <main id="main">
      <section className="hero cinematic-hero" aria-labelledby="hero-title">
        <div className="hero-grid" aria-hidden="true"/>
        <Hero3DScene paused={paused} exploded={exploded} turn={turn}/>
        <div className="hero-main section-shell"><div className="hero-copy">
          <p className="eyebrow hero-eyebrow"><span className="tiny-line"/>{d.hero.eyebrow}</p>
          <h1 id="hero-title"><span className="hero-opening">{d.hero.line1}<br/>{d.hero.line2}<br/>{d.hero.line3}</span><span className="hero-closing">{d.hero.line4}<br/><span className="gold-word">{d.hero.accent}</span></span></h1>
          <p className="hero-description">{d.hero.description}</p>
          <div className="hero-ctas"><a href="#contact" className="button button-gold">{d.contactUs}<ArrowUpRight size={18}/></a><a href={`/${locale}?preview=1#contact`} className="button button-outline" onClick={requestPreview}>{d.previewCta}<Plus size={17}/></a></div>
          <p className="hero-note">{d.hero.note}</p>
        </div>
        <div className="hero-art">
          <div className="art-coordinate top-coordinate"><span>BARKE TECH / 001</span><Plus size={13}/></div>
          <div className="monogram-stage"><Image src="/brand/monogram.webp" width={265} height={330} alt="Barke Tech" priority className="hero-monogram"/></div>
          <div className="scene-footer"><span className="scene-signature">BARKE<span>TECH</span></span><div className="scene-controls" role="group" aria-label={labels.controls}>
            <button type="button" aria-label={labels.layers} aria-pressed={exploded} data-tooltip={labels.layers} onClick={()=>setExploded(!exploded)}><Layers3 size={18}/></button>
            <button type="button" aria-label={labels.rotate} data-tooltip={labels.rotate} onClick={()=>setTurn(value=>value+1)}><RotateCw size={18}/></button>
            <button type="button" aria-label={paused?labels.play:labels.pause} aria-pressed={paused} data-tooltip={paused?labels.play:labels.pause} onClick={()=>setPaused(!paused)}>{paused?<Play size={17}/>:<Pause size={17}/>}</button>
          </div></div>
        </div></div>
        <div className="hero-bottom section-shell"><a href="#services"><span className="scroll-circle"><ArrowDown size={16}/></span>{d.hero.scroll}</a><span><Globe2 size={14}/>{d.hero.side}</span><span className="hero-index">01 — 05</span></div>
      </section>
      <Positioning items={d.trust} locale={locale} globallyPaused={paused}/>
      <section id="services" className="section-shell section-pad services" aria-labelledby="services-title">
        <SectionHeading eyebrow={d.services.eyebrow} title={d.services.title} accent={d.services.accent} id="services-title"/>
        <ServiceExplorer d={d} locale={locale}/>
      </section>
      <section id="work" className="work section-pad" aria-labelledby="work-title"><div className="section-shell">
        <SectionHeading eyebrow={d.work.eyebrow} title={d.work.title} accent={d.work.accent} id="work-title"/><div className="work-intro"><p>{d.work.intro}</p><span>{String(projects.length).padStart(2,'0')} / {d.work.count}</span></div>
        <div className="project-filters" aria-label={d.work.eyebrow}>{filters.map(f=><button key={f} onClick={()=>setFilter(f)} aria-controls="portfolio-gallery" aria-pressed={filter===f}>{d.work[f]}<span>{f==='all'?projects.length:projects.filter(p=>p.category===f).length}</span></button>)}</div>
        <ProjectShowcase d={d} filter={filter}/>
      </div></section>
      <section className="preview immersive-preview" aria-labelledby="preview-title"><div className="preview-inner section-shell"><div className="preview-graphic" aria-hidden="true"><div className="preview-fallback"><Image src="/projects/fabi.webp" alt="" width={1120} height={680} sizes="(max-width:720px) 90vw, 45vw"/></div><Showcase3DScene paused={paused}/></div><div className="preview-copy"><p className="eyebrow">{d.preview.eyebrow}</p><h2 id="preview-title">{d.preview.title}<br/><span>{d.preview.accent}</span></h2><p>{d.preview.text}</p><a href={`/${locale}?preview=1#contact`} onClick={requestPreview} className="button button-gold">{d.preview.cta}<ArrowUpRight size={18}/></a><p className="preview-note">{d.preview.note}</p></div></div></section>
      <section id="process" className="section-shell section-pad process" aria-labelledby="process-title"><SectionHeading eyebrow={d.process.eyebrow} title={d.process.title} accent={d.process.accent} id="process-title"/><p className="section-intro">{d.process.intro}</p><div className="process-grid"><span className="process-line" aria-hidden="true"/>{d.process.steps.map(([title,text],i)=><div className="process-step" key={title}><span className="step-number">0{i+1}</span><h3>{title}</h3><p>{text}</p></div>)}</div></section>
      <section id="about" className="about section-pad" aria-labelledby="about-title"><div className="section-shell about-layout"><div><SectionHeading eyebrow={d.about.eyebrow} title={d.about.title} accent={d.about.accent} id="about-title"/><div className="about-signature"><Image src="/brand/monogram.webp" width={62} height={78} alt=""/><span>{d.about.bottom}</span></div></div><div className="about-copy"><p className="about-lead">{d.about.text}</p><p>{d.about.text2}</p><ul>{d.about.values.map(v=><li key={v}><Plus size={15}/>{v}</li>)}</ul><div className="founders"><p className="eyebrow">{d.about.founders}</p>{studio.partners.map(p=><p key={p.email}>{p.name}</p>)}</div></div></div></section>
      <section id="contact" tabIndex={-1} className="section-shell section-pad contact" aria-labelledby="contact-title">
        <div className="contact-layout">
          <div>
            <SectionHeading eyebrow={d.contact.eyebrow} title={d.contact.title} accent={d.contact.accent} id="contact-title" />
            <p className="contact-intro">{d.contact.intro}</p>
          </div>
          <DirectContact t={d.contact} preview={preview} onIntentChange={chooseIntent} />
        </div>
      </section>
    </main>
    <footer className="footer"><div className="section-shell"><div className="footer-main"><div><Brand footer/><p>{d.footer.tagline}</p><span className="footer-location">{d.footer.location}</span></div><nav aria-label={d.nav.join(', ')}>{anchors.map((id,i)=><a href={`#${id}`} key={id}>{d.nav[i]}</a>)}</nav><div className="footer-contact"><a href="#contact">{d.contactUs}<ArrowUpRight size={15}/></a><div className="languages" aria-label={d.language}>{locales.map(l=><Link key={l} href={`/${l}`} hrefLang={l} aria-current={locale===l?'page':undefined}>{l.toUpperCase()}</Link>)}</div></div></div><div className="footer-bottom"><p>© {new Date().getFullYear()} Barke Tech. {d.footer.rights}</p><a href="#top">{d.footer.top}<ArrowUp size={16}/></a></div></div></footer>
  </div></MotionConfig>;
}
function SectionHeading({eyebrow,title,accent,id}:{eyebrow:string;title:string;accent:string;id:string}) {
  return <div className="section-heading"><p className="eyebrow">{eyebrow}</p><motion.h2 id={id} initial={false} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.2}}>{title}<br/><span>{accent}</span></motion.h2></div>;
}
