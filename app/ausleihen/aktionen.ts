'use server';

import { refresh } from 'next/cache';
import { AusleiheFehler } from '../../lib/ausleihe';
import { ausleiheStatusAendern } from '../../lib/daten';

export type StatusErgebnis =
  | { art: 'offen' }
  | { art: 'gespeichert' }
  | { art: 'fehler'; meldung: string };

export async function statusAendern(
  ausleiheId: string,
  _vorher: StatusErgebnis,
  formular: FormData,
): Promise<StatusErgebnis> {
  const nach = formular.get('nach');

  try {
    if (
      nach !== 'bestaetigt' &&
      nach !== 'abgelehnt' &&
      nach !== 'zurueckgegeben'
    ) {
      throw new AusleiheFehler('Ungültiger Status.');
    }

    await ausleiheStatusAendern(ausleiheId, nach);
  } catch (fehler) {
    if (fehler instanceof AusleiheFehler) {
      return {
        art: 'fehler',
        meldung: fehler.message,
      };
    }

    throw fehler;
  }

  refresh();

  return { art: 'gespeichert' };
}