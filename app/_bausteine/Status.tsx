import type { Ausleihstatus } from '../../lib/ausleihe';
import styles from './Status.module.css';

const TEXT: Record<Ausleihstatus, string> = {
  angefragt: 'Angefragt',
  bestaetigt: 'Bestätigt',
  abgelehnt: 'Abgelehnt',
  zurueckgegeben: 'Zurückgegeben',
};

/** Jeder Status hat Text und eine eigene Füllung, nie nur eine Farbe. */
export function Status({ status }: { status: Ausleihstatus }) {
  return (
    <span className={`${styles.status} ${styles[status]}`}>{TEXT[status]}</span>
  );
}
