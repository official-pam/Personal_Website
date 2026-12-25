'use client';

// Coupe study section (2026-12-25): the procedural coupe on a plain
// stage; scrolling turns it half a rotation and steps the paint finish
// black -> graphite -> silver -> white -> gold. Solid backgrounds,
// no letterbox bars, counters or progress decoration (slop review).
import { useEffect, useRef, useState } from 'react';
import type { NativeModelHandle } from './native-model-renderer';

type Stage = { finish: string; spec: string };

// Copy is limited to what is true of the render: the finish name and the
// material values actually set on the paint (native-model-renderer.ts).
// No slogans, no claims about his other work.
const STAGES: Record<'en' | 'de', Stage[]> = {
  en: [
    { finish: 'Black', spec: 'roughness 0.20 · metalness 0.00 · clearcoat 1.0' },
    { finish: 'Graphite', spec: 'roughness 0.28 · metalness 0.15 · clearcoat 0.8' },
    { finish: 'Silver', spec: 'roughness 0.22 · metalness 0.45 · clearcoat 0.6' },
    { finish: 'White', spec: 'roughness 0.20 · metalness 0.00 · clearcoat 1.0' },
    { finish: 'Gold', spec: 'roughness 0.30 · metalness 0.95 · clearcoat 0.5' },
  ],
  de: [
    { finish: 'Schwarz', spec: 'Rauheit 0,20 · Metallanteil 0,00 · Klarlack 1,0' },
    { finish: 'Graphit', spec: 'Rauheit 0,28 · Metallanteil 0,15 · Klarlack 0,8' },
    { finish: 'Silber', spec: 'Rauheit 0,22 · Metallanteil 0,45 · Klarlack 0,6' },
    { finish: 'Weiß', spec: 'Rauheit 0,20 · Metallanteil 0,00 · Klarlack 1,0' },
    { finish: 'Gold', spec: 'Rauheit 0,30 · Metallanteil 0,95 · Klarlack 0,5' },
  ],
};

export default function CinematicCoupe({ locale }: { locale: 'en' | 'de' }) {
  const german = locale === 'de';
  const sectionRef = useRef<HTMLElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<NativeModelHandle | null>(null);
  const [stage, setStage] = useState(0);
  const [ready, setReady] = useState(false);
  const [needsConsent, setNeedsConsent] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);
  const [failed, setFailed] = useState(false);

  // Data-saver / reduced-motion / low-power: static poster + tap to load,
  // same contract as the 3D studies. Nothing heavy downloads unasked.
  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowPower =
      (navigator.hardwareConcurrency || 8) <= 2 ||
      ((navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8) <= 2;
    if (saveData || reduceMotion || lowPower) setNeedsConsent(true);
  }, []);

  const mayLoad = !needsConsent || consentGiven;

  // Lazy-mount the renderer a screen early; dispose on unmount.
  useEffect(() => {
    if (!mayLoad) return;
    let cancelled = false;
    let observer: IntersectionObserver | undefined;
    const mount = () => {
      if (cancelled || handleRef.current || !hostRef.current) return;
      void import('./native-model-renderer')
        .then((renderer) =>
          renderer.mountNativeModel(
            hostRef.current as HTMLElement,
            {
              kind: 'coupe',
              fit: 4.6,
              initialRotation: -0.55,
              cameraY: 0.55,
              cinematic: true,
            },
            { playing: true, userRotation: 0 },
          ),
        )
        .then((handle) => {
          if (cancelled) {
            handle.dispose();
            return;
          }
          handleRef.current = handle;
          setReady(true);
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    };
    const target = sectionRef.current;
    if (target && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect();
            mount();
          }
        },
        { rootMargin: '900px 0px', threshold: 0.01 },
      );
      observer.observe(target);
    } else {
      mount();
    }
    return () => {
      cancelled = true;
      observer?.disconnect();
      handleRef.current?.dispose();
      handleRef.current = null;
    };
  }, [mayLoad]);

  // Scroll progress through the pinned section drives rotation + finish.
  // Stage state only changes at thresholds; the progress bar is a ref
  // transform, so scrolling never re-renders React per frame.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / travel));
      handleRef.current?.setScrollProgress(progress);
      const next = Math.min(4, Math.floor(progress * 5));
      setStage((current) => (current === next ? current : next));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ready]);

  const current = STAGES[locale][stage];

  return (
    <section className="cinematic" ref={sectionRef} aria-label={german ? 'Coupé-Studie' : 'Coupe study'}>
      <div className="cinematic-stage">
        <p className="cinematic-head">
          {german
            ? 'Coupé-Studie. Im Code gebaut, kein Modell-Download. Scrollen ändert das Finish.'
            : 'Coupe study. Built in code, no model download. Scroll to change the finish.'}
        </p>
        <div className="cinematic-host" ref={hostRef} aria-hidden="true" />
        {!ready && (
          <div className="cinematic-poster" aria-hidden="true">
            <svg viewBox="0 0 320 240" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M34 158c4-24 18-34 48-40l28-30c6-7 16-11 30-11h44c16 0 28 5 40 16l24 22c22 4 36 14 38 34l-2 14H34z" />
              <path d="M118 116l24-27h38v27M188 89l30 27h-30M82 118h204" opacity="0.8" />
              <circle cx="92" cy="162" r="21" />
              <circle cx="92" cy="162" r="8" />
              <circle cx="232" cy="162" r="21" />
              <circle cx="232" cy="162" r="8" />
            </svg>
          </div>
        )}
        {needsConsent && !consentGiven && !failed && (
          <button type="button" className="cinematic-load" onClick={() => setConsentGiven(true)}>
            <strong>{german ? '3D-Studie laden' : 'Load the 3D study'}</strong>
            <small>
              {german
                ? 'Datensparmodus oder reduzierte Bewegung erkannt'
                : 'Data saver or reduced motion detected'}
            </small>
          </button>
        )}
        {failed && (
          <p className="cinematic-failed">
            {german
              ? 'Die 3D-Studie konnte nicht geladen werden. Der Rest der Seite funktioniert normal.'
              : 'The 3D study could not load. The rest of the site works as normal.'}
          </p>
        )}
        <div className="cinematic-caption">
          <p className="cinematic-finish">{current.finish}</p>
          <p className="cinematic-note">{current.spec}</p>
        </div>
      </div>
    </section>
  );
}
