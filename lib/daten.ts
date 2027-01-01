/**
 * Datenschicht für BorrowBuddy.
 * Verwendet momentan lokale Beispieldaten.
 */
import {
  type Ausleihe,
  type Ausleihstatus,
  AusleiheFehler,
  istVerfuegbar,
  zeitraumGueltig,
  statusWechseln,
} from './ausleihe';
import { heute, istDatum, plusTage } from '../app/_hilfen/datum';

export type Gegenstand = {
  id: string;
  name: string;
  beschreibung: string;
  kategorie: string;
  besitzerId: string;
};

type Ausleihwunsch = Pick<
  Ausleihe,
  'gegenstandId' | 'ausleiherId' | 'von' | 'bis'
>;

export interface Datenquelle {
  gegenstaende(): Promise<readonly Gegenstand[]>;
  gegenstand(id: string): Promise<Gegenstand | undefined>;
  ausleihen(): Promise<readonly Ausleihe[]>;
  anlegen(wunsch: Ausleihwunsch): Promise<Ausleihe>;
  aendern(ausleihe: Ausleihe): Promise<Ausleihe>;
}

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

async function lokaleGegenstaendeLaden(): Promise<readonly Gegenstand[]> {
  return GEGENSTAENDE;
}

async function lokalerGegenstandLaden(
  id: string,
): Promise<Gegenstand | undefined> {
  return GEGENSTAENDE.find((g) => g.id === id);
}

async function lokaleAusleihenLaden(): Promise<readonly Ausleihe[]> {
  return alleAusleihen();
}

/** Legt eine Anfrage an oder wirft einen AusleiheFehler mit dem Grund. */
	async function lokaleAusleiheAnlegen(
  wunsch: Ausleihwunsch,
): Promise<Ausleihe> {
  const gegenstand = await lokalerGegenstandLaden(wunsch.gegenstandId);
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
  async function lokaleAusleiheAendern(
  ausleihe: Ausleihe,
): Promise<Ausleihe> {
  const liste = alleAusleihen();

  const index = liste.findIndex((a) => a.id === ausleihe.id);

  const bisher = liste[index];

  if (!bisher) {
    throw new AusleiheFehler('Diese Ausleihe existiert nicht.');
  }

  const gegenstand = GEGENSTAENDE.find(
    (g) => g.id === bisher.gegenstandId,
  );

  if (!gegenstand) {
    throw new AusleiheFehler('Diesen Gegenstand gibt es nicht mehr.');
  }

  const aktualisiert = statusWechseln(
    bisher,
    ausleihe.status,
    ICH,
    gegenstand.besitzerId,
  );

  liste[index] = aktualisiert;

  return aktualisiert;
}
const lokaleDatenquelle: Datenquelle = {
  gegenstaende: lokaleGegenstaendeLaden,
  gegenstand: lokalerGegenstandLaden,
  ausleihen: lokaleAusleihenLaden,
  anlegen: lokaleAusleiheAnlegen,
  aendern: lokaleAusleiheAendern,
};

const datenquelle: Datenquelle = lokaleDatenquelle;

export async function gegenstaendeLaden(): Promise<readonly Gegenstand[]> {
  return datenquelle.gegenstaende();
}

export async function gegenstandLaden(
  id: string,
): Promise<Gegenstand | undefined> {
  return datenquelle.gegenstand(id);
}

export async function ausleihenLaden(): Promise<readonly Ausleihe[]> {
  return datenquelle.ausleihen();
}

export async function ausleiheAnlegen(
  wunsch: Ausleihwunsch,
): Promise<Ausleihe> {
  return datenquelle.anlegen(wunsch);
}

export async function ausleiheStatusAendern(
  id: string,
  nach: Ausleihstatus,
): Promise<Ausleihe> {
  const ausleihen = await datenquelle.ausleihen();

  const ausleihe = ausleihen.find((a) => a.id === id);

  if (!ausleihe) {
    throw new AusleiheFehler('Diese Ausleihe existiert nicht.');
  }

  return datenquelle.aendern({
    ...ausleihe,
    status: nach,
  });
}

