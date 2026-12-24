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
  /** Camera height for this study. */
  cameraY?: number;
};

export type NativeModelHandle = {
  setPlaying: (playing: boolean) => void;
  setUserRotation: (radians: number) => void;
  reset: () => void;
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
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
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
  key.shadow.mapSize.set(1024, 1024);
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

  const turntable = new THREE.Group();
  scene.add(turntable);

  const built = buildStudy(options.kind);
  const model = built.group;
  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  const centre = bounds.getCenter(new THREE.Vector3());
  const aspect = (container.clientWidth || 1) / (container.clientHeight || 1);
  const fitScale = Math.min(1, Math.max(0.72, aspect / 1.05));
  const scale = (options.fit * fitScale) / Math.max(size.x, size.y, size.z);
  model.scale.setScalar(scale);
  model.position.set(-centre.x * scale, -centre.y * scale, -centre.z * scale);
  turntable.add(model);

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

  let playing = state.playing;
  let userRotation = state.userRotation;
  let spin = 0;
  let animTime = 0;
  let visible = true;
  let disposed = false;
  let frame = 0;
  let last = performance.now();

  const resize = () => {
    const width = container.clientWidth || 1;
    const height = container.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  const visibility = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      last = performance.now();
    },
    { threshold: 0.04 },
  );
  visibility.observe(container);

  built.update(0);
  const render = (now: number) => {
    if (disposed) return;
    frame = requestAnimationFrame(render);
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!visible || document.hidden) return;
    if (playing) {
      animTime += delta;
      if (options.turntable) spin += delta * 0.3;
    }
    built.update(animTime);
    turntable.rotation.y = options.initialRotation + spin + userRotation;
    renderer.render(scene, camera);
  };
  frame = requestAnimationFrame(render);

  return {
    setPlaying(next) {
      playing = next;
      last = performance.now();
    },
    setUserRotation(radians) {
      userRotation = radians;
    },
    reset() {
      spin = 0;
      userRotation = 0;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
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
