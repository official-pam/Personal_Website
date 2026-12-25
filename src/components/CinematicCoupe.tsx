'use client';

// Cinematic showpiece section (2026-12-25), inspired by the AbujaCar
// concept Emmanuel sent: one hero machine, full-viewport dark stage,
// scroll rotates it and steps the finish black -> graphite -> silver ->
// white. Everything else on the site stays calm; this is the one film
// scene. Monochrome rule holds — no colour stages.
import { useEffect, useRef, useState } from 'react';
import type { NativeModelHandle } from './native-model-renderer';

type Stage = { finish: string; spec: string; note: string };

const STAGES: Record<'en' | 'de', Stage[]> = {
  en: [
    {
      finish: '01 — BLACK',
      spec: 'FINISH 01/04 · CLEARCOAT',
      note: 'The clay study, painted. Built in code from my reference — no model download, geometry and materials only.',
    },
    {
      finish: '02 — GRAPHITE',
      spec: 'FINISH 02/04 · METALLIC',
      note: 'Same discipline as my pipeline robot: sensors in, evidence out. Here the evidence is light moving across a surface.',
    },
    {
      finish: '03 — SILVER',
      spec: 'FINISH 03/04 · POLISHED METAL',
      note: 'Mechatronics is materials plus control. The finish changes because the scroll — the input — is measured and mapped.',
    },
    {
      finish: '04 — WHITE',
      spec: 'FINISH 04/04 · CLEARCOAT',
      note: 'One machine, four states, zero decoration. That is how I build: PipeSpider, the rover, Academic Success.',
    },
  ],
  de: [
    {
      finish: '01 — SCHWARZ',
      spec: 'FINISH 01/04 · KLARLACK',
      note: 'Die Tonstudie, lackiert. Im Code gebaut nach meiner Referenz — kein Modell-Download, nur Geometrie und Materialien.',
    },
    {
      finish: '02 — GRAPHIT',
      spec: 'FINISH 02/04 · METALLIC',
      note: 'Dieselbe Disziplin wie bei meinem Pipeline-Roboter: Sensoren rein, Beweise raus. Hier ist der Beweis Licht auf einer Fläche.',
    },
    {
      finish: '03 — SILBER',
      spec: 'FINISH 03/04 · POLIERTES METALL',
      note: 'Mechatronik ist Material plus Regelung. Das Finish wechselt, weil der Scroll — der Eingang — gemessen und abgebildet wird.',
    },
    {
      finish: '04 — WEISS',
      spec: 'FINISH 04/04 · KLARLACK',
      note: 'Eine Maschine, vier Zustände, null Dekoration. So baue ich: PipeSpider, der Rover, Academic Success.',
    },
  ],
};

export default function CinematicCoupe({ locale }: { locale: 'en' | 'de' }) {
  const german = locale === 'de';
  const sectionRef = useRef<HTMLElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<NativeModelHandle | null>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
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
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
      const next = Math.min(3, Math.floor(progress * 4));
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
    <section className="cinematic" ref={sectionRef} aria-label={german ? 'Kinematische Coupé-Studie' : 'Cinematic coupe study'}>
      <div className="cinematic-stage">
        <div className="cinematic-letterbox cinematic-letterbox-top" aria-hidden="true">
          <span>{german ? 'STUDIE 02 · SPORTCOUPÉ' : 'STUDY 02 · SPORTS COUPE'}</span>
          <span>{current.spec}</span>
        </div>
        <div className="cinematic-host" ref={hostRef} aria-hidden="true" />
        {!ready && (
          <div className="cinematic-poster" aria-hidden="true">
            <svg viewBox="0 0 320 240" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <ellipse cx="160" cy="196" rx="104" ry="16" opacity="0.35" />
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
            <strong>{german ? 'Kinematische Studie laden' : 'Load the cinematic study'}</strong>
            <small>
              {german
                ? 'Wartet auf deine Freigabe — Datensparmodus & reduzierte Bewegung'
                : 'Held until you tap — respects data saver & reduced motion'}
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
        <div className="cinematic-caption" key={stage}>
          <p className="cinematic-finish">{current.finish}</p>
          <p className="cinematic-note">{current.note}</p>
        </div>
        <div className="cinematic-letterbox cinematic-letterbox-bottom" aria-hidden="true">
          <span>{german ? 'SCROLLEN — FINISH WECHSELT' : 'SCROLL — THE FINISH CHANGES'}</span>
          <span className="cinematic-progress"><span ref={progressRef} /></span>
          <span>0{stage + 1} / 04</span>
        </div>
      </div>
    </section>
  );
}
