import { describe, expect, it } from 'vitest';
import type { Ausleihe } from '../../lib/ausleihe';
import { naechsterFreierTag, tagesplan } from './belegung';
import { istDatum, kurzesDatum, plusTage, zeitraumText } from './datum';
import { filtern } from './suche';

const belegt: Ausleihe = {
  id: 'a1',
  gegenstandId: 'hdmi',
  ausleiherId: 'sara',
  von: '2026-12-18',
  bis: '2026-12-20',
  status: 'bestaetigt',
};

describe('Datum', () => {
  it('rechnet über Monat und Jahr hinweg', () => {
    expect(plusTage('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('verliert bei der Umstellung auf die Sommerzeit keinen Tag', () => {
    expect(plusTage('2027-03-27', 2)).toBe('2027-03-29');
  });

  it('erkennt Unsinn aus der Adresszeile', () => {
    expect(istDatum('2026-12-18')).toBe(true);
    expect(istDatum('2026-02-31')).toBe(false);
    expect(istDatum('2026-13-01')).toBe(false);
    expect(istDatum('morgen')).toBe(false);
    expect(istDatum(undefined)).toBe(false);
  });

  it('schreibt Zeiträume aus', () => {
    expect(kurzesDatum('2026-12-18')).toBe('Fr 18.12.');
    expect(zeitraumText('2026-12-18', '2026-12-21')).toBe(
      'Fr 18.12. bis Mo 21.12.',
    );
    expect(zeitraumText('2026-12-18', '2026-12-18')).toBe('Fr 18.12.');
  });
});

describe('Belegungsplan', () => {
  it('zeigt auch den ersten und den letzten Ausleihtag als belegt', () => {
    const plan = tagesplan('hdmi', '2026-12-17', [belegt], 5);
    expect(plan.map((tag) => tag.frei)).toEqual([
      true,
      false,
      false,
      false,
      true,
    ]);
  });

  it('findet den ersten freien Tag nach der Ausleihe', () => {
    expect(naechsterFreierTag('hdmi', '2026-12-18', [belegt])).toBe(
      '2026-12-21',
    );
  });

  it('meldet null, wenn es lange keinen freien Tag gibt', () => {
    const dauerhaft = { ...belegt, bis: '2027-12-31' };
    expect(naechsterFreierTag('hdmi', '2026-12-18', [dauerhaft])).toBeNull();
  });
});

describe('Suche', () => {
  const dinge = [
    {
      name: 'HDMI-Kabel 2 m',
      beschreibung: 'Für den Beamer',
      kategorie: 'Kabel',
    },
    {
      name: 'HDMI-Adapter',
      beschreibung: 'USB-C auf HDMI',
      kategorie: 'Adapter',
    },
  ];

  it('achtet weder auf Grossschreibung noch auf die Reihenfolge', () => {
    expect(filtern(dinge, 'kabel hdmi', '')).toEqual([dinge[0]]);
  });

  it('verbindet Suchwort und Kategorie', () => {
    expect(filtern(dinge, 'hdmi', 'Adapter')).toEqual([dinge[1]]);
  });

  it('zeigt ohne Eingabe alles', () => {
    expect(filtern(dinge, '  ', '')).toHaveLength(2);
  });
});
