'use client';

import NativeModel, { type NativeModelSpec } from './NativeModel';

// Native, self-hosted 3D studies — no external viewer, iframe or branding.
// The original Sketchfab models are CC BY and downloadable, but Sketchfab's
// download API requires an account token, so these are equivalent CC0
// models that could be legitimately fetched, optimised (meshopt) and
// self-hosted. Credits below name the actual creators; full source and
// licence records live in public/asset-manifest.json.
type Study = NativeModelSpec & {
  label: string;
  labelDe: string;
  credit: string;
  source: string;
  wide?: boolean;
};

const studies: Study[] = [
  {
    src: '/models/humanoid-robot.glb',
    title: 'Animated humanoid robot',
    poster: 'robot',
    clip: 'Idle',
    fit: 3.1,
    initialRotation: 0.35,
    turntable: true,
    order: 0,
    label: '01 / AUTONOMOUS SYSTEMS',
    labelDe: '01 / AUTONOME SYSTEME',
    credit: 'ROBOT EXPRESSIVE · TOMÁS LAULHÉ (QUATERNIUS) · CC0',
    source: 'https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf/RobotExpressive',
  },
  {
    src: '/models/inspection-drone.glb',
    title: 'Animated inspection drone',
    poster: 'drone',
    clip: 'prop-spin',
    fit: 3.6,
    initialRotation: -0.5,
    float: true,
    turntable: true,
    order: 1,
    label: '02 / AERIAL ROBOTICS',
    labelDe: '02 / LUFTROBOTIK',
    credit: 'HEAVY LIFT QUADCOPTER · 3DASSETS.DEV · CC0',
    source: 'https://3dassets.dev/assets/aircraft-fleet-and-airfield-quadcopter-drone-bf85eb66',
  },
  {
    src: '/models/camera-drone.glb',
    title: 'Camera quadcopter drone',
    poster: 'drone',
    clip: 'rotor-spin',
    fit: 3.4,
    initialRotation: 0.55,
    float: true,
    turntable: true,
    order: 2,
    label: '03 / AERIAL SYSTEMS',
    labelDe: '03 / LUFTSYSTEME',
    credit: 'QUADCOPTER CAMERA · 3DASSETS.DEV · CC0',
    source: 'https://3dassets.dev/assets/robots-and-drones-kit-quadcopter-camera-16e693ab',
  },
  {
    src: '/models/electric-hatchback.glb',
    title: 'Electric hatchback, rotating',
    poster: 'car',
    fit: 4.3,
    initialRotation: -0.65,
    turntable: true,
    order: 3,
    wide: true,
    label: '04 / MOBILITY',
    labelDe: '04 / MOBILITÄT',
    credit: 'ELECTRIC HATCHBACK · 3DASSETS.DEV · CC0',
    source: 'https://3dassets.dev/assets/car-park-and-road-vehicle-fleet-electric-hatchback-748be698',
  },
];

export default function MechanicalStudy({ locale }: { locale: 'en' | 'de' }) {
  const german = locale === 'de';
  return (
    <div
      className="motion-studies"
      aria-label={
        german
          ? 'Interaktive 3D-Studien zu Robotik und Mobilität'
          : 'Interactive 3D studies in robotics and mobility'
      }
    >
      {studies.map((study) => (
        <article
          key={study.src}
          className={study.wide ? 'motion-study motion-car' : 'motion-study motion-interactive'}
        >
          <div className="motion-view">
            <NativeModel spec={study} locale={locale} />
          </div>
          <div className="motion-caption">
            <span>{german ? study.labelDe : study.label}</span>
            <a href={study.source} target="_blank" rel="noreferrer">
              {study.credit} ↗
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}
