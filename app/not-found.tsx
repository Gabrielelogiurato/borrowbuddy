import Link from 'next/link';

export default function NichtGefunden() {
  return (
    <div style={{ padding: 'var(--rand)' }}>
      <h1>Das gibt es hier nicht</h1>
      <p>
        Vielleicht wurde der Gegenstand entfernt.{' '}
        <Link href="/">Alle Gegenstände ansehen</Link>
      </p>
    </div>
  );
}
