// Native 3D renderer for the mechanical studies. This module (three.js +
// GLTFLoader + the meshopt decoder) is only ever loaded through a dynamic
// import after first paint, so it never blocks the hero, navigation or the
// buttons. Models are self-hosted GLBs served from /models with immutable
// caching; each one is a few tens to a couple of hundred KB after meshopt
// compression, so the whole set preloads in the background on idle and is
// already in memory when the visitor scrolls to the engineering stop.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export type NativeModelOptions = {
  src: string;
  /** Animation clip to play; falls back to the first clip. */
  clip?: string;
  /** Longest model dimension after normalisation, in scene units. */
  fit: number;
  initialRotation: number;
  /** Gentle hover bob (drones) instead of resting on the ground disc. */
  float?: boolean;
  /** Slow turntable while playing. */
  turntable?: boolean;
};

export type NativeModelHandle = {
  setPlaying: (playing: boolean) => void;
  setUserRotation: (radians: number) => void;
  reset: () => void;
  dispose: () => void;
};

// One shared download per model, however many cards ask for it. Downloads
// run through a single-file queue so preloading never competes with the
// hero image or with itself on a slow connection.
const downloads = new Map<string, Promise<ArrayBuffer>>();
let queue: Promise<unknown> = Promise.resolve();

export function preloadModel(src: string): Promise<ArrayBuffer> {
  let pending = downloads.get(src);
  if (!pending) {
    pending = queue.then(async () => {
      const response = await fetch(src, { cache: 'force-cache' });
      if (!response.ok) throw new Error(`Model failed to load: ${src}`);
      return response.arrayBuffer();
    });
    // A failed download must not poison the queue or the cache: the card
    // offers a retry, which starts a fresh download.
    pending.catch(() => downloads.delete(src));
    queue = pending.catch(() => undefined);
    downloads.set(src, pending);
  }
  return pending;
}

function groundDisc(): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(128, 128, 8, 128, 128, 128);
    gradient.addColorStop(0, 'rgba(167,139,250,0.34)');
    gradient.addColorStop(0.45, 'rgba(124,58,237,0.16)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  const disc = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 4.6),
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
  const buffer = await preloadModel(options.src);
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.parseAsync(buffer.slice(0), '');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.className = 'native-model-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.set(0, 0.55, 7.4);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xf4f1ea, 0x17141f, 1.15));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3.5, 5, 4);
  scene.add(key);
  const violet = new THREE.PointLight(0x7c3aed, 26, 22);
  violet.position.set(-4.5, 2.2, -3);
  scene.add(violet);
  const rim = new THREE.DirectionalLight(0xc4b5fd, 1.1);
  rim.position.set(-3, 3, -4);
  scene.add(rim);

  const turntable = new THREE.Group();
  scene.add(turntable);

  const model = gltf.scene;
  // Nudge every model into the site palette: the robot's orange shell
  // becomes violet, vertex-coloured models get a faint violet-grey grade.
  model.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    for (const material of materials) {
      if (material instanceof THREE.MeshStandardMaterial) {
        if (material.name === 'Main') material.color.set(0x7c5cd6);
        else if (material.vertexColors) material.color.setRGB(0.94, 0.9, 1.04);
        material.envMapIntensity = 0.7;
      }
    }
  });

  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  const centre = bounds.getCenter(new THREE.Vector3());
  const aspect = (container.clientWidth || 1) / (container.clientHeight || 1);
  const fitScale = Math.min(1, Math.max(0.76, aspect / 1.08));
  const scale = (options.fit * fitScale) / Math.max(size.x, size.y, size.z);
  model.scale.setScalar(scale);
  model.position.set(-centre.x * scale, -centre.y * scale, -centre.z * scale);
  const lift = new THREE.Group();
  lift.add(model);
  turntable.add(lift);

  const disc = groundDisc();
  disc.position.y = -(size.y * scale) / 2 - 0.04;
  scene.add(disc);

  const mixer = gltf.animations.length ? new THREE.AnimationMixer(model) : undefined;
  if (mixer) {
    const clip =
      gltf.animations.find((candidate) => candidate.name === options.clip) ?? gltf.animations[0];
    mixer.clipAction(clip).play();
  }

  let playing = state.playing;
  let userRotation = state.userRotation;
  let spin = 0;
  let visible = true;
  let disposed = false;
  let frame = 0;
  let last = performance.now();
  const clockStart = last;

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

  const render = (now: number) => {
    if (disposed) return;
    frame = requestAnimationFrame(render);
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!visible || document.hidden) return;
    if (playing) {
      mixer?.update(delta);
      if (options.turntable) spin += delta * 0.32;
      if (options.float) lift.position.y = Math.sin((now - clockStart) / 900) * 0.09;
    }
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
      mixer?.stopAllAction();
      scene.traverse((node) => {
        if (node instanceof THREE.Mesh) {
          node.geometry.dispose();
          const materials = Array.isArray(node.material) ? node.material : [node.material];
          materials.forEach((material) => material.dispose());
        }
      });
      disc.material instanceof THREE.MeshBasicMaterial && disc.material.map?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
