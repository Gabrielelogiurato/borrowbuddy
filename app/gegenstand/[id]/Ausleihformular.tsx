'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { ausleiheAnfragen, type Ergebnis } from './aktionen';
import styles from './page.module.css';

type Props = {
  gegenstandId: string;
  besitzer: string;
  heute: string;
  von: string;
  bis: string;
};

/**
 * Läuft im Browser, weil die Meldung ohne Neuladen erscheinen soll. Geprüft
 * wird trotzdem auf dem Server, sonst liesse sich die Prüfung umgehen.
 */
export function Ausleihformular(props: Props) {
  const anfang: Ergebnis = { art: 'offen', von: props.von, bis: props.bis };
  const [ergebnis, absenden, laeuft] = useActionState(
    ausleiheAnfragen.bind(null, props.gegenstandId),
    anfang,
  );

  return (
    <form action={absenden} className={styles.formular}>
      <label>
        Von
        <input
          type="date"
          name="von"
          min={props.heute}
          defaultValue={ergebnis.von}
          required
        />
      </label>
      <label>
        Bis
        <input
          type="date"
          name="bis"
          min={props.heute}
          defaultValue={ergebnis.bis}
          required
        />
      </label>
      <button type="submit" disabled={laeuft}>
        {laeuft ? 'Wird gesendet …' : 'Ausleihe anfragen'}
      </button>

      {ergebnis.art === 'fehler' && (
        <p className={styles.fehler} role="alert">
          {ergebnis.meldung}
        </p>
      )}
      {ergebnis.art === 'gesendet' && (
        <p className={styles.erfolg} role="status">
          Anfrage gesendet. {props.besitzer} muss sie noch bestätigen. Den Stand
          siehst du unter <Link href="/ausleihen">Meine Ausleihen</Link>.
        </p>
      )}
      {ergebnis.art === 'offen' && (
        <p>{props.besitzer} muss deine Anfrage danach noch bestätigen.</p>
      )}
    </form>
  );
}
