// Procedural 3D studies, built in code from Emmanuel's five reference
// images. No external models, no downloads: every part is geometry +
// PBR materials generated here, so the studies feel native to the site,
// load instantly with the lazy renderer chunk, and stay truthful —
// captions describe them as studies built from his references.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export type StudyKind = 'drone' | 'coupe' | 'rover' | 'solar-rover' | 'tracked-arm';

export type BuiltStudy = {
  group: THREE.Group;
  /** Pose the model at animation time t (seconds). Called every frame. */
  update: (t: number) => void;
  /** Shared body-paint material (coupe only) for scroll-driven finish changes. */
  paint?: THREE.MeshPhysicalMaterial;
};

/* ---------------- materials & textures ---------------- */

const std = (color: number, roughness = 0.45, metalness = 0.25) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

function canvasTexture(size: number, draw: (c: CanvasRenderingContext2D, s: number) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function carbonTexture() {
  return canvasTexture(128, (ctx, s) => {
    ctx.fillStyle = '#17181a';
    ctx.fillRect(0, 0, s, s);
    const cell = s / 8;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const horizontal = (x + y) % 2 === 0;
        const grad = horizontal
          ? ctx.createLinearGradient(x * cell, y * cell, x * cell, (y + 1) * cell)
          : ctx.createLinearGradient(x * cell, y * cell, (x + 1) * cell, y * cell);
        grad.addColorStop(0, '#101114');
        grad.addColorStop(0.5, '#3a3d42');
        grad.addColorStop(1, '#0c0d0f');
        ctx.fillStyle = grad;
        ctx.fillRect(x * cell + 0.5, y * cell + 0.5, cell - 1, cell - 1);
      }
    }
  });
}

function solarTexture() {
  return canvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#0a1626';
    ctx.fillRect(0, 0, s, s);
    const cols = 6;
    const rows = 4;
    const cw = s / cols;
    const ch = s / rows;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const grad = ctx.createLinearGradient(x * cw, y * ch, (x + 1) * cw, (y + 1) * ch);
        grad.addColorStop(0, '#1d4e86');
        grad.addColorStop(0.55, '#0d2242');
        grad.addColorStop(1, '#2a6db0');
        ctx.fillStyle = grad;
        ctx.fillRect(x * cw + 2, y * ch + 2, cw - 4, ch - 4);
        ctx.strokeStyle = 'rgba(150,200,255,0.5)';
        ctx.lineWidth = 1;
        for (let i = 1; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(x * cw + (cw / 4) * i, y * ch + 3);
          ctx.lineTo(x * cw + (cw / 4) * i, (y + 1) * ch - 3);
          ctx.stroke();
        }
      }
    }
  });
}

function blueprintTexture() {
  return canvasTexture(512, (ctx, s) => {
    ctx.fillStyle = '#101116';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = 'rgba(167,139,250,0.16)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 8; i++) {
      ctx.beginPath(); ctx.moveTo((s / 8) * i, 0); ctx.lineTo((s / 8) * i, s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, (s / 8) * i); ctx.lineTo(s, (s / 8) * i); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(167,139,250,0.4)';
    ctx.strokeRect(s * 0.12, s * 0.12, s * 0.76, s * 0.76);
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.3, 0, Math.PI * 2);
    ctx.stroke();
  });
}

const MAT = {
  carbon: () => {
    const map = carbonTexture();
    map.repeat.set(3, 1);
    return new THREE.MeshStandardMaterial({ map, roughness: 0.42, metalness: 0.55 });
  },
  darkMetal: () => std(0x2b2d30, 0.38, 0.72),
  gunmetal: () => std(0x3d4046, 0.34, 0.78),
  silver: () => std(0xb9bcc2, 0.28, 0.9),
  brushed: () => std(0x8f939c, 0.42, 0.85),
  blackPlastic: () => std(0x141518, 0.55, 0.2),
  rubber: () => std(0x0e0e10, 0.92, 0.0),
  whiteShell: () => std(0xf2f3f5, 0.24, 0.08),
  clay: () => std(0x838385, 0.6, 0.05),
  clayDark: () => std(0x565658, 0.66, 0.05),
  glass: () =>
    new THREE.MeshPhysicalMaterial({
      color: 0x0a0f16, roughness: 0.08, metalness: 0.1,
      clearcoat: 1, clearcoatRoughness: 0.08,
    }),
  lensOrange: () =>
    new THREE.MeshPhysicalMaterial({
      color: 0xd96a00, roughness: 0.12, metalness: 0.1, clearcoat: 1,
      emissive: 0xff7a00, emissiveIntensity: 0.85,
    }),
  glowViolet: () =>
    new THREE.MeshStandardMaterial({
      color: 0x2a1a4d, emissive: 0x9d7bff, emissiveIntensity: 2.6, roughness: 0.4,
    }),
  glowBlue: () =>
    new THREE.MeshStandardMaterial({
      color: 0x06283d, emissive: 0x2fb9ff, emissiveIntensity: 2.2, roughness: 0.4,
    }),
  glowOrange: () =>
    new THREE.MeshStandardMaterial({
      color: 0x3d1c00, emissive: 0xff7a1a, emissiveIntensity: 2.8, roughness: 0.4,
    }),
  lamp: () =>
    new THREE.MeshStandardMaterial({
      color: 0xfff4dd, emissive: 0xffe9bd, emissiveIntensity: 2.4, roughness: 0.3,
    }),
};

/* ---------------- geometry helpers ---------------- */

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function rbox(w: number, h: number, d: number, r: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  return mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, Math.min(w, h, d) / 2.01)), mat, x, y, z);
}

function cyl(rt: number, rb: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 40) {
  return mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
}

function ball(r: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  return mesh(new THREE.SphereGeometry(r, 40, 28), mat, x, y, z);
}

function torus(r: number, tube: number, mat: THREE.Material, x = 0, y = 0, z = 0, arc = Math.PI * 2) {
  return mesh(new THREE.TorusGeometry(r, tube, 18, 64, arc), mat, x, y, z);
}

/** Tube (strut/cable/leg) between two points. */
function strut(a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const m = mesh(new THREE.CylinderGeometry(r, r, len, 20), mat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Extruded side profile (x = length, y = height), centred on z. */
function profile(
  points: Array<[number, number]>,
  depth: number,
  bevel: number,
  mat: THREE.Material,
) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) shape.lineTo(x, y);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(depth - bevel * 2, 0.01),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.9,
    bevelSegments: 4,
    curveSegments: 24,
  });
  geo.translate(0, 0, -depth / 2 + bevel);
  return mesh(geo, mat);
}

/** Smooth profile through points (Catmull-Rom-ish via splineThru). */
function smoothProfile(
  points: Array<[number, number]>,
  depth: number,
  bevel: number,
  mat: THREE.Material,
) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  shape.splineThru(points.slice(1).map(([x, y]) => new THREE.Vector2(x, y)));
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(depth - bevel * 2, 0.01),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.9,
    bevelSegments: 5,
    curveSegments: 36,
  });
  geo.translate(0, 0, -depth / 2 + bevel);
  return mesh(geo, mat);
}

/** Chunky treaded wheel, axis along X. Returns group; spin via rotation.x. */
function treadWheel(radius: number, width: number, hubColor: number) {
  const wheel = new THREE.Group();
  const tyre = cyl(radius, radius, width, MAT.rubber(), 0, 0, 0, 48);
  tyre.rotation.z = Math.PI / 2;
  wheel.add(tyre);
  // sidewall rings
  for (const side of [-1, 1]) {
    const ring = torus(radius * 0.82, radius * 0.09, MAT.rubber(), side * width * 0.46, 0, 0);
    ring.rotation.y = Math.PI / 2;
    wheel.add(ring);
    const hub = cyl(radius * 0.58, radius * 0.58, 0.05, std(hubColor, 0.35, 0.5), side * width * 0.5, 0, 0, 40);
    hub.rotation.z = Math.PI / 2;
    wheel.add(hub);
    const cap = cyl(radius * 0.16, radius * 0.16, 0.09, MAT.darkMetal(), side * width * 0.52, 0, 0, 24);
    cap.rotation.z = Math.PI / 2;
    wheel.add(cap);
  }
  // tread blocks
  const treadGeo = new RoundedBoxGeometry(width * 0.96, radius * 0.16, radius * 0.3, 2, 0.02);
  const count = 26;
  const treads = new THREE.InstancedMesh(treadGeo, MAT.rubber(), count);
  treads.castShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    dummy.position.set(0, Math.cos(a) * radius * 0.99, Math.sin(a) * radius * 0.99);
    dummy.rotation.set(-a, 0, 0);
    dummy.updateMatrix();
    treads.setMatrixAt(i, dummy.matrix);
  }
  wheel.add(treads);
  return wheel;
}

/** Caterpillar track along Z, centred at origin. Pads animate via offset. */
function trackUnit(length: number, height: number, width: number, glow: 'blue' | 'violet') {
  const unit = new THREE.Group();
  const r = height / 2;
  const straight = length / 2 - r;
  const body = rbox(width, height * 0.92, length, r * 0.92, MAT.blackPlastic());
  unit.add(body);
  // tread pads around the rounded-rectangle perimeter (in YZ plane)
  const padGeo = new RoundedBoxGeometry(width * 1.04, 0.07, 0.17, 2, 0.02);
  const count = 44;
  const pads = new THREE.InstancedMesh(padGeo, MAT.rubber(), count);
  pads.castShadow = true;
  unit.add(pads);
  const perimeter = 2 * (2 * straight) + 2 * Math.PI * r;
  const placePads = (offset: number) => {
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      let d = ((i / count) * perimeter + offset) % perimeter;
      if (d < 0) d += perimeter;
      let y = 0;
      let z = 0;
      let angle = 0;
      const topLen = 2 * straight;
      const arcLen = Math.PI * r;
      if (d < topLen) { z = -straight + d; y = r; angle = 0; }
      else if (d < topLen + arcLen) {
        const a = (d - topLen) / r;
        z = straight + Math.sin(a) * r; y = Math.cos(a) * r; angle = -a;
      } else if (d < topLen * 2 + arcLen) {
        z = straight - (d - topLen - arcLen); y = -r; angle = Math.PI;
      } else {
        const a = (d - topLen * 2 - arcLen) / r;
        z = -straight - Math.sin(a) * r; y = -Math.cos(a) * r; angle = Math.PI - a;
      }
      dummy.position.set(0, y, z);
      dummy.rotation.set(angle, 0, 0);
      dummy.updateMatrix();
      pads.setMatrixAt(i, dummy.matrix);
    }
    pads.instanceMatrix.needsUpdate = true;
  };
  placePads(0);
  // road wheels + glow ring on both faces
  const wheels: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    for (const zPos of [-straight, 0, straight]) {
      const w = new THREE.Group();
      const disc = cyl(r * 0.62, r * 0.62, 0.05, MAT.darkMetal(), 0, 0, 0, 36);
      disc.rotation.z = Math.PI / 2;
      w.add(disc);
      for (let s = 0; s < 5; s++) {
        const spoke = rbox(0.04, r * 1.05, 0.07, 0.015, MAT.gunmetal());
        spoke.rotation.x = (s / 5) * Math.PI;
        w.add(spoke);
      }
      w.position.set(side * width * 0.52, 0, zPos);
      unit.add(w);
      wheels.push(w);
    }
    const ring = torus(r * 0.44, 0.022, glow === 'blue' ? MAT.glowBlue() : MAT.glowViolet(),
      side * width * 0.56, 0, straight);
    ring.rotation.y = Math.PI / 2;
    unit.add(ring);
    const ring2 = ring.clone();
    ring2.position.z = -straight;
    unit.add(ring2);
  }
  return { unit, placePads, wheels };
}

function coilSpring(a: THREE.Vector3, b: THREE.Vector3, radius: number, mat: THREE.Material) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const axis = dir.clone().normalize();
  const side = Math.abs(axis.y) < 0.9 ? v3(0, 1, 0) : v3(1, 0, 0);
  const u = new THREE.Vector3().crossVectors(axis, side).normalize();
  const w = new THREE.Vector3().crossVectors(axis, u).normalize();
  const points: THREE.Vector3[] = [];
  const turns = 7;
  for (let i = 0; i <= turns * 16; i++) {
    const t = i / (turns * 16);
    const a2 = t * turns * Math.PI * 2;
    points.push(
      a.clone().addScaledVector(dir, t)
        .addScaledVector(u, Math.cos(a2) * radius)
        .addScaledVector(w, Math.sin(a2) * radius),
    );
  }
  const curve = new THREE.CatmullRomCurve3(points);
  void len;
  return mesh(new THREE.TubeGeometry(curve, 180, 0.022, 8), mat);
}

/* ---------------- 1 · premium carbon quadcopter ---------------- */

function buildDrone(): BuiltStudy {
  const drone = new THREE.Group();
  const carbon = MAT.carbon();
  const dark = MAT.darkMetal();
  const gun = MAT.gunmetal();
  const silver = MAT.silver();

  // central hull, elongated along Z (nose +Z)
  const hull = smoothProfile(
    [[-1.15, -0.1], [-1.2, 0.14], [-0.7, 0.3], [0.35, 0.34], [0.95, 0.22], [1.22, 0.02], [1.05, -0.22], [0.2, -0.3], [-0.8, -0.26]],
    0.78, 0.14, std(0x4b4e55, 0.36, 0.7),
  );
  hull.rotation.y = -Math.PI / 2; // profile nose +X -> world +Z
  drone.add(hull);
  const topShell = rbox(0.62, 0.2, 1.5, 0.09, MAT.brushed(), 0, 0.3, -0.25);
  for (const side of [-1, 1]) {
    const intake = rbox(0.04, 0.22, 0.85, 0.02, carbon, side * 0.4, 0.02, -0.15);
    drone.add(intake);
    const stripe = rbox(0.03, 0.05, 1.5, 0.015, MAT.silver(), side * 0.41, 0.2, 0.05);
    drone.add(stripe);
  }
  drone.add(topShell);
  const battery = rbox(0.66, 0.34, 0.7, 0.08, MAT.blackPlastic(), 0, 0.08, -1.05);
  drone.add(battery);
  // nose sensors + vents
  for (const side of [-1, 1]) {
    const eye = ball(0.09, MAT.glass(), side * 0.22, 0.02, 1.14);
    drone.add(eye);
    for (let i = 0; i < 3; i++) {
      drone.add(rbox(0.02, 0.03, 0.34, 0.01, MAT.blackPlastic(), side * 0.4, 0.12 - i * 0.09, 0.45));
    }
  }
  const topDome = ball(0.5, MAT.brushed(), 0, 0.3, -0.15);
  topDome.scale.set(0.72, 0.42, 2.1);
  drone.add(topDome);
  const fascia = rbox(0.58, 0.3, 0.14, 0.06, dark, 0, 0.02, 1.16);
  fascia.rotation.x = 0.15;
  drone.add(fascia);
  const topButton = cyl(0.11, 0.11, 0.04, silver, 0, 0.5, 0.28, 32);
  drone.add(topButton);
  // antenna, raked back
  drone.add(strut(v3(0.12, 0.36, -0.55), v3(0.3, 1.25, -0.95), 0.018, dark));
  drone.add(ball(0.035, silver, 0.3, 1.25, -0.95));

  // arms, motor pods, ring guards, propellers
  const props: THREE.Group[] = [];
  const podPositions: Array<[number, number]> = [
    [-1.7, 1.05], [1.7, 1.05], [-1.7, -1.05], [1.7, -1.05],
  ];
  podPositions.forEach(([px, pz], index) => {
    const front = pz > 0;
    const root = v3(Math.sign(px) * 0.32, 0.05, Math.sign(pz) * 0.42);
    const pod = v3(px, 0.12, pz);
    const armDir = new THREE.Vector3().subVectors(pod, root);
    const arm = rbox(0.3, 0.11, armDir.length(), 0.05, front ? MAT.brushed() : carbon);
    arm.position.copy(root).addScaledVector(armDir, 0.5);
    arm.lookAt(pod.x, arm.position.y, pod.z);
    drone.add(arm);
    // silver joint disc at arm root
    const joint = cyl(0.21, 0.21, 0.14, silver, root.x, 0.1, root.z, 36);
    drone.add(joint);
    // motor pod
    drone.add(cyl(0.16, 0.19, 0.2, dark, px, 0.16, pz, 32));
    drone.add(cyl(0.09, 0.09, 0.12, silver, px, 0.3, pz, 24));
    // ring guard
    const guard = torus(0.56, 0.032, gun, px, 0.2, pz);
    guard.rotation.x = Math.PI / 2;
    drone.add(guard);
    for (let s = 0; s < 3; s++) {
      const a = (s / 3) * Math.PI * 2 + index;
      drone.add(strut(
        v3(px, 0.14, pz),
        v3(px + Math.cos(a) * 0.56, 0.2, pz + Math.sin(a) * 0.56),
        0.016, gun,
      ));
    }
    // propeller: two tapered blades
    const prop = new THREE.Group();
    prop.position.set(px, 0.34, pz);
    for (const side of [-1, 1]) {
      const blade = ball(0.5, MAT.blackPlastic(), side * 0.27, 0, 0);
      blade.scale.set(1, 0.035, 0.16);
      blade.rotation.y = side * 0.32;
      prop.add(blade);
    }
    prop.add(cyl(0.07, 0.07, 0.07, silver, 0, 0, 0, 20));
    drone.add(prop);
    props.push(prop);
    // status LED under pod
    drone.add(ball(0.035, front ? MAT.glowBlue() : MAT.glowOrange(), px, 0.02, pz));
  });

  // landing legs: raked carbon A-frames
  for (const side of [-1, 1]) {
    drone.add(strut(v3(side * 0.3, -0.18, 0.55), v3(side * 0.72, -1.25, 0.85), 0.045, carbon));
    drone.add(strut(v3(side * 0.3, -0.18, -0.6), v3(side * 0.72, -1.25, -0.9), 0.045, carbon));
    drone.add(strut(v3(side * 0.72, -1.25, 0.85), v3(side * 0.72, -1.25, -0.9), 0.04, carbon));
    drone.add(ball(0.07, dark, side * 0.72, -1.28, 0.85));
    drone.add(ball(0.07, dark, side * 0.72, -1.28, -0.9));
  }

  // underslung gimbal camera
  const gimbal = new THREE.Group();
  gimbal.position.set(0, -0.26, 0.95);
  gimbal.add(cyl(0.16, 0.18, 0.14, gun, 0, 0, 0, 28));
  const gimbalArm = new THREE.Group();
  gimbalArm.position.y = -0.08;
  gimbalArm.add(strut(v3(0, 0, 0), v3(0.24, -0.3, 0), 0.05, gun));
  gimbalArm.add(ball(0.11, silver, 0.24, -0.3, 0));
  const cameraBody = new THREE.Group();
  cameraBody.position.set(0, -0.36, 0.05);
  const camShell = ball(0.24, dark);
  camShell.scale.set(1, 0.92, 1.05);
  cameraBody.add(camShell);
  const lensBarrel = cyl(0.15, 0.17, 0.18, MAT.blackPlastic(), 0, 0, 0.2, 36);
  lensBarrel.rotation.x = Math.PI / 2;
  cameraBody.add(lensBarrel);
  const lens = ball(0.115, MAT.glass(), 0, 0, 0.29);
  lens.scale.z = 0.55;
  cameraBody.add(lens);
  const lensRing = torus(0.15, 0.018, silver, 0, 0, 0.28);
  cameraBody.add(lensRing);
  gimbalArm.add(cameraBody);
  gimbal.add(gimbalArm);
  drone.add(gimbal);

  drone.position.y = 0.35;
  const group = new THREE.Group();
  group.add(drone);
  return {
    group,
    update(t) {
      props.forEach((prop, i) => {
        prop.rotation.y = t * (i % 2 === 0 ? 34 : -34) + i * 1.3;
      });
      gimbal.rotation.y = Math.sin(t * 0.55) * 0.55;
      cameraBody.rotation.x = Math.sin(t * 0.8 + 1) * 0.22 - 0.08;
      drone.rotation.z = Math.sin(t * 0.7) * 0.035;
      drone.rotation.x = Math.sin(t * 0.5 + 2) * 0.03;
      drone.position.y = 0.35 + Math.sin(t * 1.15) * 0.07;
    },
  };
}

/* ---------------- 2 · clay sports coupe with wireframe ---------------- */

function coupeWheel(radius: number, width: number) {
  const wheel = new THREE.Group();
  const tyre = cyl(radius, radius, width, MAT.clayDark(), 0, 0, 0, 48);
  tyre.rotation.x = Math.PI / 2;
  wheel.add(tyre);
  const rim = cyl(radius * 0.66, radius * 0.66, width * 1.04, MAT.clay(), 0, 0, 0, 40);
  rim.rotation.x = Math.PI / 2;
  wheel.add(rim);
  const disc = cyl(radius * 0.42, radius * 0.42, width * 1.08, MAT.clayDark(), 0, 0, 0, 32);
  disc.rotation.x = Math.PI / 2;
  wheel.add(disc);
  for (let i = 0; i < 5; i++) {
    for (const off of [-0.09, 0.09]) {
      const spoke = rbox(radius * 0.14, radius * 1.24, width * 1.12, 0.02, MAT.clayDark());
      spoke.rotation.z = (i / 5) * Math.PI * 2 + off;
      wheel.add(spoke);
    }
  }
  const hub = cyl(radius * 0.15, radius * 0.15, width * 1.16, MAT.clay(), 0, 0, 0, 24);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);
  return wheel;
}

function buildCoupe(): BuiltStudy {
  const car = new THREE.Group();
  const clay = MAT.clay();
  const clayDark = MAT.clayDark();
  // Body paint: one shared physical material so the cinematic section can
  // step the finish black -> graphite -> silver -> white -> gold on scroll.
  // The study card keeps the clay look via the renderer's default stage.
  const paint = new THREE.MeshPhysicalMaterial({
    color: 0x838385, roughness: 0.6, metalness: 0.05,
    clearcoat: 0, clearcoatRoughness: 0.4,
  });

  // lower body: GT-R-like side profile, length along X, nose +X
  const body = smoothProfile(
    [
      [-2.35, 0.32], [-2.42, 0.72], [-2.3, 1.02], [-1.7, 1.12], [-0.6, 1.08],
      [0.55, 1.02], [1.55, 0.94], [2.25, 0.78], [2.45, 0.55], [2.42, 0.3],
      [1.9, 0.2], [-1.9, 0.2],
    ],
    1.72, 0.16, paint,
  );
  car.add(body);
  // cabin / greenhouse
  const cabin = smoothProfile(
    [
      [-1.55, 1.02], [-1.35, 1.38], [-0.75, 1.58], [0.05, 1.62], [0.7, 1.5],
      [1.25, 1.14], [1.35, 1.0], [-1.4, 0.98],
    ],
    1.42, 0.15, std(0x454547, 0.5, 0.1),
  );
  car.add(cabin);
  // roof panel in body clay
  const roof = smoothProfile(
    [[-0.95, 1.56], [-0.4, 1.66], [0.35, 1.64], [0.75, 1.5], [0.6, 1.44], [-0.7, 1.46]],
    1.2, 0.08, paint,
  );
  car.add(roof);
  // fender haunches
  for (const side of [-1, 1]) {
    const rear = ball(0.62, paint, -1.62, 0.72, side * 0.72);
    rear.scale.set(1.25, 0.72, 0.42);
    car.add(rear);
    const front = ball(0.55, paint, 1.62, 0.68, side * 0.72);
    front.scale.set(1.2, 0.68, 0.4);
    car.add(front);
    // side skirt + door crease
    car.add(rbox(2.1, 0.16, 0.08, 0.03, clayDark, -0.05, 0.26, side * 0.88));
    car.add(rbox(1.5, 0.035, 0.03, 0.01, clayDark, -0.1, 0.78, side * 0.9));
    // mirrors
    car.add(strut(v3(0.95, 1.18, side * 0.72), v3(1.0, 1.26, side * 0.98), 0.03, clayDark));
    const mirror = rbox(0.22, 0.13, 0.09, 0.04, paint, 1.02, 1.28, side * 1.02);
    car.add(mirror);
    // headlights / taillights
    const head = ball(0.16, clayDark, 2.34, 0.72, side * 0.55);
    head.scale.set(0.55, 0.62, 1.5);
    car.add(head);
    for (const dy of [0, 0]) void dy;
    for (const dz of [0.34, 0.66]) {
      const tail = cyl(0.11, 0.11, 0.06, clayDark, -2.42, 0.82, side * dz, 28);
      tail.rotation.z = Math.PI / 2;
      car.add(tail);
      const tailRing = torus(0.11, 0.018, clay, -2.46, 0.82, side * dz);
      tailRing.rotation.y = Math.PI / 2;
      car.add(tailRing);
    }
    // exhausts
    for (const dz of [0.42, 0.68]) {
      const pipe = cyl(0.075, 0.085, 0.22, clayDark, -2.48, 0.34, side * dz, 24);
      pipe.rotation.z = Math.PI / 2;
      car.add(pipe);
    }
  }
  // grille, splitter, hood vents, rear diffuser
  car.add(rbox(0.1, 0.34, 1.05, 0.04, clayDark, 2.44, 0.5, 0));
  car.add(rbox(0.34, 0.09, 1.66, 0.03, clayDark, 2.32, 0.18, 0));
  car.add(rbox(0.3, 0.2, 1.5, 0.04, clayDark, -2.36, 0.3, 0));
  for (const side of [-1, 1]) {
    const vent = rbox(0.42, 0.04, 0.2, 0.015, clayDark, 1.35, 1.0, side * 0.42);
    vent.rotation.z = -0.06;
    car.add(vent);
  }
  // rear spoiler
  for (const side of [-1, 1]) {
    const upright = rbox(0.34, 0.3, 0.07, 0.02, paint, -2.18, 1.22, side * 0.62);
    upright.rotation.z = 0.18;
    car.add(upright);
  }
  const wing = rbox(0.52, 0.07, 1.78, 0.03, paint, -2.3, 1.42, 0);
  wing.rotation.z = 0.1;
  car.add(wing);
  for (const side of [-1, 1]) {
    car.add(rbox(0.5, 0.2, 0.04, 0.015, clayDark, -2.3, 1.4, side * 0.9));
  }
  // wheels + arch shadow discs
  const wheelPos: Array<[number, number]> = [[1.62, 0.8], [1.62, -0.8], [-1.62, 0.8], [-1.62, -0.8]];
  for (const [wx, wz] of wheelPos) {
    const arch = cyl(0.52, 0.52, 0.1, std(0x2c2c2e, 0.9, 0), wx, 0.48, wz * 0.94, 40);
    arch.rotation.x = Math.PI / 2;
    car.add(arch);
    const wheel = coupeWheel(0.47, 0.34);
    wheel.position.set(wx, 0.47, wz);
    car.add(wheel);
  }
  // wireframe overlay: contour lines following the body, like the clay render
  const lineMat = new THREE.LineBasicMaterial({ color: 0x262628, transparent: true, opacity: 0.85 });
  const contour = (pts: Array<[number, number, number]>) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => v3(x, y, z)));
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(60));
    car.add(new THREE.Line(geo, lineMat));
  };
  for (const zOff of [-0.9, -0.55, -0.25, 0, 0.25, 0.55, 0.9]) {
    const lift = Math.abs(zOff) * 0.1 - 0.03;
    contour([
      [-2.4, 0.78 - lift, zOff], [-2.0, 1.08 - lift, zOff], [-1.0, 1.12 - lift, zOff],
      [0.2, 1.06 - lift, zOff], [1.4, 0.97 - lift, zOff], [2.2, 0.8 - lift, zOff], [2.46, 0.58, zOff],
    ]);
    contour([
      [-2.42, 0.42, zOff], [-1.2, 0.34, zOff], [0.4, 0.34, zOff], [1.8, 0.36, zOff], [2.44, 0.42, zOff],
    ]);
  }
  for (const zOff of [-0.7, -0.35, 0, 0.35, 0.7]) {
    contour([
      [-1.5, 1.1, zOff], [-1.15, 1.48, zOff], [-0.4, 1.64, zOff], [0.45, 1.58, zOff], [1.15, 1.18, zOff],
    ]);
  }
  // cross-section hoops
  for (const xPos of [-2.1, -1.5, -0.8, 0, 0.8, 1.5, 2.1]) {
    const hoopPts: Array<[number, number, number]> = [];
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI;
      hoopPts.push([xPos, 0.26 + Math.sin(a) * 0.88, Math.cos(a) * 0.93]);
    }
    contour(hoopPts);
  }

  for (const side of [-1, 1]) {
    const zSide = side * 0.905;
    for (const yLine of [0.42, 0.6, 0.78, 0.94]) {
      contour([[-2.32, yLine, zSide], [-1.2, yLine + 0.04, zSide], [0.2, yLine + 0.03, zSide], [1.5, yLine - 0.02, zSide], [2.34, yLine - 0.1, zSide]]);
    }
    for (let xLine = -2.1; xLine <= 2.15; xLine += 0.42) {
      contour([[xLine, 0.3, zSide], [xLine + 0.05, 0.68, zSide], [xLine, 1.04, zSide]]);
    }
    for (const yLine of [1.18, 1.36, 1.5]) {
      contour([[-1.42, yLine - 0.12, side * 0.725], [-0.6, yLine, side * 0.725], [0.4, yLine - 0.02, side * 0.725], [1.18, yLine - 0.28, side * 0.725]]);
    }
    for (let xLine = -1.2; xLine <= 1.05; xLine += 0.45) {
      contour([[xLine, 1.06, side * 0.725], [xLine + 0.08, 1.34, side * 0.725], [xLine + 0.02, 1.58, side * 0.725]]);
    }
  }
  car.position.y = -0.72;
  const group = new THREE.Group();
  group.add(car);
  return { group, update: () => undefined, paint };
}

/* ---------------- 3 · cute wheeled rover ---------------- */

function buildRover(): BuiltStudy {
  const rover = new THREE.Group();
  const white = MAT.whiteShell();
  const black = MAT.blackPlastic();
  const dark = MAT.darkMetal();

  // chassis deck + front assembly (nose +Z)
  rover.add(rbox(1.55, 0.34, 2.0, 0.08, black, 0, 0.05, 0));
  const nose = rbox(1.05, 0.62, 0.5, 0.09, dark, 0, -0.22, 1.05);
  nose.rotation.x = 0.1;
  rover.add(nose);
  rover.add(rbox(0.92, 0.3, 0.12, 0.04, std(0xf28c13, 0.4, 0.2), 0, -0.58, 1.22));
  for (let i = 0; i < 5; i++) {
    rover.add(rbox(0.08, 0.34, 0.03, 0.01, black, -0.32 + i * 0.16, -0.2, 1.32));
  }
  for (const side of [-1, 1]) {
    const lamp = ball(0.085, MAT.lamp(), side * 0.62, 0.12, 1.02);
    rover.add(lamp);
    const lampRing = torus(0.095, 0.02, MAT.silver(), side * 0.62, 0.12, 1.06);
    rover.add(lampRing);
  }
  // torso block with screen, shoulder joints, wiring
  rover.add(rbox(0.78, 0.72, 0.72, 0.1, black, 0, 0.62, -0.1));
  const screen = rbox(0.44, 0.4, 0.04, 0.02, MAT.glass(), 0, 0.66, 0.28);
  rover.add(screen);
  for (const side of [-1, 1]) {
    const shoulder = cyl(0.17, 0.17, 0.34, dark, side * 0.55, 0.72, -0.1, 28);
    shoulder.rotation.z = Math.PI / 2;
    rover.add(shoulder);
    rover.add(ball(0.13, MAT.gunmetal(), side * 0.74, 0.72, -0.1));
    rover.add(strut(v3(side * 0.7, 0.66, -0.1), v3(side * 0.62, 0.18, 0.42), 0.07, black));
    // red/black wiring looms
    const wireCurve = new THREE.CatmullRomCurve3([
      v3(side * 0.3, 0.95, 0.1), v3(side * 0.48, 0.6, 0.3), v3(side * 0.34, 0.28, 0.42),
    ]);
    rover.add(mesh(new THREE.TubeGeometry(wireCurve, 32, 0.022, 8), std(0xb3231b, 0.6, 0.1)));
  }
  // neck + head
  rover.add(cyl(0.2, 0.26, 0.3, dark, 0, 1.12, -0.1, 28));
  const head = new THREE.Group();
  head.position.set(0, 1.78, -0.05);
  const skull = rbox(1.72, 1.08, 1.18, 0.42, white);
  head.add(skull);
  const topPanel = rbox(0.9, 0.1, 0.8, 0.05, dark, 0, 0.52, -0.08);
  head.add(topPanel);
  const face = rbox(1.3, 0.78, 0.22, 0.3, black, -0.08, -0.02, 0.52);
  head.add(face);
  const chin = rbox(0.9, 0.2, 0.3, 0.09, MAT.brushed(), -0.05, -0.5, 0.42);
  head.add(chin);
  // two big orange camera eyes + side lens
  for (const side of [-1, 1]) {
    const socket = cyl(0.27, 0.27, 0.16, black, side * 0.34 - 0.08, 0.02, 0.62, 40);
    socket.rotation.x = Math.PI / 2;
    head.add(socket);
    const eye = ball(0.21, MAT.lensOrange(), side * 0.34 - 0.08, 0.02, 0.68);
    eye.scale.z = 0.62;
    head.add(eye);
    const pupil = ball(0.085, MAT.glass(), side * 0.34 - 0.08, 0.02, 0.8);
    pupil.scale.z = 0.5;
    head.add(pupil);
    head.add(ball(0.035, MAT.lamp(), side * 0.34 - 0.16, 0.12, 0.82));
  }
  const sideSocket = cyl(0.26, 0.26, 0.14, black, 0.84, 0.02, 0.18, 40);
  sideSocket.rotation.z = Math.PI / 2;
  head.add(sideSocket);
  const sideEye = ball(0.2, MAT.lensOrange(), 0.9, 0.02, 0.18);
  sideEye.scale.x = 0.6;
  head.add(sideEye);
  rover.add(head);

  // wheels, suspension arms, coil springs
  const wheels: THREE.Group[] = [];
  const wheelPos: Array<[number, number]> = [
    [-1.28, 0.95], [1.28, 0.95], [-1.28, -0.95], [1.28, -0.95],
  ];
  for (const [wx, wz] of wheelPos) {
    const wheel = treadWheel(0.62, 0.52, 0x2e5f8a);
    wheel.position.set(wx, -0.72, wz);
    rover.add(wheel);
    wheels.push(wheel);
    rover.add(strut(v3(Math.sign(wx) * 0.55, -0.25, wz * 0.72), v3(wx, -0.72, wz), 0.06, dark));
    rover.add(strut(v3(Math.sign(wx) * 0.5, 0.05, wz * 0.45), v3(wx * 0.92, -0.55, wz), 0.045, black));
    rover.add(coilSpring(
      v3(Math.sign(wx) * 0.72, 0.02, wz * 0.82),
      v3(wx * 0.94, -0.62, wz),
      0.09, MAT.gunmetal(),
    ));
  }
  rover.position.y = 0.05;
  const group = new THREE.Group();
  group.add(rover);
  return {
    group,
    update(t) {
      head.rotation.y = Math.sin(t * 0.6) * 0.42;
      head.rotation.z = Math.sin(t * 0.9 + 1) * 0.045;
      head.position.y = 1.78 + Math.sin(t * 1.8) * 0.02;
      wheels.forEach((wheel) => { wheel.rotation.x = t * 1.6; });
      rover.position.y = 0.05 + Math.sin(t * 3.2) * 0.015;
      rover.rotation.z = Math.sin(t * 1.6) * 0.008;
    },
  };
}

/* ---------------- 4 · solar tracked rover ---------------- */

function buildSolarRover(): BuiltStudy {
  const rover = new THREE.Group();
  const white = MAT.whiteShell();
  const black = MAT.blackPlastic();
  const dark = MAT.darkMetal();

  // blueprint floor (stylised, site palette)
  const floorTex = blueprintTexture();
  const floor = mesh(
    new THREE.PlaneGeometry(5.4, 4.2),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85, metalness: 0.05 }),
    0, -1.18, 0,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  rover.add(floor);

  // tracks
  const tracks = [-1, 1].map((side) => {
    const t = trackUnit(3.1, 1.05, 0.78, 'blue');
    t.unit.position.set(side * 1.18, -0.62, 0);
    rover.add(t.unit);
    // top deck plate with glow disc
    rover.add(rbox(0.8, 0.1, 2.2, 0.04, black, side * 1.18, -0.05, 0));
    const disc = cyl(0.2, 0.2, 0.04, MAT.glowBlue(), side * 1.18, 0.02, 0.72, 32);
    rover.add(disc);
    const discRing = torus(0.24, 0.02, MAT.silver(), side * 1.18, 0.03, 0.72);
    discRing.rotation.x = Math.PI / 2;
    rover.add(discRing);
    return t;
  });

  // angular white hull (nose +Z via profile rotation)
  const hull = profile(
    [
      [-1.5, -0.38], [-1.52, 0.22], [-1.15, 0.54], [-0.2, 0.64], [0.8, 0.58],
      [1.38, 0.32], [1.58, -0.02], [1.34, -0.44], [0.2, -0.56], [-1.0, -0.52],
    ],
    1.55, 0.06, white,
  );
  hull.rotation.y = -Math.PI / 2;
  hull.position.y = 0.42;
  rover.add(hull);
  // deck details: panels, vents, sensors
  rover.add(rbox(1.1, 0.12, 1.5, 0.05, MAT.brushed(), 0, 1.02, -0.35));
  for (let i = 0; i < 4; i++) {
    rover.add(rbox(0.7, 0.03, 0.09, 0.01, dark, 0, 1.1, -0.85 + i * 0.22));
  }
  for (const side of [-1, 1]) {
    rover.add(cyl(0.11, 0.13, 0.3, dark, side * 0.52, 1.12, 0.62, 24));
    rover.add(ball(0.09, MAT.glass(), side * 0.52, 1.3, 0.62));
    rover.add(rbox(0.05, 0.22, 0.7, 0.02, dark, side * 0.8, 0.55, -0.4));
  }
  // orange front light bar + lamps
  const lightBarMat = MAT.glowOrange();
  const fascia = rbox(1.34, 0.62, 0.12, 0.05, white, 0, 0.42, 1.5);
  fascia.rotation.x = -0.22;
  rover.add(fascia);
  const lightBar = rbox(1.22, 0.14, 0.1, 0.05, lightBarMat, 0, 0.56, 1.58);
  lightBar.rotation.x = -0.18;
  rover.add(lightBar);
  for (const side of [-1, 1]) {
    rover.add(ball(0.07, MAT.glowOrange(), side * 0.55, 0.18, 1.42));
  }
  const noseBadge = cyl(0.11, 0.11, 0.05, MAT.glowBlue(), 0, 0.3, 1.5, 28);
  noseBadge.rotation.x = Math.PI / 2 - 0.18;
  rover.add(noseBadge);

  // mast + three-panel solar array
  rover.add(cyl(0.34, 0.42, 0.28, dark, 0, 1.18, -0.25, 36));
  const mast = new THREE.Group();
  mast.position.set(0, 1.3, -0.25);
  mast.add(strut(v3(0, 0, 0), v3(0, 0.62, -0.18), 0.09, MAT.gunmetal()));
  mast.add(ball(0.16, MAT.silver(), 0, 0.66, -0.2));
  const array = new THREE.Group();
  array.position.set(0, 0.78, -0.22);
  const solarMat = new THREE.MeshStandardMaterial({
    map: solarTexture(), roughness: 0.22, metalness: 0.55, side: THREE.DoubleSide,
  });
  for (let i = -1; i <= 1; i++) {
    const panel = new THREE.Group();
    panel.position.set(i * 1.06, 0, Math.abs(i) * -0.06);
    panel.rotation.y = i * 0.1;
    panel.add(rbox(1.02, 0.06, 1.55, 0.02, dark));
    const cells = mesh(new THREE.PlaneGeometry(0.96, 1.49), solarMat, 0, 0.035, 0);
    cells.rotation.x = -Math.PI / 2;
    cells.castShadow = false;
    panel.add(cells);
    array.add(panel);
  }
  array.rotation.x = 0.3;
  mast.add(array);
  // antennas + small cameras on the array frame
  mast.add(strut(v3(0.7, 0.72, -0.85), v3(0.78, 1.65, -0.95), 0.014, dark));
  mast.add(strut(v3(-0.85, 0.6, 0.35), v3(-0.92, 1.3, 0.3), 0.014, dark));
  mast.add(ball(0.09, dark, 0.55, 0.86, -0.8));
  mast.add(ball(0.09, dark, -0.55, 0.86, -0.8));
  rover.add(mast);

  const group = new THREE.Group();
  group.add(rover);
  return {
    group,
    update(t) {
      array.rotation.x = 0.3 + Math.sin(t * 0.45) * 0.14;
      mast.rotation.y = Math.sin(t * 0.3) * 0.16;
      tracks.forEach((track) => {
        track.placePads(t * 0.55);
        track.wheels.forEach((w) => { w.rotation.x = t * 1.05; });
      });
      lightBarMat.emissiveIntensity = 2.5 + Math.sin(t * 2.4) * 0.7;
      rover.position.y = Math.sin(t * 2.1) * 0.012;
    },
  };
}

/* ---------------- 5 · tracked robot with articulated arm ---------------- */

function buildTrackedArm(): BuiltStudy {
  const robot = new THREE.Group();
  const shell = std(0xb8babe, 0.32, 0.35);
  const dark = MAT.darkMetal();
  const black = MAT.blackPlastic();
  const violet = MAT.glowViolet();

  const tracks = [-1, 1].map((side) => {
    const t = trackUnit(2.7, 1.35, 0.72, 'violet');
    t.unit.position.set(side * 0.98, -0.85, 0);
    robot.add(t.unit);
    return t;
  });
  // chassis deck between tracks
  robot.add(rbox(1.5, 0.42, 2.0, 0.1, black, 0, -0.32, -0.1));
  for (let i = 0; i < 6; i++) {
    robot.add(rbox(0.9, 0.04, 0.09, 0.015, dark, 0, -0.09, -0.75 + i * 0.18));
  }
  // front lights
  for (const side of [-1, 1]) {
    const lampRing = torus(0.11, 0.028, violet, side * 0.55, -0.72, 1.12);
    robot.add(lampRing);
    robot.add(ball(0.07, MAT.lamp(), side * 0.55, -0.72, 1.14));
  }
  // curved body shell rising to the arm base (profile in YZ via rotation)
  const body = smoothProfile(
    [
      [-1.0, -0.5], [-1.05, 0.25], [-0.72, 0.95], [-0.1, 1.32], [0.55, 1.3],
      [0.85, 0.95], [0.8, 0.2], [0.55, -0.45], [-0.4, -0.58],
    ],
    1.05, 0.16, shell,
  );
  body.rotation.y = -Math.PI / 2;
  body.position.set(0, 0.28, -0.25);
  robot.add(body);
  // side joint discs with violet rings
  for (const side of [-1, 1]) {
    const joint = cyl(0.3, 0.3, 0.14, dark, side * 0.56, 0.62, -0.55, 36);
    joint.rotation.z = Math.PI / 2;
    robot.add(joint);
    const ring = torus(0.24, 0.03, violet, side * 0.64, 0.62, -0.55);
    ring.rotation.y = Math.PI / 2;
    robot.add(ring);
  }

  // articulated arm: shoulder -> upper arm -> elbow -> forearm -> gripper
  const shoulder = new THREE.Group();
  shoulder.position.set(0, 1.62, -0.55);
  const shoulderDisc = cyl(0.26, 0.26, 0.5, dark, 0, 0, 0, 32);
  shoulderDisc.rotation.z = Math.PI / 2;
  shoulder.add(shoulderDisc);
  for (const side of [-1, 1]) {
    const ring = torus(0.19, 0.028, violet, side * 0.27, 0, 0);
    ring.rotation.y = Math.PI / 2;
    shoulder.add(ring);
  }
  const upperArm = new THREE.Group();
  upperArm.rotation.z = 0; // posed in update via rotation.x (reach forward +Z)
  const upperMesh = rbox(0.42, 1.55, 0.5, 0.14, shell, 0, 0.72, 0);
  upperArm.add(upperMesh);
  upperArm.add(rbox(0.46, 0.5, 0.54, 0.1, dark, 0, 0.28, 0));
  const piston = strut(v3(0.28, 0.05, -0.1), v3(0.28, 1.05, -0.22), 0.055, MAT.silver());
  upperArm.add(piston);
  shoulder.add(upperArm);

  const elbow = new THREE.Group();
  elbow.position.set(0, 1.5, 0);
  const elbowDisc = cyl(0.24, 0.24, 0.46, dark, 0, 0, 0, 32);
  elbowDisc.rotation.z = Math.PI / 2;
  elbow.add(elbowDisc);
  for (const side of [-1, 1]) {
    const ring = torus(0.17, 0.026, violet, side * 0.25, 0, 0);
    ring.rotation.y = Math.PI / 2;
    elbow.add(ring);
  }
  const forearm = rbox(0.36, 1.35, 0.42, 0.12, shell, 0, 0.62, 0);
  elbow.add(forearm);
  elbow.add(rbox(0.4, 0.34, 0.46, 0.08, dark, 0, 1.18, 0));
  upperArm.add(elbow);

  const wrist = new THREE.Group();
  wrist.position.set(0, 1.38, 0);
  const wristDisc = cyl(0.2, 0.2, 0.4, dark, 0, 0, 0, 28);
  wristDisc.rotation.z = Math.PI / 2;
  wrist.add(wristDisc);
  const wristRing = torus(0.15, 0.024, violet, 0, 0, 0.22);
  wrist.add(wristRing);
  // gripper: palm + two curved claws
  const palm = rbox(0.52, 0.34, 0.5, 0.09, shell, 0, 0.3, 0);
  wrist.add(palm);
  const claws: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const claw = new THREE.Group();
    claw.position.set(side * 0.24, 0.44, 0);
    const upper = rbox(0.16, 0.62, 0.3, 0.06, shell, side * 0.1, 0.28, 0);
    upper.rotation.z = side * -0.22;
    claw.add(upper);
    const tip = rbox(0.13, 0.55, 0.24, 0.05, dark, side * 0.02, 0.78, 0);
    tip.rotation.z = side * 0.5;
    claw.add(tip);
    const clawRing = torus(0.11, 0.02, violet, side * 0.16, 0.52, 0.16);
    claw.add(clawRing);
    wrist.add(claw);
    claws.push(claw);
  }
  // centre tool spike like the reference
  const spike = cyl(0.02, 0.07, 0.85, MAT.silver(), 0, 0.85, 0, 20);
  wrist.add(spike);
  elbow.add(wrist);
  robot.add(shoulder);
  // cable from body to arm
  const cable = new THREE.CatmullRomCurve3([
    v3(0.4, 0.5, -0.9), v3(0.62, 1.1, -0.95), v3(0.35, 1.7, -0.75), v3(0.22, 2.2, -0.55),
  ]);
  robot.add(mesh(new THREE.TubeGeometry(cable, 48, 0.035, 8), black));

  const group = new THREE.Group();
  group.add(robot);
  return {
    group,
    update(t) {
      // reach forward and sway; gripper opens/closes
      shoulder.rotation.x = 0.52 + Math.sin(t * 0.55) * 0.13;
      shoulder.rotation.y = Math.sin(t * 0.4) * 0.22;
      elbow.rotation.x = -0.95 + Math.sin(t * 0.55 + 0.9) * 0.18;
      wrist.rotation.x = 0.65 + Math.sin(t * 0.7 + 1.6) * 0.2;
      const grip = 0.16 + (Math.sin(t * 1.1) * 0.5 + 0.5) * 0.3;
      claws[0].rotation.z = grip;
      claws[1].rotation.z = -grip;
      violet.emissiveIntensity = 2.4 + Math.sin(t * 2.2) * 0.55;
      tracks.forEach((track) => {
        track.placePads(t * 0.4);
        track.wheels.forEach((w) => { w.rotation.x = t * 0.8; });
      });
    },
  };
}

export function buildStudy(kind: StudyKind): BuiltStudy {
  switch (kind) {
    case 'drone': return buildDrone();
    case 'coupe': return buildCoupe();
    case 'rover': return buildRover();
    case 'solar-rover': return buildSolarRover();
    case 'tracked-arm': return buildTrackedArm();
  }
}
