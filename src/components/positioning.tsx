'use client';
import {useState} from 'react';
import {Pause,Play} from 'lucide-react';
import type {Locale} from '@/lib/config';
const labels={en:['Pause movement','Resume movement'],pt:['Pausar movimento','Retomar movimento'],es:['Pausar movimiento','Reanudar movimiento']};
export function Positioning({items,locale,globallyPaused}:{items:string[];locale:Locale;globallyPaused:boolean}){
 const [paused,setPaused]=useState(false);
 return <div className={`positioning positioning-editorial ${paused||globallyPaused?'is-paused':''}`}><div className="positioning-track">{[0,1].map(copy=><div className="positioning-set" key={copy} aria-hidden={copy===1?true:undefined}>{items.map(text=><span key={text}>{text}<i aria-hidden="true">/</i></span>)}</div>)}</div><button hidden={globallyPaused} className="belt-control" type="button" aria-label={labels[locale][paused?1:0]} aria-pressed={paused} onClick={()=>setPaused(!paused)}>{paused?<Play size={14}/>:<Pause size={14}/>}</button></div>;
}
