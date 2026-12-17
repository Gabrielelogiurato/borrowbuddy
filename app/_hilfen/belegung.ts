import { type Ausleihe, istVerfuegbar } from '../../lib/ausleihe';
import { plusTage } from './datum';

export type Tag = { datum: string; frei: boolean };

/** So viele Tage zeigt der Belegungsplan. */
export const TAGE_IM_PLAN = 14;

/** So weit suchen wir nach dem nächsten freien Tag. */
const SUCHE_BIS = 90;

/**
 * Welche Tage sind frei, welche belegt?
 *
 * Die Regel selbst steht in lib/ausleihe.ts. Hier wird sie nur für jeden
 * Tag einzeln gefragt, damit Plan und Anfrage nie verschiedener Meinung
 * sind.
 */
export function tagesplan(
  gegenstandId: string,
  ab: string,
  ausleihen: readonly Ausleihe[],
  anzahl = TAGE_IM_PLAN,
): Tag[] {
  return Array.from({ length: anzahl }, (_, i) => {
    const datum = plusTage(ab, i);
    return {
      datum,
      frei: istVerfuegbar(gegenstandId, { von: datum, bis: datum }, ausleihen),
    };
  });
}

/** Der erste freie Tag ab einem Datum, oder null, wenn es lange keinen gibt. */
export function naechsterFreierTag(
  gegenstandId: string,
  ab: string,
  ausleihen: readonly Ausleihe[],
): string | null {
  const plan = tagesplan(gegenstandId, ab, ausleihen, SUCHE_BIS);
  return plan.find((tag) => tag.frei)?.datum ?? null;
}
