import Form from 'next/form';
import Link from 'next/link';
import { connection } from 'next/server';
import { istVerfuegbar, zeitraumGueltig } from '../lib/ausleihe';
import {
  Belegungsplan,
  Legende,
  Tagesleiste,
} from './_bausteine/Belegungsplan';
import { naechsterFreierTag, tagesplan } from './_hilfen/belegung';
import { heute, istDatum, kurzesDatum, zeitraumText } from './_hilfen/datum';
import { filtern } from './_hilfen/suche';
import { ausleihenLaden, gegenstaendeLaden } from './beispieldaten';
import styles from './page.module.css';

/** In der Adresszeile kann ein Wert mehrfach stehen. Dann gilt der erste. */
function einzeln(wert: string | string[] | undefined): string {
  return (Array.isArray(wert) ? wert[0] : wert) ?? '';
}

/** Baut die Adresse einer Seite und lässt leere Angaben weg. */
function adresse(pfad: string, angaben: Record<string, string>): string {
  const gefuellt = Object.entries(angaben).filter(([, wert]) => wert !== '');
  const suche = new URLSearchParams(gefuellt).toString();
  return suche ? `${pfad}?${suche}` : pfad;
}

function belegtText(freiAb: string | null): string {
  return freiAb ? `Belegt, frei ab ${kurzesDatum(freiAb)}` : 'Belegt';
}

export default async function Startseite({ searchParams }: PageProps<'/'>) {
  // Der Plan beginnt heute, also darf nichts auf Vorrat gerendert werden.
  await connection();

  // Suche und Filter stehen in der Adresszeile. So lässt sich ein Ergebnis
  // verschicken, und der Zurück-Knopf funktioniert.
  const angaben = await searchParams;
  const suchtext = einzeln(angaben.suche);
  const kategorie = einzeln(angaben.kategorie);
  const von = einzeln(angaben.von);
  const bis = einzeln(angaben.bis);

  const gegenstaende = await gegenstaendeLaden();
  const ausleihen = await ausleihenLaden();

  const heutigerTag = heute();
  const datenAngegeben = von !== '' || bis !== '';
  const wunsch =
    istDatum(von) &&
    istDatum(bis) &&
    zeitraumGueltig({ von, bis }) &&
    von >= heutigerTag
      ? { von, bis }
      : null;

  const ab = wunsch?.von ?? heutigerTag;
  const kategorien = [...new Set(gegenstaende.map((g) => g.kategorie))];

  const treffer = filtern(gegenstaende, suchtext, kategorie)
    .map((gegenstand) => ({
      ...gegenstand,
      frei: istVerfuegbar(
        gegenstand.id,
        wunsch ?? { von: heutigerTag, bis: heutigerTag },
        ausleihen,
      ),
      freiAb: naechsterFreierTag(gegenstand.id, ab, ausleihen),
      tage: tagesplan(gegenstand.id, ab, ausleihen),
    }))
    // Mit Wunschdatum steht zuoberst, was man wirklich bekommt.
    .sort((a, b) => (wunsch ? Number(b.frei) - Number(a.frei) : 0));

  const anzahlFrei = treffer.filter((t) => t.frei).length;

  return (
    <>
      <section className={styles.suche}>
        <h1>
          Brauchst du es nur kurz? <span>Leih es dir!</span>
        </h1>

        <Form action="/" className={styles.formular}>
          <label className={styles.suchfeld}>
            Was brauchst du?
            <input
              type="search"
              name="suche"
              defaultValue={suchtext}
              placeholder="Zum Beispiel HDMI"
            />
          </label>
          <label>
            Von
            <input
              type="date"
              name="von"
              defaultValue={von}
              min={heutigerTag}
            />
          </label>
          <label>
            Bis
            <input
              type="date"
              name="bis"
              defaultValue={bis}
              min={heutigerTag}
            />
          </label>
          {kategorie && (
            <input type="hidden" name="kategorie" value={kategorie} />
          )}
          <button type="submit">Suchen</button>
        </Form>

        {datenAngegeben && !wunsch && (
          <p className={styles.hinweis} role="alert">
            Gib beide Daten an, ab heute und mit der Rückgabe am Schluss. Bis
            dahin siehst du, was heute frei ist.
          </p>
        )}
      </section>

      <nav className={styles.kategorien} aria-label="Kategorie">
        {['', ...kategorien].map((k) => (
          <Link
            key={k}
            href={adresse('/', { suche: suchtext, von, bis, kategorie: k })}
            aria-current={k === kategorie ? 'true' : undefined}
          >
            {k || 'Alle'}
          </Link>
        ))}
      </nav>

      {treffer.length === 0 ? (
        <section className={styles.leer}>
          <h2>Nichts gefunden</h2>
          <p>
            Versuch es mit einem kürzeren Wort oder{' '}
            <Link href="/">sieh dir alle Gegenstände an</Link>.
          </p>
        </section>
      ) : (
        <section className={styles.ergebnis}>
          <div className={styles.kopfzeile}>
            <div>
              <h2>
                {anzahlFrei} von {treffer.length} frei
              </h2>
              <p>{wunsch ? zeitraumText(wunsch.von, wunsch.bis) : 'Heute'}</p>
            </div>
            <Legende />
            <Tagesleiste tage={treffer[0].tage} bis={wunsch?.bis} />
          </div>

          <ul>
            {treffer.map((t) => (
              <li
                key={t.id}
                className={t.frei ? styles.zeile : styles.vergeben}
              >
                <div>
                  <h3>
                    <Link
                      href={adresse(
                        `/gegenstand/${t.id}`,
                        wunsch && t.frei ? wunsch : {},
                      )}
                    >
                      {t.name}
                    </Link>
                  </h3>
                  <p>{t.beschreibung}</p>
                </div>
                <p className={styles.verfuegbar}>
                  {t.frei
                    ? 'Frei'
                    : t.freiAb !== ab
                      ? belegtText(t.freiAb)
                      : 'Teilweise belegt'}
                </p>
                <Belegungsplan tage={t.tage} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
