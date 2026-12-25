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
  const [stage, setStage] = useState(1);
  const [ready, setReady] = useState(false);
  const [needsConsent, setNeedsConsent] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);
  const [failed, setFailed] = useState(false);

  // Only explicit signals gate the 3D: data saver or reduced motion.
  // Guessed "low power" (core count / deviceMemory) wrongly left normal
  // iPhones on the static poster, so it is gone: the study auto-loads
  // as the section approaches the viewport.
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduceMotion(reduce);
    if (saveData || reduce) setNeedsConsent(true);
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
              fit: 5.4,
              initialRotation: -0.55,
              cameraY: 0.35,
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

  // Scroll scrubs rotation + finish; when the visitor stops scrolling
  // for ~2s (or never scrolls), gentle idle motion takes over: the coupe
  // keeps turning and the finish cycles black -> gold and back, so the
  // section is alive on arrival, not only while scrolling. Reduced
  // motion stays static. Stage state only changes at thresholds.
  useEffect(() => {
    if (!ready) return;
    let raf = 0;
    let last = performance.now();
    let lastScrollAt = 0;
    let idlePhase = 0.25; // start graphite->silver, visible on dark stage
    let idleDirection = 1;
    let inView = false;
    const scrollProgress = () => {
      const section = sectionRef.current;
      if (!section) return 0;
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      return Math.min(1, Math.max(0, -rect.top / travel));
    };
    const apply = (progress: number) => {
      handleRef.current?.setScrollProgress(progress);
      const next = Math.min(4, Math.round(progress * 4));
      setStage((current) => (current === next ? current : next));
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!inView || document.hidden) return;
      if (reduceMotion) {
        apply(scrollProgress());
        return;
      }
      if (now - lastScrollAt > 2000) {
        idlePhase += idleDirection * delta / 16; // full cycle ~32s there and back
        if (idlePhase >= 1) { idlePhase = 1; idleDirection = -1; }
        if (idlePhase <= 0) { idlePhase = 0; idleDirection = 1; }
        apply(idlePhase);
      } else {
        idlePhase = scrollProgress();
        apply(idlePhase);
      }
    };
    const onScroll = () => { lastScrollAt = performance.now(); };
    const observer = new IntersectionObserver(
      (entries) => { inView = entries.some((e) => e.isIntersecting); },
      { rootMargin: '120px 0px', threshold: 0.01 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    raf = requestAnimationFrame(tick);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('touchmove', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('touchmove', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [ready, reduceMotion]);

  const current = STAGES[locale][stage];

  return (
    <section className="cinematic" ref={sectionRef} aria-label={german ? 'Coupé-Studie' : 'Coupe study'}>
      <div className="cinematic-stage">
        <p className="cinematic-head">
          {german
            ? 'Coupé-Studie. Im Code gebaut, kein Modell-Download. Das Finish wechselt von selbst; Scrollen steuert es.'
            : 'Coupe study. Built in code, no model download. The finish cycles on its own; scroll to control it.'}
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
