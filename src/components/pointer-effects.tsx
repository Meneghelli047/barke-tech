'use client';
import {useEffect} from 'react';
export function PointerEffects({paused=false}:{paused?:boolean}){
 useEffect(()=>{
  if(paused)return;
  const media=window.matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)');
  const cleanup: (()=>void)[]=[];
  const init=()=>{
   cleanup.splice(0).forEach(fn=>fn());if(!media.matches)return;
   document.querySelectorAll<HTMLElement>('.button,.nav-contact').forEach(button=>{
    const move=(event:PointerEvent)=>{const r=button.getBoundingClientRect();button.style.translate=`${(event.clientX-r.left-r.width/2)*.1}px ${(event.clientY-r.top-r.height/2)*.14}px`;};
    const reset=()=>{button.style.translate='0px 0px';};
    button.addEventListener('pointermove',move);button.addEventListener('pointerleave',reset);button.addEventListener('blur',reset);
    cleanup.push(()=>{button.removeEventListener('pointermove',move);button.removeEventListener('pointerleave',reset);button.removeEventListener('blur',reset);reset();});
   });
  };init();media.addEventListener('change',init);
  return()=>{cleanup.forEach(fn=>fn());media.removeEventListener('change',init);};
 },[paused]);
 return null;
}
