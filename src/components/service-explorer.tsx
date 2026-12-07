'use client';
import { useState, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { Dictionary } from '@/content/dictionaries';
import type { Locale } from '@/lib/config';
const groups = [[0,1,5],[2,3,4],[6,7,8],[9]];
const names={en:['Websites & identity','Commerce & connection','Performance & care','Your next idea'],pt:['Sites e identidade','Comércio e conexão','Desempenho e cuidado','Sua próxima ideia'],es:['Sitios e identidad','Comercio y conexión','Rendimiento y cuidado','Tu próxima idea']};
const hints={en:'Explore what your business needs',pt:'Explore o que seu negócio precisa',es:'Explora lo que tu negocio necesita'};
export function ServiceExplorer({d,locale}:{d:Dictionary;locale:Locale}){
 const [active,setActive]=useState(0);
 const tabs=useRef<(HTMLButtonElement|null)[]>([]);
 const reduce=useReducedMotion();
 return <div className="service-explorer"><div className="service-selector"><p className="explorer-intro">{d.services.intro}</p><div role="tablist" aria-label={hints[locale]} aria-orientation="vertical">{names[locale].map((name,i)=><button key={name} ref={el=>{tabs.current[i]=el;}} id={`service-tab-${i}`} role="tab" aria-selected={active===i} aria-controls={`service-panel-${i}`} tabIndex={active===i?0:-1} onClick={()=>setActive(i)} onPointerEnter={e=>{if(e.pointerType==='mouse')setActive(i);}} onKeyDown={e=>{let next=i;if(e.key==='ArrowDown'||e.key==='ArrowRight')next=(i+1)%4;else if(e.key==='ArrowUp'||e.key==='ArrowLeft')next=(i+3)%4;else if(e.key==='Home')next=0;else if(e.key==='End')next=3;else return;e.preventDefault();setActive(next);tabs.current[next]?.focus();}}><span className="service-tab-index">0{i+1}</span><span>{name}</span><ArrowUpRight size={22}/>{active===i&&<motion.span layoutId="service-indicator" className="service-active-line" transition={{duration:reduce?0:.35}}/>}</button>)}</div><a href="#contact" className="text-link">{d.services.cta}<ArrowUpRight size={17}/></a></div><div className="service-stage"><span className="service-stage-index" aria-hidden="true">0{active+1}</span><AnimatePresence mode="wait" initial={false}><motion.div className="service-panel" key={active} role="tabpanel" id={`service-panel-${active}`} aria-labelledby={`service-tab-${active}`} tabIndex={0} initial={{opacity:0,x:reduce?0:18}} animate={{opacity:1,x:0}} exit={{opacity:0,x:reduce?0:-12}} transition={{duration:reduce?0:.18}}>{groups[active].map((index)=><div className="service-detail" key={index}><h3>{d.services.items[index][0]}</h3><p>{d.services.items[index][1]}</p></div>)}</motion.div></AnimatePresence><div className="stage-footer"><span>BARKE TECH</span><span>{String(active+1).padStart(2,'0')} / 04</span></div></div></div>;
}
