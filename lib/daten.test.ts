import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AusleiheFehler } from './ausleihe';
import {
  ausleiheAnlegen,
  ausleihenLaden,
  ausleiheStatusAendern,
  ICH,
} from './daten';
import { heute, plusTage } from '../app/_hilfen/datum';

const tag = (n: number) => plusTage(heute(), n);

function speicherZuruecksetzen() {
  Reflect.deleteProperty(globalThis, 'borrowbuddyAusleihen');
}

beforeEach(speicherZuruecksetzen);
afterEach(speicherZuruecksetzen);

describe('Datenschicht', () => {
  it('legt eine Anfrage für einen freien Zeitraum an', async () => {
    const ausleihe = await ausleiheAnlegen({
      gegenstandId: 'formelsammlung',
      ausleiherId: ICH,
      von: tag(1),
      bis: tag(2),
    });

    expect(ausleihe.status).toBe('angefragt');
    expect(await ausleihenLaden()).toContainEqual(ausleihe);
  });

  it('verhindert eine Anfrage für einen belegten Zeitraum', async () => {
    await expect(
      ausleiheAnlegen({
        gegenstandId: 'usb-c-kabel',
        ausleiherId: ICH,
        von: tag(1),
        bis: tag(2),
      }),
    ).rejects.toBeInstanceOf(AusleiheFehler);
  });

  it('verhindert einen Zeitraum mit Ende vor Anfang', async () => {
    await expect(
      ausleiheAnlegen({
        gegenstandId: 'formelsammlung',
        ausleiherId: ICH,
        von: tag(5),
        bis: tag(2),
      }),
    ).rejects.toBeInstanceOf(AusleiheFehler);
  });

  it('erlaubt dem Besitzer eine Anfrage zu bestätigen', async () => {
    const ausleihe = await ausleiheStatusAendern(
      'a4',
      'bestaetigt',
    );

    expect(ausleihe.status).toBe('bestaetigt');
    expect(await ausleihenLaden()).toContainEqual(ausleihe);
  });

  it('verhindert das Bestätigen einer fremden Anfrage', async () => {
    await expect(
      ausleiheStatusAendern('a3', 'bestaetigt'),
    ).rejects.toBeInstanceOf(AusleiheFehler);

    const ausleihen = await ausleihenLaden();

    expect(ausleihen.find((a) => a.id === 'a3')?.status)
      .toBe('angefragt');
  });

  it('erlaubt dem Besitzer eine Anfrage abzulehnen', async () => {
    const ausleihe = await ausleiheStatusAendern(
      'a4',
      'abgelehnt',
    );

    expect(ausleihe.status).toBe('abgelehnt');
    expect(await ausleihenLaden()).toContainEqual(ausleihe);
  });

  it('durchläuft den vollständigen Ausleihprozess', async () => {
    const anfrage = await ausleiheAnlegen({
      gegenstandId: 'ti-30',
      ausleiherId: 'elif',
      von: tag(10),
      bis: tag(11),
    });

    expect(anfrage.status).toBe('angefragt');

    const bestaetigt = await ausleiheStatusAendern(
      anfrage.id,
      'bestaetigt',
    );

    expect(bestaetigt.status).toBe('bestaetigt');

    const zurueckgegeben = await ausleiheStatusAendern(
      anfrage.id,
      'zurueckgegeben',
    );

    expect(zurueckgegeben.status).toBe('zurueckgegeben');
    expect(await ausleihenLaden()).toContainEqual(zurueckgegeben);
  });
});