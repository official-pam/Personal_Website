// Native 3D renderer for the mechanical studies. The models are built
// procedurally in study-models.ts from Emmanuel's reference images — no
// external viewer, no model downloads. This module (three.js + builders)
// is only loaded through a dynamic import after first paint, so it never
// blocks the hero, navigation or the buttons; the chunk is preloaded on
// idle and each canvas mounts a screen early, so the study is already
// moving when the visitor scrolls to it.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildStudy, type StudyKind } from './study-models';

export type NativeModelOptions = {
  kind: StudyKind;
  /** Longest model dimension after normalisation, in scene units. */
  fit: number;
  initialRotation: number;
  /** Slow turntable while playing. */
  turntable?: boolean;
  /** Auto-rotation allowed (false under prefers-reduced-motion). */
  autoRotate?: boolean;
  /** Camera height for this study. */
  cameraY?: number;
  /** Cinematic stage: scroll drives rotation + paint finish, no turntable. */
  cinematic?: boolean;
};

export type NativeModelHandle = {
  setPlaying: (playing: boolean) => void;
  setUserRotation: (radians: number) => void;
  /** While dragging, auto-rotation pauses; it resumes after a short idle. */
  setDragging: (dragging: boolean) => void;
  reset: () => void;
  /** Cinematic scroll progress 0..1 (rotation + paint stage). */
  setScrollProgress: (progress: number) => void;
  dispose: () => void;
};

/** Warm the lazy chunk on idle so mounting is instant later. */
export function preloadRenderer(): Promise<unknown> {
  return import('./study-models');
}

function groundGlow(): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(128, 128, 8, 128, 128, 128);
    gradient.addColorStop(0, 'rgba(167,139,250,0.30)');
    gradient.addColorStop(0.45, 'rgba(124,58,237,0.13)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  const disc = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 5.2),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
  );
  disc.rotation.x = -Math.PI / 2;
  return disc;
}

export async function mountNativeModel(
  container: HTMLElement,
  options: NativeModelOptions,
  state: { playing: boolean; userRotation: number },
): Promise<NativeModelHandle> {
  const renderer = new THREE.WebGLRenderer({
    antialias: true, alpha: true, powerPreference: 'low-power',
  });
  // Adaptive resolution: phones start lower (the five canvases share one
  // GPU) and step down further if frames run long, instead of janking.
  const smallScreen = window.matchMedia('(max-width: 700px)').matches;
  let pixelRatio = Math.min(window.devicePixelRatio || 1, smallScreen ? 1.4 : 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'native-model-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  // Studio environment reflections are what make PBR paint, carbon and
  // glass read as premium product visualisation instead of flat shapes.
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.set(0, options.cameraY ?? 0.85, 7.9);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xf4f1ea, 0x17141f, 0.75));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(3.5, 5.5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(smallScreen ? 512 : 1024, smallScreen ? 512 : 1024);
  key.shadow.camera.left = -3.4;
  key.shadow.camera.right = 3.4;
  key.shadow.camera.top = 3.4;
  key.shadow.camera.bottom = -3.4;
  key.shadow.radius = 6;
  key.shadow.bias = -0.0004;
  scene.add(key);
  const violet = new THREE.PointLight(0x7c3aed, 22, 24);
  violet.position.set(-4.5, 2.2, -3);
  scene.add(violet);
  const rim = new THREE.DirectionalLight(0xc4b5fd, 1.25);
  rim.position.set(-3, 3, -4.5);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5);
  fill.position.set(-4, 1.2, 4.5);
  scene.add(fill);
  const hemi = scene.children.find(
    (child): child is THREE.HemisphereLight => child instanceof THREE.HemisphereLight,
  );
  // Card scenes follow the site theme: brighter studio, softer shadow and
  // a paler ground glow in light mode so models sit naturally on white.
  const applyTheme = () => {
    const light = document.documentElement.dataset.theme === 'light';
    renderer.toneMappingExposure = options.cinematic ? (light ? 1.1 : 1.22) : light ? 1.02 : 1.08;
    scene.environmentIntensity = light ? 0.8 : 0.55;
    if (hemi) hemi.intensity = light ? 1.05 : 0.75;
    key.intensity = options.cinematic ? (light ? 2.8 : 3.6) : light ? 2.2 : 2.6;
    violet.intensity = light ? 10 : 22;
    rim.intensity = light ? 0.8 : 1.25;
  };
  applyTheme();
  const onTheme = () => applyTheme();
  window.addEventListener('pam-theme', onTheme);

  // Finish stages for the cinematic coupe: colour, roughness, metalness,
  // clearcoat. Black -> graphite -> silver -> white -> gold, lerped.
  // The first four are dielectric clearcoat paint: metalness stays at or
  // near zero except silver flake. Gold is the exception: a metallic
  // finish, so metalness is near 1 and the base colour carries the tint,
  // with roughness kept at 0.30 so it reads as paint, not a mirror.
  // These numbers are quoted in the section caption.
  const FINISHES = [
    { color: new THREE.Color(0x232323), roughness: 0.2, metalness: 0, clearcoat: 1 },
    { color: new THREE.Color(0x3d3d3d), roughness: 0.28, metalness: 0.15, clearcoat: 0.8 },
    { color: new THREE.Color(0xb8b8b8), roughness: 0.22, metalness: 0.45, clearcoat: 0.6 },
    { color: new THREE.Color(0xf4f4f4), roughness: 0.2, metalness: 0, clearcoat: 1 },
    { color: new THREE.Color(0xc9a227), roughness: 0.3, metalness: 0.95, clearcoat: 0.5 },
  ];
  let scrollProgress = 0;
  let scrollTarget = 0;
  const turntable = new THREE.Group();
  scene.add(turntable);

  const built = buildStudy(options.kind);
  const model = built.group;
  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  const centre = bounds.getCenter(new THREE.Vector3());
  const scale = options.fit / Math.max(size.x, size.y, size.z);
  model.scale.setScalar(scale);
  model.position.set(-centre.x * scale, -centre.y * scale, -centre.z * scale);
  turntable.add(model);
  // Clip-proof framing: the camera sits far enough back for the model's
  // full rotation sweep (horizontal diagonal + height) at any card aspect,
  // so nothing is ever cropped by the card edge mid-turn or mid-scroll.
  const sweepRadius = 0.5 * Math.hypot(size.x, size.z) * scale;
  const halfHeight = (size.y * scale) / 2;
  const frameCamera = (aspect: number) => {
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // Cinematic stage: fill the frame (slight crop of the sweep is fine,
    // the car is the subject); cards keep clip-proof margins.
    const margin = options.cinematic ? 0.94 : 1.1;
    const forHeight = (halfHeight * (options.cinematic ? 1.02 : 1.14)) / tanHalfFov;
    const forWidth = (sweepRadius * margin) / (tanHalfFov * Math.max(aspect, 0.4));
    camera.position.z = Math.max(forHeight, forWidth) + sweepRadius * (options.cinematic ? 0.3 : 0.55);
    camera.position.y = options.cameraY ?? 0.85;
    camera.lookAt(0, 0, 0);
  };

  const groundY = -(size.y * scale) / 2 - 0.03;
  const shadowCatcher = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 9),
    new THREE.ShadowMaterial({ opacity: 0.42 }),
  );
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = groundY;
  shadowCatcher.receiveShadow = true;
  scene.add(shadowCatcher);
  const disc = groundGlow();
  disc.position.y = groundY - 0.01;
  scene.add(disc);
  const applyGroundTheme = () => {
    const light = document.documentElement.dataset.theme === 'light';
    (shadowCatcher.material as THREE.ShadowMaterial).opacity = light ? 0.22 : 0.42;
    (disc.material as THREE.MeshBasicMaterial).opacity = light ? 0.55 : 1;
  };
  applyGroundTheme();
  const onThemeGround = () => applyGroundTheme();
  window.addEventListener('pam-theme', onThemeGround);

  let playing = state.playing;
  let userRotation = state.userRotation;
  let spin = 0;
  let spinSpeed = 0;
  let dragging = false;
  let resumeAt = 0;
  let animTime = 0;
  let visible = false;
  let disposed = false;
  let frame = 0;
  let last = performance.now();
  let frameTimeTotal = 0;
  let frameCount = 0;

  let lastWidth = 0;
  let lastHeight = 0;
  const resize = () => {
    const width = container.clientWidth || 1;
    const height = container.clientHeight || 1;
    // Ignore sub-pixel / toolbar wobble: the card aspect is fixed in CSS,
    // so a resize during scroll should never rebuild the drawing buffer.
    if (Math.abs(width - lastWidth) < 2 && Math.abs(height - lastHeight) < 2) return;
    lastWidth = width;
    lastHeight = height;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    frameCamera(camera.aspect);
  };
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  const render = (now: number) => {
    if (disposed) return;
    frame = requestAnimationFrame(render);
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (document.hidden) return;
    // Adaptive resolution step-down under sustained load.
    frameTimeTotal += delta;
    frameCount += 1;
    if (frameCount >= 90) {
      const average = frameTimeTotal / frameCount;
      frameTimeTotal = 0;
      frameCount = 0;
      if (average > 0.026 && pixelRatio > 1) {
        pixelRatio = Math.max(1, pixelRatio - 0.25);
        renderer.setPixelRatio(pixelRatio);
        lastWidth = 0;
        resize();
      }
    }
    if (playing) {
      animTime += delta;
      // Unmistakable rotary motion: ~0.55 rad/s turntable, easing in,
      // pausing while the visitor drags and resuming after a short idle.
      const targetSpeed =
        options.turntable && options.autoRotate !== false && !dragging && now >= resumeAt
          ? 0.55
          : 0;
      spinSpeed += (targetSpeed - spinSpeed) * Math.min(1, delta * 2.4);
      spin += delta * spinSpeed;
    } else {
      spinSpeed = 0;
    }
    built.update(animTime);
    if (options.cinematic) {
      // Damped follow; half a rotation across the section (front
      // three-quarter to rear three-quarter). No bobbing, no light
      // sweep: the finish change is the only event.
      scrollProgress += (scrollTarget - scrollProgress) * Math.min(1, delta * 5);
      const p = scrollProgress;
      turntable.rotation.y = options.initialRotation + p * Math.PI;
      if (built.paint) {
        const scaled = Math.min(0.999, Math.max(0, p)) * (FINISHES.length - 1);
        const i = Math.floor(scaled);
        const f = scaled - i;
        const eased = f * f * (3 - 2 * f);
        const a = FINISHES[i];
        const b = FINISHES[Math.min(i + 1, FINISHES.length - 1)];
        built.paint.color.copy(a.color).lerp(b.color, eased);
        built.paint.roughness = a.roughness + (b.roughness - a.roughness) * eased;
        built.paint.metalness = a.metalness + (b.metalness - a.metalness) * eased;
        built.paint.clearcoat = a.clearcoat + (b.clearcoat - a.clearcoat) * eased;
      }
    } else {
      turntable.rotation.y = options.initialRotation + spin + userRotation;
    }
    renderer.render(scene, camera);
  };
  const startLoop = () => {
    if (disposed || frame) return;
    last = performance.now();
    frame = requestAnimationFrame(render);
  };
  const stopLoop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  // Render only while near the viewport (200px early so it is already
  // moving on arrival); off-screen canvases cost nothing at all.
  const visibility = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) startLoop();
      else stopLoop();
    },
    { rootMargin: '200px 0px', threshold: 0 },
  );
  visibility.observe(container);
  const onVisibilityChange = () => {
    if (document.hidden) stopLoop();
    else if (visible) startLoop();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  built.update(0);
  renderer.render(scene, camera);

  return {
    setPlaying(next) {
      playing = next;
      last = performance.now();
    },
    setUserRotation(radians) {
      userRotation = radians;
    },
    setDragging(next) {
      dragging = next;
      if (!next) resumeAt = performance.now() + 2600;
    },
    reset() {
      spin = 0;
      userRotation = 0;
    },
    setScrollProgress(progress) {
      scrollTarget = Math.min(1, Math.max(0, progress));
      if (!frame && visible) startLoop();
    },
    dispose() {
      disposed = true;
      stopLoop();
      resizeObserver.disconnect();
      visibility.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pam-theme', onTheme);
      window.removeEventListener('pam-theme', onThemeGround);
      scene.traverse((node) => {
        if (node instanceof THREE.Mesh) {
          node.geometry.dispose();
          const materials = Array.isArray(node.material) ? node.material : [node.material];
          materials.forEach((material) => {
            const std = material as THREE.MeshStandardMaterial;
            std.map?.dispose();
            material.dispose();
          });
        }
      });
      disc.material instanceof THREE.MeshBasicMaterial && disc.material.map?.dispose();
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
