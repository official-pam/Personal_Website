'use client';

// Graceful fallback: a client-side crash (weak phone, in-app browser,
// WebGL failure) must never leave a visitor on a blank/error page.
// Plain, dependency-free, readable without any animation or 3D.
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main
      style={{
        minHeight: '100svh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '48px 8%',
        background: '#0a0a0a',
        color: '#f1f1f1',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <p style={{ fontSize: 12, letterSpacing: '0.14em', color: '#999999', margin: 0 }}>
        OFFICIAL_PAM
      </p>
      <h1 style={{ fontSize: 'clamp(34px,7vw,56px)', lineHeight: 1.05, margin: '18px 0 14px' }}>
        Something failed to load on this device.
      </h1>
      <p style={{ maxWidth: 520, lineHeight: 1.7, color: '#b5b5b5', margin: 0 }}>
        John Pam Emmanuel — final-year Mechatronics Engineering student at FUT Minna,
        ML/AI engineer, PTDF scholar. Try reloading; if it keeps failing, open this
        link in Chrome or Safari instead of an in-app browser.
      </p>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 28 }}>
        <button
          type="button"
          onClick={() => retry()}
          style={{
            minHeight: 48,
            padding: '0 22px',
            border: 0,
            background: '#f1f1f1',
            color: '#0a0a0a',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Reload the page
        </button>
        <a
          href="https://www.linkedin.com/in/emmanueljohn8/"
          style={{
            minHeight: 48,
            padding: '0 22px',
            display: 'inline-flex',
            alignItems: 'center',
            border: '1px solid #3a3a3a',
            color: '#f1f1f1',
            textDecoration: 'none',
          }}
        >
          LinkedIn ↗
        </a>
        <a
          href="https://github.com/official-pam"
          style={{
            minHeight: 48,
            padding: '0 22px',
            display: 'inline-flex',
            alignItems: 'center',
            border: '1px solid #3a3a3a',
            color: '#f1f1f1',
            textDecoration: 'none',
          }}
        >
          GitHub ↗
        </a>
      </div>
    </main>
  );
}
