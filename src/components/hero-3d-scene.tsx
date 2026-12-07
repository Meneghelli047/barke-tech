'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import {
  ACESFilmicToneMapping, DirectionalLight, EdgesGeometry, ExtrudeGeometry,
  Group, HemisphereLight, LineBasicMaterial, LineSegments, MathUtils, Mesh,
  MeshPhysicalMaterial, Path, PerspectiveCamera, PMREMGenerator, Scene,
  Shape, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

type Point = [number, number];
type SceneProps = { paused: boolean; exploded: boolean; turn: number };

// Separate machined contours follow the studio's existing angular monogram.
const contours: { points: Point[]; hole?: Point[] }[] = [
  { points: [[35,31],[217,207],[35,387],[35,352],[184,207],[59,84],[59,279],[35,305]] },
  { points: [[106,29],[356,29],[452,125],[452,237],[346,342],[208,342],[311,239],[347,201],[347,157],[321,131],[208,131]],
    hole: [[162,53],[345,53],[428,136],[428,226],[335,318],[266,318],[373,211],[373,146],[332,107],[219,107]] },
  { points: [[389,276],[470,355],[470,462],[369,565],[35,565],[35,387],[59,363],[59,532],[357,532],[442,450],[442,367],[367,294]] },
  { points: [[115,354],[139,329],[139,446],[247,338],[280,338],[160,460],[330,460],[365,425],[365,384],[324,343],[348,320],[392,365],[392,437],[342,486],[115,486]] },
  { points: [[115,109],[139,132],[139,235],[314,235],[291,260],[115,260]] },
];

function trace<T extends Path>(path: T, points: Point[]): T {
  points.forEach(([x, y], i) => {
    const px = (x - 252) / 155;
    const py = (297 - y) / 155;
    if (i === 0) path.moveTo(px, py);
    else path.lineTo(px, py);
  });
  path.closePath();
  return path;
}

export function Hero3DScene({ paused, exploded, turn }: SceneProps) {
  const mount = useRef<HTMLDivElement>(null);
  const settings = useRef({ paused, exploded, turn });
  useLayoutEffect(() => { settings.current = { paused, exploded, turn }; }, [paused, exploded, turn]);

  useEffect(() => {
    const host = mount.current;
    const hero = host?.closest<HTMLElement>('.hero');
    if (!host || !hero) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduce = media.matches;
    let renderer: WebGLRenderer;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!context) { host.dataset.state = 'fallback'; return; }
    try {
      renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      host.dataset.state = 'fallback';
      return;
    }
    renderer.setClearColor(0x000000, 0);
    let pixelRatio = Math.min(window.devicePixelRatio, window.innerWidth < 720 ? 1.25 : 1.5);
    renderer.setPixelRatio(pixelRatio);
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    host.appendChild(renderer.domElement);
    const scene = new Scene();
    const camera = new PerspectiveCamera(34, 1, .1, 60);
    camera.position.set(0, 0, 8.6);
    const environment = new RoomEnvironment();
    const generator = new PMREMGenerator(renderer);
    const environmentMap = generator.fromScene(environment, .06);
    scene.environment = environmentMap.texture;
    environment.dispose(); generator.dispose();
    scene.add(new HemisphereLight('#e9f9ff', '#303336', 2));
    const keyLight = new DirectionalLight('#fff1d6', 5);
    keyLight.position.set(-3, 5, 6);
    const rimLight = new DirectionalLight('#7ce4ef', 4);
    rimLight.position.set(5, 1, -2);
    scene.add(keyLight, rimLight);

    const gold = new MeshPhysicalMaterial({ color: '#d5bd87', metalness: .9, roughness: .24, clearcoat: 1, clearcoatRoughness: .18, envMapIntensity: 1.6 });
    const silver = new MeshPhysicalMaterial({ color: '#d3e2e5', metalness: .94, roughness: .2, envMapIntensity: 1.3 });
    const graphite = new MeshPhysicalMaterial({ color: '#28383c', metalness: .82, roughness: .29, envMapIntensity: 1.6 });
    const teal = new MeshPhysicalMaterial({ color: '#7bd4cf', metalness: .7, roughness: .23, emissive: '#195251', emissiveIntensity: .35 });
    const edgeMaterial = new LineBasicMaterial({ color: '#9bc9cc', transparent: true, opacity: .15 });
    const materials = [graphite, silver, teal, silver, gold];
    const assembly = new Group();
    scene.add(assembly);
    const geometries = contours.map(contour => {
      const shape = trace(new Shape(), contour.points);
      if (contour.hole) shape.holes.push(trace(new Path(), contour.hole));
      return new ExtrudeGeometry(shape, { depth: .065, steps: 1, bevelEnabled: true, bevelSegments: 3, bevelSize: .018, bevelThickness: .019, curveSegments: 1 });
    });
    const edgeGeometries = geometries.map(geometry => new EdgesGeometry(geometry, 35));
    const directions = [new Vector3(-.65,.2,0),new Vector3(.32,.7,0),new Vector3(.35,-.55,0),new Vector3(-.3,-.15,0),new Vector3(-.05,.1,0)];
    const parts: { mesh: Mesh; layer: number; part: number }[] = [];
    for (let layer = 0; layer < 5; layer++) {
      geometries.forEach((geometry, part) => {
        const mesh = new Mesh(geometry, [materials[layer], layer === 4 ? silver : graphite]);
        mesh.position.z = (layer - 2) * .11;
        assembly.add(mesh); parts.push({ mesh, layer, part });
      });
    }
    const blueprint = new Group();
    edgeGeometries.forEach(geometry => blueprint.add(new LineSegments(geometry, edgeMaterial)));
    blueprint.position.z = -.52;
    assembly.add(blueprint);
    const target = new Vector2();
    const pointer = new Vector2();
    let scroll = 0, spread = 0, currentTurn = 0, drag = 0;
    let dragStart: number | null = null;
    let visible = true, lost = false, compact = false;
    let frame = 0, time = 0, last = 0, worldWidth = 1, baseScale = 1, lastDraw = 0, slowFrames = 0;
    const resize = () => {
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      compact = window.innerWidth <= 720;
      renderer.setSize(width, height, false);
      camera.aspect = width / height; camera.updateProjectionMatrix();
      worldWidth = 2 * Math.tan(MathUtils.degToRad(17)) * 8.6 * camera.aspect;
      baseScale = compact ? Math.min(1.1, worldWidth / 4.2) : Math.min(1.05, worldWidth * .44 / 3.5);
      assembly.scale.setScalar(baseScale);
      wake();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    const render = (now: number) => {
      frame = 0;
      if (!visible || document.hidden || lost) return;
      if (now - lastDraw < 1000 / (compact ? 24 : 36)) { frame = requestAnimationFrame(render); return; }
      const elapsed = lastDraw ? now - lastDraw : 0;
      lastDraw = now;
      if (elapsed > 65 && elapsed < 250) slowFrames++;
      else slowFrames = Math.max(0, slowFrames - 1);
      if (slowFrames > 24 && pixelRatio > .85) {
        pixelRatio = Math.max(.85, pixelRatio - .25);
        renderer.setPixelRatio(pixelRatio); slowFrames = 0;
      }
      const delta = Math.min((now - (last || now)) / 1000, .05);
      last = now;
      const { paused: stopped, exploded: expanded, turn: rotation } = settings.current;
      const motion = !reduce && !stopped;
      const ease = 1 - Math.exp(-delta * 5);
      const bounds = hero.getBoundingClientRect();
      const progress = MathUtils.clamp(-bounds.top / (bounds.height * .78), 0, 1);
      if (motion) {
        time += delta; scroll = MathUtils.lerp(scroll, progress, ease); pointer.lerp(target, ease);
      }
      const desiredSpread = expanded ? 1 : motion ? MathUtils.smoothstep(scroll, .04, .75) : 0;
      spread = reduce ? desiredSpread : MathUtils.lerp(spread, desiredSpread, ease);
      currentTurn = reduce ? rotation * Math.PI / 2 : MathUtils.lerp(currentTurn, rotation * Math.PI / 2, ease);
      assembly.scale.setScalar(baseScale * (1 - spread * .2));
      assembly.rotation.set(.08 + (motion ? -pointer.y * .16 + Math.sin(time * .4) * .045 : 0), -.38 + currentTurn + drag + (motion ? pointer.x * .3 + scroll * .7 + Math.sin(time * .26) * .1 : 0), -.065 + (motion ? Math.sin(time * .32) * .025 : 0));
      assembly.position.set(compact ? 0 : worldWidth * .245, motion ? Math.sin(time * .65) * .06 : 0, 0);
      parts.forEach(({ mesh, layer, part }) => {
        const offset = directions[part];
        mesh.position.set(offset.x * spread * .5, offset.y * spread * .5, (layer - 2) * (.11 + spread * .29));
        mesh.rotation.z = spread * (part - 2) * .025;
        mesh.rotation.y = spread * (layer - 2) * .04;
      });
      blueprint.scale.setScalar(1 + spread * .13);
      edgeMaterial.opacity = .12 + spread * .16;
      scene.environmentRotation.y = time * .055;
      renderer.render(scene, camera);
      if (host.dataset.state !== 'ready') host.dataset.state = 'ready';
      if (motion || Math.abs(spread - desiredSpread) > .001 || Math.abs(currentTurn - rotation * Math.PI / 2) > .001) frame = requestAnimationFrame(render);
    };
    const wake = () => { if (!frame && visible && !document.hidden && !lost) { last = 0; frame = requestAnimationFrame(render); } };
    const move = (event: PointerEvent) => {
      if (reduce || settings.current.paused || event.pointerType !== 'mouse') return;
      const bounds = hero.getBoundingClientRect();
      target.set(MathUtils.clamp((event.clientX - bounds.left) / bounds.width * 2 - 1, -1, 1), MathUtils.clamp((event.clientY - bounds.top) / bounds.height * 2 - 1, -1, 1));
      if (dragStart !== null) { drag += (event.clientX - dragStart) * .008; dragStart = event.clientX; }
      wake();
    };
    const down = (event: PointerEvent) => {
      if (reduce || settings.current.paused || event.button !== 0 || event.pointerType !== 'mouse') return;
      dragStart = event.clientX; renderer.domElement.setPointerCapture(event.pointerId); host.classList.add('is-dragging');
    };
    const up = () => { dragStart = null; host.classList.remove('is-dragging'); };
    const leave = () => { target.set(0, 0); up(); };
    const preference = () => { reduce = media.matches; target.set(0,0); pointer.set(0,0); wake(); };
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake(); else { cancelAnimationFrame(frame); frame = 0; }
    }, { rootMargin: '80px' });
    visibility.observe(hero);
    // Resume a static frame when a React scene control changes.
    const controls = new MutationObserver(wake);
    controls.observe(host, { attributes: true, attributeFilter: ['data-paused','data-exploded','data-turn'] });
    const contextLost = (event: Event) => { event.preventDefault(); lost = true; cancelAnimationFrame(frame); frame = 0; host.dataset.state = 'fallback'; };
    const contextRestored = () => { lost = false; wake(); };
    renderer.domElement.addEventListener('webglcontextlost', contextLost);
    renderer.domElement.addEventListener('webglcontextrestored', contextRestored);
    renderer.domElement.addEventListener('pointerdown', down);
    renderer.domElement.addEventListener('pointerup', up);
    renderer.domElement.addEventListener('pointercancel', up);
    hero.addEventListener('pointermove', move, { passive: true }); hero.addEventListener('pointerleave', leave);
    window.addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake);
    media.addEventListener('change', preference);
    resize(); wake();
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); visibility.disconnect(); controls.disconnect();
      media.removeEventListener('change', preference);
      hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', wake); document.removeEventListener('visibilitychange', wake);
      renderer.domElement.removeEventListener('webglcontextlost', contextLost); renderer.domElement.removeEventListener('webglcontextrestored', contextRestored);
      renderer.domElement.removeEventListener('pointerdown', down); renderer.domElement.removeEventListener('pointerup', up); renderer.domElement.removeEventListener('pointercancel', up);
      geometries.forEach(g => g.dispose()); edgeGeometries.forEach(g => g.dispose());
      [gold, silver, graphite, teal, edgeMaterial].forEach(m => m.dispose());
      environmentMap.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, []);
  return <div className="hero-3d-scene" ref={mount} data-paused={paused} data-exploded={exploded} data-turn={turn} aria-hidden="true" />;
}
