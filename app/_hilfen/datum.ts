/**
 * Rechnen mit Kalendertagen.
 *
 * Ein Datum ist hier immer ein Text im Format JJJJ-MM-TT, wie in
 * lib/ausleihe.ts. Gerechnet wird in UTC, damit die Umstellung auf die
 * Sommerzeit keinen Tag verschluckt.
 */

const WOCHENTAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

/** Der heutige Tag in der Schweiz, auch wenn der Server anderswo steht. */
export function heute(): string {
  // Das schwedische Format ist genau JJJJ-MM-TT.
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Zurich' }).format(
    new Date(),
  );
}

export function plusTage(datum: string, tage: number): string {
  const d = new Date(`${datum}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + tage);
  return d.toISOString().slice(0, 10);
}

/** Gibt es diesen Tag? Nötig, weil in der Adresszeile alles stehen kann. */
export function istDatum(wert: string | undefined): wert is string {
  if (!wert || !/^\d{4}-\d{2}-\d{2}$/.test(wert)) return false;
  const d = new Date(`${wert}T00:00:00Z`);
  // Aus dem 31. Februar würde sonst stillschweigend der 3. März.
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(wert);
}

export function wochentag(datum: string): string {
  return WOCHENTAGE[new Date(`${datum}T00:00:00Z`).getUTCDay()];
}

/** «Fr 18.12.» */
export function kurzesDatum(datum: string): string {
  const [, monat, tag] = datum.split('-').map(Number);
  return `${wochentag(datum)} ${tag}.${monat}.`;
}

/** «Fr 18.12. bis Mo 21.12.», bei einem einzigen Tag nur «Fr 18.12.» */
export function zeitraumText(von: string, bis: string): string {
  return von === bis
    ? kurzesDatum(von)
    : `${kurzesDatum(von)} bis ${kurzesDatum(bis)}`;
}
