'use client';

import NativeModel, { type NativeModelSpec } from './NativeModel';

// Five 3D studies built procedurally in code (study-models.ts) from
// Emmanuel's reference images — realistic, marketable product-style
// models that live inside the site: no external viewer, no downloads,
// controls live from first paint. Captions say exactly that; the coupe
// is a clay/wireframe study in the style of his reference, not an
// official manufacturer model, and his reference images themselves are
// not embedded on the site.
type Study = NativeModelSpec & {
  label: string;
  labelDe: string;
  caption: string;
  captionDe: string;
  featured?: boolean;
};

const studies: Study[] = [
  {
    kind: 'drone',
    title: 'Carbon quadcopter drone with gimbal camera, rotating',
    poster: 'drone',
    fit: 4.5,
    initialRotation: 0.9,
    turntable: true,
    cameraY: 1.45,
    order: 0,
    featured: true,
    label: '01 / AERIAL ROBOTICS',
    labelDe: '01 / LUFTROBOTIK',
    caption: 'CARBON QUADCOPTER · 3D STUDY FROM REFERENCE',
    captionDe: 'CARBON-QUADCOPTER · 3D-STUDIE NACH REFERENZ',
  },
  {
    kind: 'coupe',
    title: 'Sports coupe clay and wireframe study, rotating',
    poster: 'coupe',
    fit: 4.6,
    initialRotation: -0.62,
    turntable: true,
    cameraY: 0.95,
    order: 1,
    label: '02 / MOBILITY',
    labelDe: '02 / MOBILITÄT',
    caption: 'SPORTS COUPÉ · CLAY / WIREFRAME STUDY',
    captionDe: 'SPORTCOUPÉ · CLAY-/WIREFRAME-STUDIE',
  },
  {
    kind: 'rover',
    title: 'Wheeled rover robot with orange camera eyes',
    poster: 'rover',
    fit: 4.1,
    initialRotation: 0.5,
    turntable: true,
    cameraY: 0.8,
    order: 2,
    label: '03 / AUTONOMOUS SYSTEMS',
    labelDe: '03 / AUTONOME SYSTEME',
    caption: 'CAMERA-EYE ROVER · 3D STUDY FROM REFERENCE',
    captionDe: 'KAMERAAUGEN-ROVER · 3D-STUDIE NACH REFERENZ',
  },
  {
    kind: 'solar-rover',
    title: 'Solar tracked rover with light bar',
    poster: 'solar',
    fit: 4.4,
    initialRotation: 0.95,
    turntable: true,
    cameraY: 1.25,
    order: 3,
    label: '04 / FIELD ROBOTICS',
    labelDe: '04 / FELDROBOTIK',
    caption: 'SOLAR TRACKED ROVER · 3D STUDY FROM REFERENCE',
    captionDe: 'SOLAR-KETTENROVER · 3D-STUDIE NACH REFERENZ',
  },
  {
    kind: 'tracked-arm',
    title: 'Tracked robot with articulated gripper arm',
    poster: 'arm',
    fit: 4.0,
    initialRotation: 0.55,
    turntable: true,
    cameraY: 0.9,
    order: 4,
    label: '05 / MANIPULATION',
    labelDe: '05 / MANIPULATION',
    caption: 'TRACKED GRIPPER ARM · 3D STUDY FROM REFERENCE',
    captionDe: 'KETTEN-GREIFARM · 3D-STUDIE NACH REFERENZ',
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
          key={study.kind}
          className={
            study.featured
              ? 'motion-study motion-featured'
              : 'motion-study motion-interactive'
          }
        >
          <div className="motion-view">
            <NativeModel spec={study} locale={locale} />
          </div>
          <div className="motion-caption">
            <span>{german ? study.labelDe : study.label}</span>
            <span className="motion-credit">{german ? study.captionDe : study.caption}</span>
          </div>
        </article>
      ))}
    </div>
  );
}
