'use client';

import { useActionState } from 'react';
import type { Ausleihstatus } from '../../lib/ausleihe';
import { statusAendern, type StatusErgebnis } from './aktionen';
import styles from './StatusAktionen.module.css';

const start: StatusErgebnis = { art: 'offen' };

export function StatusAktionen({
  ausleiheId,
  status,
}: {
  ausleiheId: string;
  status: Ausleihstatus;
}) {
  const [ergebnis, aktion, laeuft] = useActionState(
    statusAendern.bind(null, ausleiheId),
    start,
  );

  return (
    <form action={aktion} className={styles.aktionen}>
      {status === 'angefragt' && (
        <>
          <button
            type="submit"
            name="nach"
            value="bestaetigt"
            disabled={laeuft}
          >
            Bestätigen
          </button>

          <button
            type="submit"
            name="nach"
            value="abgelehnt"
            disabled={laeuft}
          >
            Ablehnen
          </button>
        </>
      )}

      {status === 'bestaetigt' && (
        <button
          type="submit"
          name="nach"
          value="zurueckgegeben"
          disabled={laeuft}
        >
          Zurückgegeben
        </button>
      )}

      {ergebnis.art === 'fehler' && (
        <p role="alert" className={styles.meldung}>
          {ergebnis.meldung}
        </p>
      )}
    </form>
  );
}