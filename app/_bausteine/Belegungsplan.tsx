import type { Tag } from '../_hilfen/belegung';
import { kurzesDatum, wochentag } from '../_hilfen/datum';
import styles from './Belegungsplan.module.css';

/** Die Beschriftung über dem Plan. Ausgewählte Tage sind hervorgehoben. */
export function Tagesleiste({ tage, bis }: { tage: Tag[]; bis?: string }) {
  return (
    <div className={styles.leiste} aria-hidden="true">
      {tage.map(({ datum }) => (
        <span
          key={datum}
          className={bis && datum <= bis ? styles.gewaehlt : undefined}
        >
          {wochentag(datum)}
          <b>{Number(datum.slice(8))}</b>
        </span>
      ))}
    </div>
  );
}

/** Ein Kästchen pro Tag: grün ist frei, schraffiert ist belegt. */
export function Belegungsplan({ tage }: { tage: Tag[] }) {
  const belegt = tage.filter((tag) => !tag.frei);
  const beschreibung =
    belegt.length === 0
      ? `In den nächsten ${tage.length} Tagen durchgehend frei`
      : `Belegt am ${belegt.map((tag) => kurzesDatum(tag.datum)).join(', ')}`;

  return (
    <div className={styles.plan} role="img" aria-label={beschreibung}>
      {tage.map(({ datum, frei }) => (
        <span key={datum} className={frei ? styles.frei : styles.belegt} />
      ))}
    </div>
  );
}

export function Legende() {
  return (
    <p className={styles.legende}>
      <span className={styles.frei} /> frei
      <span className={styles.belegt} /> belegt
    </p>
  );
}
