'use client';

import { useEffect, type RefObject } from 'react';

export function ScrollChoreography({ root, paused }: { root: RefObject<HTMLDivElement | null>; paused: boolean }) {
  useEffect(() => {
    if (paused) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled || !root.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      media.add({ desktop: '(min-width: 900px)', motion: '(prefers-reduced-motion: no-preference)' }, context => {
        if (!context.conditions?.motion) return;
        const desktop = context.conditions.desktop;
        const scope = gsap.context(() => {
          gsap.to('.reading-progress', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: .2 } });
          gsap.fromTo('.hero-copy', { y: 0, opacity: 1 }, { y: desktop ? -90 : -25, opacity: .18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 18%', scrub: .6 } });
          gsap.utils.toArray<HTMLElement>('.section-heading').forEach(element => {
            gsap.fromTo(element, { y: 45, rotateX: 12, transformPerspective: 900 }, { y: 0, rotateX: 0, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 95%', end: 'top 64%', scrub: .7 } });
          });
          gsap.fromTo('.service-stage', { y: 60, rotateY: desktop ? -12 : 0, transformPerspective: 1200 }, { y: 0, rotateY: 0, ease: 'none', scrollTrigger: { trigger: '.service-explorer', start: 'top 85%', end: 'top 25%', scrub: .8 } });
          gsap.fromTo('.preview-copy', { y: 50 }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.preview', start: 'top 85%', end: 'top 30%', scrub: .8 } });
          gsap.utils.toArray<HTMLElement>('.process-step').forEach((step, index) => {
            gsap.fromTo(step, { y: 42, rotateX: 20, transformPerspective: 800 }, { y: 0, rotateX: 0, ease: 'none', scrollTrigger: { trigger: step, start: `top ${92 - (desktop ? index * 3 : 0)}%`, end: 'top 58%', scrub: .5 } });
          });
          gsap.fromTo('.process-line', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.process-grid', start: 'top 82%', end: 'top 30%', scrub: .8 } });
          gsap.fromTo('.about-signature img', { rotateY: -30, rotateZ: -8, transformPerspective: 900 }, { rotateY: 30, rotateZ: 8, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: 1 } });
        }, root);
        return () => scope.revert();
      });
      dispose = () => media.revert();
    });
    return () => { cancelled = true; dispose?.(); };
  }, [paused, root]);
  return null;
}
