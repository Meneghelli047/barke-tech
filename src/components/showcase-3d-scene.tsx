'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import {
  ACESFilmicToneMapping, BoxGeometry, DirectionalLight, Group,
  HemisphereLight, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, TextureLoader,
  Vector2, WebGLRenderer,
} from 'three';

export function Showcase3DScene({ paused }: { paused: boolean }) {
  const mount = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  useLayoutEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let cleanup: (() => void) | undefined;
    const lazy = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || cleanup) return;
      lazy.disconnect();
      let renderer: WebGLRenderer;
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
      if (!context) { host.dataset.state = 'fallback'; return; }
      try { renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true, powerPreference: 'low-power' }); }
      catch { host.dataset.state = 'fallback'; return; }
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
      renderer.toneMapping = ACESFilmicToneMapping;
      host.appendChild(renderer.domElement);
      const scene = new Scene();
      const camera = new PerspectiveCamera(35, 1, .1, 50);
      camera.position.set(0, .15, 9.5);
      scene.add(new HemisphereLight('#ffffff', '#364c53', 3));
      const light = new DirectionalLight('#b6e9e5', 3);
      light.position.set(-3, 4, 6); scene.add(light);
      const root = new Group(); scene.add(root);
      const caseGeometry = new BoxGeometry(3.8, 2.64, .09);
      const screenGeometry = new PlaneGeometry(3.62, 2.32);
      const barGeometry = new PlaneGeometry(3.62, .13);
      const body = new MeshStandardMaterial({ color: '#263238', metalness: .7, roughness: .28 });
      const bar = new MeshBasicMaterial({ color: '#10171a' });
      const loader = new TextureLoader();
      let disposed = false;
      let ready = 0;
      const screenMaterials: MeshBasicMaterial[] = [];
      const panels: Group[] = [];
      const textures = ['brasa','requinte','fabi'].map((slug, index) => {
        const texture = loader.load(`/projects/${slug}.webp`, () => {
          if (disposed) { texture.dispose(); return; }
          ready++;
          if (ready === 3) { host.dataset.state = 'ready'; wake(); }
        }, undefined, () => { if (!disposed) host.dataset.state = 'fallback'; });
        texture.colorSpace = SRGBColorSpace;
        texture.repeat.set(.95, 1); texture.offset.set(.025, 0);
        const material = new MeshBasicMaterial({ map: texture, toneMapped: false });
        screenMaterials.push(material);
        const panel = new Group();
        panel.add(new Mesh(caseGeometry, body));
        const screen = new Mesh(screenGeometry, material);
        screen.position.set(0, -.06, .052); panel.add(screen);
        const header = new Mesh(barGeometry, bar);
        header.position.set(0, 1.19, .053); panel.add(header);
        panel.position.set((index - 1) * .6, (index - 1) * -.2, (index - 1) * .65);
        root.add(panel); panels.push(panel);
        return texture;
      });
      const media = matchMedia('(prefers-reduced-motion: reduce)');
      let reduce = media.matches;
      let visible = true, frame = 0, last = 0, lastDraw = 0, time = 0, progress = .4;
      const pointer = new Vector2(); const target = new Vector2();
      const resize = () => {
        const width = Math.max(host.clientWidth, 1), height = Math.max(host.clientHeight, 1);
        renderer.setSize(width, height, false);
        camera.aspect = width / height; camera.updateProjectionMatrix();
        root.scale.setScalar(width < 450 ? .75 : .95);
        wake();
      };
      const render = (now: number) => {
        frame = 0;
        if (!visible || document.hidden || disposed) return;
        if (now - lastDraw < 1000 / 30) { frame = requestAnimationFrame(render); return; }
        lastDraw = now;
        const delta = Math.min((now - (last || now)) / 1000, .05); last = now;
        const moving = !reduce && !pausedRef.current;
        if (moving) {
          time += delta;
          pointer.lerp(target, 1 - Math.exp(-delta * 4));
          const bounds = host.getBoundingClientRect();
          progress = MathUtils.lerp(progress, MathUtils.clamp((innerHeight - bounds.top) / (innerHeight + bounds.height), 0, 1), 1 - Math.exp(-delta * 4));
        }
        const spread = moving ? .6 + Math.sin(progress * Math.PI) * .65 : .85;
        panels.forEach((panel, i) => {
          const order = i - 1;
          panel.position.set(order * spread, order * .26 + (moving ? Math.sin(time * .7 + i) * .055 : 0), order * .65);
          panel.rotation.set(-.06, order * -.12, order * -.06);
        });
        root.rotation.set(moving ? .08 - pointer.y * .1 : .08, -.25 + (moving ? pointer.x * .2 + (progress - .5) * .35 : 0), .025);
        renderer.render(scene, camera);
        if (moving) frame = requestAnimationFrame(render);
      };
      function wake() { if (!frame && visible && !document.hidden && !disposed) { last = 0; frame = requestAnimationFrame(render); } }
      const move = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse' || reduce || pausedRef.current) return;
        const bounds = host.getBoundingClientRect();
        target.set((event.clientX - bounds.left) / bounds.width * 2 - 1, (event.clientY - bounds.top) / bounds.height * 2 - 1); wake();
      };
      const leave = () => target.set(0,0);
      const preference = () => { reduce = media.matches; wake(); };
      const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(host);
      const visibility = new IntersectionObserver(([item]) => { visible = item.isIntersecting; if (visible) wake(); else { cancelAnimationFrame(frame); frame = 0; } });
      visibility.observe(host);
      const controls = new MutationObserver(wake); controls.observe(host, { attributes: true, attributeFilter: ['data-paused'] });
      const lost = (event: Event) => { event.preventDefault(); cancelAnimationFrame(frame); frame = 0; visible = false; host.dataset.state = 'fallback'; };
      const restored = () => { visible = true; if (ready === 3) host.dataset.state = 'ready'; wake(); };
      renderer.domElement.addEventListener('webglcontextlost', lost); renderer.domElement.addEventListener('webglcontextrestored', restored);
      host.addEventListener('pointermove', move, { passive: true }); host.addEventListener('pointerleave', leave);
      document.addEventListener('visibilitychange', wake); media.addEventListener('change', preference);
      resize(); wake();
      cleanup = () => {
        disposed = true; cancelAnimationFrame(frame);
        resizeObserver.disconnect(); visibility.disconnect(); controls.disconnect();
        host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave);
        document.removeEventListener('visibilitychange', wake); media.removeEventListener('change', preference);
        renderer.domElement.removeEventListener('webglcontextlost', lost); renderer.domElement.removeEventListener('webglcontextrestored', restored);
        [caseGeometry, screenGeometry, barGeometry].forEach(g => g.dispose());
        [body, bar, ...screenMaterials].forEach(m => m.dispose()); textures.forEach(t => t.dispose());
        renderer.dispose(); renderer.domElement.remove();
      };
    }, { rootMargin: '300px' });
    lazy.observe(host);
    return () => { lazy.disconnect(); cleanup?.(); };
  }, []);
  return <div className="showcase-3d-scene" ref={mount} data-paused={paused} aria-hidden="true" />;
}
