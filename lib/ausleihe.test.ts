import { describe, expect, it } from 'vitest';
import {
  AusleiheFehler,
  type Ausleihe,
  istVerfuegbar,
  statusWechseln,
  ueberschneidetSich,
  wechselErlaubt,
  zeitraumGueltig,
} from './ausleihe';

/** Belegt: HDMI-Adapter vom 10. bis 12. Dezember, bereits bestätigt. */
const belegt: Ausleihe = {
  id: 'a1',
  gegenstandId: 'hdmi1',
  ausleiherId: 'lena',
  von: '2026-12-10',
  bis: '2026-12-12',
  status: 'bestaetigt',
};

describe('Überlappung von Zeiträumen', () => {
  // Die fünf Fälle aus docs/risiken.md, kritischer Umsetzungspunkt 1.
  it('davor: endet bevor die Ausleihe beginnt', () => {
    expect(
      ueberschneidetSich({ von: '2026-12-07', bis: '2026-12-09' }, belegt),
    ).toBe(false);
  });

  it('danach: beginnt nachdem die Ausleihe endet', () => {
    expect(
      ueberschneidetSich({ von: '2026-12-13', bis: '2026-12-15' }, belegt),
    ).toBe(false);
  });

  it('exakt gleich', () => {
    expect(
      ueberschneidetSich({ von: '2026-12-10', bis: '2026-12-12' }, belegt),
    ).toBe(true);
  });

  it('teilweise überlappend am Anfang', () => {
    expect(
      ueberschneidetSich({ von: '2026-12-08', bis: '2026-12-10' }, belegt),
    ).toBe(true);
  });

  it('vollständig eingeschlossen', () => {
    expect(
      ueberschneidetSich({ von: '2026-12-11', bis: '2026-12-11' }, belegt),
    ).toBe(true);
  });

  it('Rand: der letzte Ausleihtag zählt noch dazu', () => {
    // Rückgabe am 12., neue Ausleihe ab dem 12. geht nicht.
    expect(
      ueberschneidetSich({ von: '2026-12-12', bis: '2026-12-14' }, belegt),
    ).toBe(true);
    // Ab dem 13. ist der Adapter frei.
    expect(
      ueberschneidetSich({ von: '2026-12-13', bis: '2026-12-14' }, belegt),
    ).toBe(false);
  });
});

describe('Gültigkeit eines Zeitraums', () => {
  it('Ende vor Anfang ist ungültig', () => {
    expect(zeitraumGueltig({ von: '2026-12-12', bis: '2026-12-10' })).toBe(
      false,
    );
  });

  it('ein einzelner Tag ist gültig', () => {
    expect(zeitraumGueltig({ von: '2026-12-10', bis: '2026-12-10' })).toBe(
      true,
    );
  });
});

describe('Verfügbarkeit eines Gegenstands', () => {
  it('belegter Zeitraum ist nicht verfügbar', () => {
    expect(
      istVerfuegbar('hdmi1', { von: '2026-12-11', bis: '2026-12-11' }, [belegt]),
    ).toBe(false);
  });

  it('freier Zeitraum ist verfügbar', () => {
    expect(
      istVerfuegbar('hdmi1', { von: '2026-12-20', bis: '2026-12-21' }, [belegt]),
    ).toBe(true);
  });

  it('ein anderer Gegenstand ist nicht betroffen', () => {
    expect(
      istVerfuegbar('kabel1', { von: '2026-12-11', bis: '2026-12-11' }, [
        belegt,
      ]),
    ).toBe(true);
  });

  it('abgelehnte Anfragen blockieren nicht', () => {
    const abgelehnt: Ausleihe = { ...belegt, id: 'a2', status: 'abgelehnt' };
    expect(
      istVerfuegbar('hdmi1', { von: '2026-12-11', bis: '2026-12-11' }, [
        abgelehnt,
      ]),
    ).toBe(true);
  });

  it('zurückgegebene Ausleihen blockieren nicht', () => {
    const zurueck: Ausleihe = { ...belegt, id: 'a3', status: 'zurueckgegeben' };
    expect(
      istVerfuegbar('hdmi1', { von: '2026-12-11', bis: '2026-12-11' }, [
        zurueck,
      ]),
    ).toBe(true);
  });

  it('eine offene Anfrage blockiert bereits', () => {
    const offen: Ausleihe = { ...belegt, id: 'a4', status: 'angefragt' };
    expect(
      istVerfuegbar('hdmi1', { von: '2026-12-11', bis: '2026-12-11' }, [offen]),
    ).toBe(false);
  });
});

describe('Statuswechsel', () => {
  it('angefragt kann bestätigt oder abgelehnt werden', () => {
    expect(wechselErlaubt('angefragt', 'bestaetigt')).toBe(true);
    expect(wechselErlaubt('angefragt', 'abgelehnt')).toBe(true);
  });

  it('abgelehnt ist endgültig', () => {
    expect(wechselErlaubt('abgelehnt', 'bestaetigt')).toBe(false);
  });

  it('nur die verleihende Person darf bestätigen', () => {
    const offen: Ausleihe = { ...belegt, status: 'angefragt' };
    expect(() => statusWechseln(offen, 'bestaetigt', 'lena', 'noah')).toThrow(
      AusleiheFehler,
    );
  });

  it('die verleihende Person bestätigt erfolgreich', () => {
    const offen: Ausleihe = { ...belegt, status: 'angefragt' };
    expect(statusWechseln(offen, 'bestaetigt', 'noah', 'noah').status).toBe(
      'bestaetigt',
    );
  });
});
