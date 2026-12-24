import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="not-found">
      <p className="kicker">OFFICIAL_PAM / 404</p>
      <h1>
        Beyond the
        <br />
        <em>interface.</em>
      </h1>
      <p>This page does not exist — but the work does.</p>
      <div className="not-found-actions">
        <Link className="button button-light" href="/en">
          Back home<span>↗</span>
        </Link>
        <Link className="text-link" href="/de">
          Auf Deutsch<span>↓</span>
        </Link>
      </div>
    </main>
  );
}
