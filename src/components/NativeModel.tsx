'use client';

import { useEffect, useRef, useState } from 'react';
import type { NativeModelHandle } from './native-model-renderer';
import { playTick } from './soft-sound';

export type NativeModelSpec = {
  kind: 'drone' | 'coupe' | 'rover' | 'solar-rover' | 'tracked-arm';
  title: string;
  poster: 'drone' | 'coupe' | 'rover' | 'solar' | 'arm';
  fit: number;
  initialRotation: number;
  turntable?: boolean;
  cameraY?: number;
  /** Position in the preload queue (0 = first). */
  order: number;
  featured?: boolean;
};

// Mounts are serialised through one queue with a small gap: building five
// procedural models + environment maps in the same frame was a main-thread
// spike exactly when the visitor reached the 3D stop. One at a time, well
// before arrival, keeps scrolling stable.
let mountQueue: Promise<unknown> = Promise.resolve();
function enqueueMount<T>(task: () => Promise<T>): Promise<T> {
  const run = mountQueue.then(task, task);
  mountQueue = run.then(
    () => new Promise((resolve) => setTimeout(resolve, 140)),
    () => new Promise((resolve) => setTimeout(resolve, 140)),
  );
  return run;
}

type Status = 'poster' | 'loading' | 'ready' | 'error';

function PosterArt({ kind }: { kind: NativeModelSpec['poster'] }) {
  // Instant, in-site poster: line art in the site palette, rendered with the
  // page so the stop never looks like an empty external embed. The real
  // model crossfades over it once mounted.
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <svg className="model-poster-art" viewBox="0 0 320 240" aria-hidden="true">
      <ellipse cx="160" cy="196" rx="104" ry="16" {...common} opacity="0.35" />
      <ellipse cx="160" cy="196" rx="62" ry="9" {...common} opacity="0.5" />
      {kind === 'rover' && (
        <g {...common}>
          <circle cx="160" cy="52" r="26" />
          <circle cx="150" cy="50" r="3.5" fill="currentColor" stroke="none" />
          <circle cx="170" cy="50" r="3.5" fill="currentColor" stroke="none" />
          <path d="M160 26v-12M148 14h24" />
          <path d="M132 92h56l8 58H124z" />
          <circle cx="160" cy="118" r="11" />
          <path d="M132 98l-34 34M188 98l34 34M140 150l-8 42M180 150l8 42M118 192h26M176 192h26" />
        </g>
      )}
      {kind === 'drone' && (
        <g {...common}>
          <ellipse cx="82" cy="72" rx="44" ry="7" />
          <ellipse cx="238" cy="72" rx="44" ry="7" />
          <ellipse cx="104" cy="150" rx="36" ry="6" opacity="0.65" />
          <ellipse cx="216" cy="150" rx="36" ry="6" opacity="0.65" />
          <path d="M82 72l42 34M238 72l-42 34M104 150l28-24M216 150l-28-24" />
          <rect x="122" y="98" width="76" height="34" rx="15" />
          <circle cx="160" cy="142" r="11" />
          <circle cx="160" cy="142" r="4" fill="currentColor" stroke="none" />
          <path d="M138 132l-8 34M182 132l8 34" />
        </g>
      )}
      {kind === 'coupe' && (
        <g {...common}>
          <path d="M34 158c4-24 18-34 48-40l28-30c6-7 16-11 30-11h44c16 0 28 5 40 16l24 22c22 4 36 14 38 34l-2 14H34z" />
          <path d="M118 116l24-27h38v27M188 89l30 27h-30M82 118h204" opacity="0.8" />
          <circle cx="92" cy="162" r="21" />
          <circle cx="92" cy="162" r="8" />
          <circle cx="232" cy="162" r="21" />
          <circle cx="232" cy="162" r="8" />
          <path d="M40 140h34M252 140h28" />
        </g>
      )}
      {kind === 'solar' && (
        <g {...common}>
          <path d="M70 168h180l-14 26H84z" />
          <ellipse cx="104" cy="194" rx="30" ry="10" />
          <ellipse cx="216" cy="194" rx="30" ry="10" />
          <path d="M160 168V112M104 84h112l-10 28H114zM104 84l10 28M160 84v28M216 84l-10 28" />
          <path d="M96 150h128" opacity="0.7" />
        </g>
      )}
      {kind === 'arm' && (
        <g {...common}>
          <ellipse cx="112" cy="178" rx="52" ry="30" />
          <ellipse cx="216" cy="178" rx="44" ry="26" opacity="0.7" />
          <circle cx="112" cy="178" r="13" />
          <path d="M128 150c-4-34 14-56 44-66l44-26M216 58l26 30M242 88l-18 34M224 122l-30-16" />
          <circle cx="172" cy="84" r="9" />
          <circle cx="216" cy="58" r="8" />
        </g>
      )}
    </svg>
  );
}

export default function NativeModel({ spec, locale }: { spec: NativeModelSpec; locale: 'en' | 'de' }) {
  const german = locale === 'de';
  const viewRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<NativeModelHandle | null>(null);
  const [status, setStatus] = useState<Status>('poster');
  const [playing, setPlaying] = useState(true);
  const [needsConsent, setNeedsConsent] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const playingRef = useRef(true);
  const rotationRef = useRef(0);
  const dragRef = useRef<{ pointerId: number; startX: number; startRotation: number } | null>(null);

  // Data-saver / reduced-motion visitors get the poster and an explicit
  // load button; nothing downloads until they ask. Everyone else preloads
  // on idle, well before the engineering stop scrolls into view.
  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) setAutoRotate(false);
    if (saveData || reduceMotion) {
      setNeedsConsent(true);
      if (reduceMotion) {
        playingRef.current = false;
        setPlaying(false);
      }
    }
  }, []);

  const mayLoad = !needsConsent || consentGiven;

  useEffect(() => {
    if (!mayLoad) return;
    let cancelled = false;
    let idleId: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let observer: IntersectionObserver | undefined;

    const preload = () => {
      void import('./native-model-renderer')
        .then((renderer) => renderer.preloadRenderer())
        .catch(() => undefined);
    };
    // Idle preload, staggered by queue order so the first stop is ready
    // first; the download queue itself serialises the actual fetches.
    const schedule = () => {
      timer = setTimeout(preload, spec.order * 350);
    };
    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(schedule, { timeout: 1400 });
    } else {
      timer = setTimeout(schedule, 1400);
    }

    const mount = () => {
      if (cancelled || handleRef.current) return;
      setStatus('loading');
      void enqueueMount(() =>
        import('./native-model-renderer').then((renderer) =>
          renderer.mountNativeModel(
            canvasHostRef.current as HTMLElement,
            { ...spec, autoRotate },
            { playing: playingRef.current, userRotation: rotationRef.current },
          ),
        ),
      )
        .then((handle) => {
          if (cancelled) {
            handle.dispose();
            return;
          }
          handleRef.current = handle;
          setStatus('ready');
        })
        .catch(() => {
          if (!cancelled) setStatus('error');
        });
    };

    const target = viewRef.current;
    if (target && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect();
            mount();
          }
        },
        // Mount a full screen early: by the time the stop is visible the
        // model is parsed, lit and already moving.
        { rootMargin: '1500px 0px', threshold: 0.01 },
      );
      observer.observe(target);
    } else {
      mount();
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      if (idleId !== undefined && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
      if (timer) clearTimeout(timer);
      handleRef.current?.dispose();
      handleRef.current = null;
    };
    // spec is a stable module-level record; attempt re-runs after an error.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mayLoad, attempt, autoRotate]);

  const togglePlaying = () => {
    playTick();
    if (needsConsent && !consentGiven) {
      // The play button doubles as the explicit load action.
      playingRef.current = true;
      setPlaying(true);
      setConsentGiven(true);
      return;
    }
    const next = !playing;
    playingRef.current = next;
    setPlaying(next);
    handleRef.current?.setPlaying(next);
  };

  const reset = () => {
    playTick();
    rotationRef.current = 0;
    handleRef.current?.reset();
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startRotation: rotationRef.current,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    handleRef.current?.setDragging(true);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    rotationRef.current = drag.startRotation + (event.clientX - drag.startX) * 0.011;
    handleRef.current?.setUserRotation(rotationRef.current);
  };
  const endDrag = () => {
    if (dragRef.current) handleRef.current?.setDragging(false);
    dragRef.current = null;
  };

  const badge =
    status === 'ready'
      ? german
        ? 'LIVE 3D · IM SYSTEM'
        : 'LIVE 3D · NATIVE'
      : status === 'loading'
        ? german
          ? 'MODELL LÄDT'
          : 'LOADING MODEL'
        : needsConsent && !consentGiven
          ? german
            ? '3D-STUDIE · BEREIT'
            : '3D STUDY · READY'
          : german
            ? '3D-STUDIE'
            : '3D STUDY';

  return (
    <div
      className={spec.featured ? 'native-model is-featured' : 'native-model'}
      ref={viewRef}
      role="img"
      aria-label={spec.title}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div className={status === 'ready' ? 'model-poster is-hidden' : 'model-poster'} aria-hidden="true">
        <PosterArt kind={spec.poster} />
      </div>
      <div className="native-model-host" ref={canvasHostRef} aria-hidden="true" />
      {/* Rotary reticle: a dashed orbit ring whose dashes travel around the
          model, with a satellite dot — rotation you can see at a glance. */}
      <svg
        className={playing && autoRotate ? 'orbit-ring is-spinning' : 'orbit-ring'}
        viewBox="0 0 320 240"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <ellipse className="orbit-track" cx="160" cy="152" rx="122" ry="36" vectorEffect="non-scaling-stroke" />
        <ellipse className="orbit-dashes" cx="160" cy="152" rx="122" ry="36" vectorEffect="non-scaling-stroke" />
        <circle className="orbit-satellite" cx="38" cy="152" r="3.4" />
      </svg>
      <span className="motion-state">
        <i /> {badge}
      </span>
      {needsConsent && !consentGiven && (
        <button type="button" className="model-load" onClick={() => setConsentGiven(true)}>
          <strong>{german ? 'Interaktives Modell laden' : 'Load interactive model'}</strong>
          <small>
            {german
              ? 'Wartet auf deine Freigabe — Datensparmodus & reduzierte Bewegung'
              : 'Held until you tap — respects data saver & reduced motion'}
          </small>
        </button>
      )}
      {status === 'error' && (
        <button
          type="button"
          className="model-load"
          onClick={() => {
            setStatus('poster');
            setAttempt((value) => value + 1);
          }}
        >
          <strong>{german ? 'Modell erneut laden' : 'Retry model'}</strong>
          <small>{german ? 'Der Download ist fehlgeschlagen.' : 'The download did not finish.'}</small>
        </button>
      )}
      <span className="model-hint" aria-hidden="true">
        {playing && autoRotate
          ? german
            ? 'ROTATION AKTIV · ZIEHEN ZUM DREHEN'
            : 'AUTO-ROTATING · DRAG TO ROTATE'
          : german
            ? 'ZIEHEN ZUM DREHEN'
            : 'DRAG TO ROTATE'}
      </span>
      <div className="model-controls">
        <button
          type="button"
          className="model-control"
          onClick={togglePlaying}
          aria-pressed={playing}
          aria-label={
            playing
              ? german
                ? 'Animation pausieren'
                : 'Pause animation'
              : german
                ? 'Animation abspielen'
                : 'Play animation'
          }
        >
          <span aria-hidden="true">{playing ? '❚❚' : '▶'}</span>
        </button>
        <button
          type="button"
          className="model-control"
          onClick={reset}
          aria-label={german ? 'Ansicht zurücksetzen' : 'Reset view'}
        >
          <span aria-hidden="true">⟲</span>
        </button>
      </div>
    </div>
  );
}
