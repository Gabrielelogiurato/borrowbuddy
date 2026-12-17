/**
 * Fachlogik für Ausleihen.
 *
 * Bewusst ohne Datenbankzugriff: reine Funktionen, die sich ohne Internet
 * und ohne laufende Datenbank testen lassen. Die Datenbank ruft diese
 * Funktionen auf, nicht umgekehrt.
 */

export type Ausleihstatus =
  | 'angefragt'
  | 'bestaetigt'
  | 'abgelehnt'
  | 'zurueckgegeben';

export type Zeitraum = {
  /** Erster Ausleihtag, Format JJJJ-MM-TT */
  von: string;
  /** Letzter Ausleihtag, Format JJJJ-MM-TT. Der Tag zählt noch dazu. */
  bis: string;
};

export type Ausleihe = Zeitraum & {
  id: string;
  gegenstandId: string;
  /** Person, die anfragt */
  ausleiherId: string;
  status: Ausleihstatus;
};

/**
 * Belegt eine Ausleihe den Gegenstand noch, oder ist sie erledigt?
 * Abgelehnte und zurückgegebene Ausleihen blockieren nichts mehr.
 */
export function blockiert(status: Ausleihstatus): boolean {
  return status === 'angefragt' || status === 'bestaetigt';
}

/**
 * Überschneiden sich zwei Zeiträume?
 *
 * Beide Grenzen zählen dazu: Wer einen Adapter vom 3. bis 4. ausleiht,
 * belegt auch den 4. Eine neue Ausleihe ab dem 5. ist deshalb in Ordnung,
 * eine ab dem 4. nicht.
 */
export function ueberschneidetSich(a: Zeitraum, b: Zeitraum): boolean {
  return a.von <= b.bis && b.von <= a.bis;
}

/** Ein Zeitraum ist nur gültig, wenn das Ende nicht vor dem Anfang liegt. */
export function zeitraumGueltig(z: Zeitraum): boolean {
  return Boolean(z.von) && Boolean(z.bis) && z.von <= z.bis;
}

/**
 * Ist der Gegenstand im gewünschten Zeitraum frei?
 *
 * Geprüft wird gegen alle Ausleihen desselben Gegenstands, die noch
 * blockieren. Eine eigene Ausleihe kann über ausserAcht ausgenommen
 * werden, damit eine Änderung sich nicht selbst im Weg steht.
 */
export function istVerfuegbar(
  gegenstandId: string,
  wunsch: Zeitraum,
  ausleihen: readonly Ausleihe[],
  ausserAcht?: string,
): boolean {
  if (!zeitraumGueltig(wunsch)) return false;

  return !ausleihen.some(
    (a) =>
      a.gegenstandId === gegenstandId &&
      a.id !== ausserAcht &&
      blockiert(a.status) &&
      ueberschneidetSich(a, wunsch),
  );
}

/**
 * Welche Statuswechsel sind erlaubt?
 *
 * «angefragt» ist der einzige Status, aus dem es weitergeht. Wer abgelehnt
 * hat, kann nicht nachträglich bestätigen, und eine zurückgegebene Ausleihe
 * ist endgültig abgeschlossen.
 */
const ERLAUBT: Record<Ausleihstatus, readonly Ausleihstatus[]> = {
  angefragt: ['bestaetigt', 'abgelehnt'],
  bestaetigt: ['zurueckgegeben'],
  abgelehnt: [],
  zurueckgegeben: [],
};

export function wechselErlaubt(
  von: Ausleihstatus,
  nach: Ausleihstatus,
): boolean {
  return ERLAUBT[von].includes(nach);
}

export class AusleiheFehler extends Error {}

/**
 * Wechselt den Status einer Ausleihe und prüft dabei, wer das darf.
 *
 * Bestätigen und ablehnen darf nur die verleihende Person, denn ihr gehört
 * der Gegenstand. Die Rückgabe bestätigt ebenfalls sie, weil sie den
 * Gegenstand zurückbekommt.
 */
export function statusWechseln(
  ausleihe: Ausleihe,
  nach: Ausleihstatus,
  handelndePersonId: string,
  besitzerId: string,
): Ausleihe {
  if (!wechselErlaubt(ausleihe.status, nach)) {
    throw new AusleiheFehler(
      `Wechsel von «${ausleihe.status}» zu «${nach}» ist nicht vorgesehen.`,
    );
  }
  if (handelndePersonId !== besitzerId) {
    throw new AusleiheFehler(
      'Nur die verleihende Person kann über diese Anfrage entscheiden.',
    );
  }
  return { ...ausleihe, status: nach };
}
