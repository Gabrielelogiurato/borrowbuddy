import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import {
  Belegungsplan,
  Legende,
  Tagesleiste,
} from '../../_bausteine/Belegungsplan';
import { tagesplan } from '../../_hilfen/belegung';
import { heute, istDatum } from '../../_hilfen/datum';
import {
  ausleihenLaden,
  gegenstandLaden,
  ICH,
  personName,
} from '../../beispieldaten';
import { Ausleihformular } from './Ausleihformular';
import styles from './page.module.css';

type Props = PageProps<'/gegenstand/[id]'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const gegenstand = await gegenstandLaden((await params).id);
  return { title: gegenstand?.name ?? 'Nicht gefunden' };
}

export default async function Detailseite({ params, searchParams }: Props) {
  // Der Plan beginnt heute, also darf nichts auf Vorrat gerendert werden.
  await connection();

  const { id } = await params;
  const { von, bis } = await searchParams;

  const gegenstand = await gegenstandLaden(id);
  if (!gegenstand) notFound();

  const heutigerTag = heute();
  const besitzer = personName(gegenstand.besitzerId);
  const tage = tagesplan(id, heutigerTag, await ausleihenLaden());

  // Kommt man mit einem Wunschdatum aus der Suche, ist es schon eingetragen.
  const vorschlag = (wert: string | string[] | undefined) =>
    typeof wert === 'string' && istDatum(wert) ? wert : '';

  return (
    <article className={styles.seite}>
      <Link href="/">Zurück zur Suche</Link>
      <h1>{gegenstand.name}</h1>

      <section className={styles.angaben}>
        <p className={styles.beschreibung}>{gegenstand.beschreibung}</p>
        <dl>
          <div>
            <dt>Gehört</dt>
            <dd>{besitzer}</dd>
          </div>
          <div>
            <dt>Kategorie</dt>
            <dd>{gegenstand.kategorie}</dd>
          </div>
        </dl>
      </section>

      <section className={styles.ausleihen}>
        <h2>Ausleihen</h2>
        {gegenstand.besitzerId === ICH ? (
          <p>
            Dieser Gegenstand gehört dir. Wer ihn ausleihen möchte, siehst du
            unter <Link href="/ausleihen">Meine Ausleihen</Link>.
          </p>
        ) : (
          <Ausleihformular
            gegenstandId={id}
            besitzer={besitzer}
            heute={heutigerTag}
            von={vorschlag(von)}
            bis={vorschlag(bis)}
          />
        )}
      </section>

      <section className={styles.plan}>
        <div className={styles.plankopf}>
          <h2>Die nächsten {tage.length} Tage</h2>
          <Legende />
        </div>
        <Tagesleiste tage={tage} />
        <Belegungsplan tage={tage} />
      </section>
    </article>
  );
}
