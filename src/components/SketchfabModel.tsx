'use client';

import { useEffect, useRef, useState } from 'react';

type ViewerAPI = {
  load: (callback?: () => void) => void;
  start: (callback?: () => void) => void;
  stop?: () => void;
  addEventListener: (name: string, callback: () => void) => void;
  setBackground: (options: { color: [number, number, number] }, callback?: () => void) => void;
};

type ViewerClient = {
  init: (uid: string, options: Record<string, unknown> & {
    success: (api: ViewerAPI) => void;
    error: () => void;
  }) => void;
};

declare global {
  interface Window {
    Sketchfab?: new (version: string, iframe: HTMLIFrameElement) => ViewerClient;
  }
}

let viewerScript: Promise<void> | undefined;
let activeInitializations = 0;
const maxConcurrentInitializations = 2;
const viewerQueue: Array<() => void> = [];

function loadViewerAPI() {
  if (window.Sketchfab) return Promise.resolve();
  if (!viewerScript) {
    viewerScript = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Sketchfab viewer API unavailable'));
      document.head.appendChild(script);
    });
  }
  return viewerScript;
}

function enqueueViewer(start: (release: () => void) => void) {
  let cancelled = false;
  let releaseActive: (() => void) | undefined;
  const run = () => {
    if (cancelled) return;
    activeInitializations += 1;
    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      activeInitializations -= 1;
      releaseActive = undefined;
      viewerQueue.shift()?.();
    };
    releaseActive = release;
    start(release);
  };
  if (activeInitializations < maxConcurrentInitializations) run();
  else viewerQueue.push(run);
  return () => {
    cancelled = true;
    const queuedIndex = viewerQueue.indexOf(run);
    if (queuedIndex >= 0) viewerQueue.splice(queuedIndex, 1);
    releaseActive?.();
  };
}

export default function SketchfabModel({ uid, title, autospin, fallbackUrl }: {
  uid: string;
  title: string;
  autospin: number;
  fallbackUrl: string;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [status, setStatus] = useState<'waiting' | 'loading' | 'ready' | 'fallback'>('waiting');
  // On data-saver or reduced-motion, don't pull a heavy 3D viewer (or spin
  // it) until the visitor explicitly asks for it.
  const [manual, setManual] = useState(false);
  const [needsConsent, setNeedsConsent] = useState(false);
  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (saveData || reduceMotion) setNeedsConsent(true);
  }, []);

  useEffect(() => {
    let mounted = true;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let releaseViewer: (() => void) | undefined;
    let cancelQueued: (() => void) | undefined;
    let observer: IntersectionObserver | undefined;
    let playbackObserver: IntersectionObserver | undefined;
    let expired = false;

    const begin = () => {
      if (!mounted || cancelQueued) return;
      setStatus('loading');
      cancelQueued = enqueueViewer((release) => {
        releaseViewer = release;
        timeout = setTimeout(() => {
          if (!mounted) return;
          expired = true;
          setStatus('fallback');
          release();
        }, 22_000);

        loadViewerAPI().then(() => {
          if (!mounted || expired || !iframeRef.current || !window.Sketchfab) return;
          const client = new window.Sketchfab('1.12.1', iframeRef.current);
          client.init(uid, {
            autostart: 0,
            autospin,
            transparent: 0,
            ui_theme: 'dark',
            ui_infos: 0,
            ui_controls: 0,
            ui_hint: 0,
            success(api) {
              api.addEventListener('viewerready', () => {
                if (!mounted || expired) return;
                if (timeout) clearTimeout(timeout);
                setStatus('ready');
                release();
                if (iframeRef.current && 'IntersectionObserver' in window) {
                  playbackObserver = new IntersectionObserver((entries) => {
                    if (entries.some((entry) => entry.isIntersecting)) api.start();
                    else api.stop?.();
                  }, { rootMargin: '120px 0px', threshold: 0.01 });
                  playbackObserver.observe(iframeRef.current);
                }
              });
              api.load(() => {
                if (!mounted || expired) return;
                api.setBackground({ color: [0.20, 0.21, 0.20] }, () => api.start());
              });
            },
            error() {
              if (!mounted) return;
              expired = true;
              if (timeout) clearTimeout(timeout);
              setStatus('fallback');
              release();
            },
          });
        }).catch(() => {
          if (!mounted) return;
          expired = true;
          if (timeout) clearTimeout(timeout);
          setStatus('fallback');
          release();
        });
      });
    };

    if (needsConsent && !manual) return;
    const target = iframeRef.current?.parentElement;
    if (!target || !('IntersectionObserver' in window)) begin();
    else {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer?.disconnect();
          begin();
        }
      }, { rootMargin: '320px 0px', threshold: 0.01 });
      observer.observe(target);
    }

    return () => {
      mounted = false;
      observer?.disconnect();
      playbackObserver?.disconnect();
      if (timeout) clearTimeout(timeout);
      cancelQueued?.();
      releaseViewer?.();
    };
  }, [autospin, uid, needsConsent, manual]);

  const useFallback = status === 'fallback';

  return <>
    <iframe
      ref={iframeRef}
      title={title}
      src={useFallback ? fallbackUrl : undefined}
      loading="lazy"
      allow="autoplay; fullscreen; xr-spatial-tracking"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      className={status === 'ready' || useFallback ? 'sketchfab-frame is-ready' : 'sketchfab-frame'}
    />
    {!useFallback && needsConsent && !manual && (
      <button type="button" className="model-consent" onClick={() => setManual(true)}>
        <span>3D STUDY</span>
        <strong>Load interactive model</strong>
        <small>Saved until you tap — respects data saver &amp; reduced motion</small>
      </button>
    )}
    {!useFallback && !(needsConsent && !manual) && <div className={status === 'ready' ? 'model-loading-screen is-ready' : 'model-loading-screen'} aria-hidden="true">
      <span><i />{status === 'waiting' ? '3D STUDY' : 'PREPARING 3D STUDY'}</span>
    </div>}
  </>;
}
