/**
 * Feste Beispieldaten, bis lib/daten.ts von Mahmood fertig ist.
 *
 * Die Seiten benutzen nur die Funktionen ganz unten. Beim Umstieg müssen
 * darum nur die Importe in den Seiten angepasst werden. Die Funktionen sind
 * schon jetzt async, weil eine Datenbank nie sofort antwortet.
 */
import {
  type Ausleihe,
  AusleiheFehler,
  istVerfuegbar,
  zeitraumGueltig,
} from '../lib/ausleihe';
import { heute, istDatum, plusTage } from './_hilfen/datum';

export type Gegenstand = {
  id: string;
  name: string;
  beschreibung: string;
  kategorie: string;
  besitzerId: string;
};

/** Es gibt noch keine Anmeldung. Diese Person benutzt die App gerade. */
export const ICH = 'noah';

const PERSONEN: Record<string, string> = {
  noah: 'Noah S.',
  lena: 'Lena M.',
  jonas: 'Jonas K.',
  elif: 'Elif A.',
  sara: 'Sara B.',
};

const GEGENSTAENDE: readonly Gegenstand[] = [
  {
    id: 'hdmi-adapter',
    name: 'HDMI-Adapter USB-C',
    beschreibung:
      'USB-C auf HDMI, funktioniert mit MacBook und den Schullaptops.',
    kategorie: 'Adapter',
    besitzerId: 'lena',
  },
  {
    id: 'hdmi-kabel',
    name: 'HDMI-Kabel 2 m',
    beschreibung: 'Normales HDMI-Kabel, zwei Meter, für Beamer im Zimmer 204.',
    kategorie: 'Kabel',
    besitzerId: 'jonas',
  },
  {
    id: 'ti-30',
    name: 'Taschenrechner TI-30',
    beschreibung:
      'Für Mathe- und Physikprüfungen zugelassen, mit Schutzdeckel.',
    kategorie: 'Prüfung',
    besitzerId: 'noah',
  },
  {
    id: 'usb-c-kabel',
    name: 'USB-C-Ladekabel 1 m',
    beschreibung: 'Ladekabel mit 60 W, passt für Laptop und Handy.',
    kategorie: 'Kabel',
    besitzerId: 'sara',
  },
  {
    id: 'netzwerkadapter',
    name: 'Netzwerkadapter USB-C',
    beschreibung: 'USB-C auf RJ45 für Laptops ohne Netzwerkanschluss.',
    kategorie: 'Adapter',
    besitzerId: 'noah',
  },
  {
    id: 'presenter',
    name: 'Presenter mit Laserpointer',
    beschreibung: 'Zum Weiterklicken von Folien, Empfänger steckt im Gerät.',
    kategorie: 'Präsentation',
    besitzerId: 'elif',
  },
  {
    id: 'netzwerktechnik',
    name: 'Fachbuch Netzwerktechnik',
    beschreibung: 'Grundlagen zu Routing und Switching, einzelne Notizen drin.',
    kategorie: 'Bücher',
    besitzerId: 'jonas',
  },
  {
    id: 'formelsammlung',
    name: 'Formelsammlung Mathematik und Physik',
    beschreibung: 'Ohne eigene Einträge, darum auch an Prüfungen brauchbar.',
    kategorie: 'Prüfung',
    besitzerId: 'lena',
  },
];

/** Die Daten zählen ab heute, damit die Beispiele nie in der Vergangenheit liegen. */
function startAusleihen(): Ausleihe[] {
  const tag = (n: number) => plusTage(heute(), n);
  return [
    {
      id: 'a1',
      gegenstandId: 'hdmi-adapter',
      ausleiherId: 'sara',
      von: tag(-1),
      bis: tag(3),
      status: 'bestaetigt',
    },
    {
      id: 'a2',
      gegenstandId: 'presenter',
      ausleiherId: 'noah',
      von: tag(4),
      bis: tag(6),
      status: 'bestaetigt',
    },
    {
      id: 'a3',
      gegenstandId: 'usb-c-kabel',
      ausleiherId: 'noah',
      von: tag(1),
      bis: tag(2),
      status: 'angefragt',
    },
    {
      id: 'a4',
      gegenstandId: 'ti-30',
      ausleiherId: 'elif',
      von: tag(5),
      bis: tag(8),
      status: 'angefragt',
    },
    {
      id: 'a5',
      gegenstandId: 'netzwerkadapter',
      ausleiherId: 'jonas',
      von: tag(0),
      bis: tag(1),
      status: 'bestaetigt',
    },
    {
      id: 'a6',
      gegenstandId: 'netzwerktechnik',
      ausleiherId: 'noah',
      von: tag(-40),
      bis: tag(-36),
      status: 'zurueckgegeben',
    },
    {
      id: 'a7',
      gegenstandId: 'hdmi-kabel',
      ausleiherId: 'noah',
      von: tag(-9),
      bis: tag(-8),
      status: 'abgelehnt',
    },
    {
      id: 'a8',
      gegenstandId: 'hdmi-kabel',
      ausleiherId: 'lena',
      von: tag(9),
      bis: tag(11),
      status: 'bestaetigt',
    },
  ];
}

/**
 * Die Ausleihen liegen im Arbeitsspeicher. globalThis, weil Next.js dieses
 * Modul für Seiten und für Formulare getrennt laden kann. Ohne das sähe die
 * Seite eine neue Anfrage nicht. Nach einem Neustart ist alles wie am Anfang.
 */
const speicher = globalThis as typeof globalThis & {
  borrowbuddyAusleihen?: Ausleihe[];
};

function alleAusleihen(): Ausleihe[] {
  return (speicher.borrowbuddyAusleihen ??= startAusleihen());
}

export function personName(id: string): string {
  return PERSONEN[id] ?? 'Unbekannt';
}

export async function gegenstaendeLaden(): Promise<readonly Gegenstand[]> {
  return GEGENSTAENDE;
}

export async function gegenstandLaden(
  id: string,
): Promise<Gegenstand | undefined> {
  return GEGENSTAENDE.find((g) => g.id === id);
}

export async function ausleihenLaden(): Promise<readonly Ausleihe[]> {
  return alleAusleihen();
}

/** Legt eine Anfrage an oder wirft einen AusleiheFehler mit dem Grund. */
export async function ausleiheAnlegen(
  wunsch: Pick<Ausleihe, 'gegenstandId' | 'ausleiherId' | 'von' | 'bis'>,
): Promise<Ausleihe> {
  const gegenstand = await gegenstandLaden(wunsch.gegenstandId);
  if (!gegenstand) {
    throw new AusleiheFehler('Diesen Gegenstand gibt es nicht mehr.');
  }
  if (gegenstand.besitzerId === wunsch.ausleiherId) {
    throw new AusleiheFehler(
      'Deinen eigenen Gegenstand musst du nicht ausleihen.',
    );
  }
  if (!istDatum(wunsch.von) || !istDatum(wunsch.bis)) {
    throw new AusleiheFehler(
      'Gib an, von wann bis wann du den Gegenstand brauchst.',
    );
  }
  if (!zeitraumGueltig(wunsch)) {
    throw new AusleiheFehler('Die Rückgabe liegt vor dem ersten Ausleihtag.');
  }
  if (wunsch.von < heute()) {
    throw new AusleiheFehler(
      'Der erste Ausleihtag liegt in der Vergangenheit.',
    );
  }
  if (!istVerfuegbar(wunsch.gegenstandId, wunsch, alleAusleihen())) {
    throw new AusleiheFehler(
      'In diesem Zeitraum ist der Gegenstand schon vergeben. Wähle Tage, die im Plan grün sind.',
    );
  }

  const neu: Ausleihe = {
    ...wunsch,
    id: crypto.randomUUID(),
    status: 'angefragt',
  };
  alleAusleihen().push(neu);
  return neu;
}
