'use server';

import { refresh } from 'next/cache';
import { AusleiheFehler } from '../../../lib/ausleihe';
import { ausleiheAnlegen, ICH } from '../../beispieldaten';

/** Die Daten kommen mit zurück, damit das Formular nach einem Fehler gefüllt bleibt. */
export type Ergebnis = { von: string; bis: string } & (
  { art: 'offen' } | { art: 'gesendet' } | { art: 'fehler'; meldung: string }
);

export async function ausleiheAnfragen(
  gegenstandId: string,
  _vorher: Ergebnis,
  formular: FormData,
): Promise<Ergebnis> {
  const von = String(formular.get('von') ?? '');
  const bis = String(formular.get('bis') ?? '');

  try {
    // Wer ausleiht, bestimmt der Server und nicht das Formular.
    await ausleiheAnlegen({ gegenstandId, ausleiherId: ICH, von, bis });
  } catch (fehler) {
    // Nur die eigenen Fehler haben einen Satz, den ein Mensch versteht.
    // Alles andere ist ein Programmfehler und soll auffallen.
    if (fehler instanceof AusleiheFehler) {
      return { art: 'fehler', meldung: fehler.message, von, bis };
    }
    throw fehler;
  }

  // Lädt die Seite neu, damit der Plan die Anfrage gleich zeigt.
  refresh();
  return { art: 'gesendet', von, bis };
}
