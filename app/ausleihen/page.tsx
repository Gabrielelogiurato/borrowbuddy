import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import type { Ausleihe } from '../../lib/ausleihe';
import { Status } from '../_bausteine/Status';
import { zeitraumText } from '../_hilfen/datum';
import { StatusAktionen } from './StatusAktionen';
import {
  ausleihenLaden,
  type Gegenstand,
  gegenstaendeLaden,
  ICH,
  personName,
} from '../../lib/daten';
import styles from './page.module.css';

export const metadata: Metadata = { title: 'Meine Ausleihen' };

type Eintrag = { ausleihe: Ausleihe; gegenstand: Gegenstand };

export default async function MeineAusleihen() {
  // Nicht schon beim Build rendern, sonst blieben die Ausleihen stehen.
  await connection();

  const gegenstaende = await gegenstaendeLaden();
  const ausleihen = await ausleihenLaden();

  const eintraege: Eintrag[] = ausleihen
    .flatMap((ausleihe) => {
      const gegenstand = gegenstaende.find(
        (g) => g.id === ausleihe.gegenstandId,
      );
      return gegenstand ? [{ ausleihe, gegenstand }] : [];
    })
    .sort((a, b) => b.ausleihe.von.localeCompare(a.ausleihe.von));

  const ausgeliehen = eintraege.filter((e) => e.ausleihe.ausleiherId === ICH);
  const verliehen = eintraege.filter((e) => e.gegenstand.besitzerId === ICH);

  return (
    <div className={styles.seite}>
      <h1>Meine Ausleihen</h1>

      <section>
        <h2>Ausgeliehen</h2>
        {ausgeliehen.length === 0 ? (
          <p>
            Du hast noch nichts ausgeliehen.{' '}
            <Link href="/">Gegenstand suchen</Link>
          </p>
        ) : (
          <Liste
            eintraege={ausgeliehen}
            person={(e) => `von ${personName(e.gegenstand.besitzerId)}`}
          />
        )}
      </section>

      <section>
        <h2>Verliehen</h2>
        {verliehen.length === 0 ? (
          <p>Noch niemand hat etwas von dir angefragt.</p>
        ) : (
          <Liste
            eintraege={verliehen}
            person={(e) => `an ${personName(e.ausleihe.ausleiherId)}`}
          />
        )}
      </section>
    </div>
  );
}

function Liste({
  eintraege,
  person,
}: {
  eintraege: Eintrag[];
  person: (eintrag: Eintrag) => string;
}) {
  return (
    <ul>
      {eintraege.map((e) => (
        <li key={e.ausleihe.id} className={styles.zeile}>
          <h3>
            <Link href={`/gegenstand/${e.gegenstand.id}`}>
              {e.gegenstand.name}
            </Link>
          </h3>
          <p>{person(e)}</p>
          <p>{zeitraumText(e.ausleihe.von, e.ausleihe.bis)}</p>
          <Status status={e.ausleihe.status} />
          {e.gegenstand.besitzerId === ICH &&
  (e.ausleihe.status === 'angefragt' ||
    e.ausleihe.status === 'bestaetigt') && (
    <StatusAktionen
      ausleiheId={e.ausleihe.id}
      status={e.ausleihe.status}
    />
  )}
        </li>
      ))}
    </ul>
  );
}
