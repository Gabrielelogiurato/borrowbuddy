type Durchsuchbar = { name: string; beschreibung: string; kategorie: string };

/**
 * Filtert nach Suchwort und Kategorie.
 *
 * Mehrere Wörter müssen alle vorkommen, die Reihenfolge ist egal: «kabel
 * hdmi» findet auch «HDMI-Kabel».
 */
export function filtern<T extends Durchsuchbar>(
  gegenstaende: readonly T[],
  suchtext: string,
  kategorie: string,
): T[] {
  const woerter = suchtext.toLowerCase().split(/\s+/).filter(Boolean);

  return gegenstaende.filter((g) => {
    const text = `${g.name} ${g.beschreibung} ${g.kategorie}`.toLowerCase();
    const kategoriePasst = kategorie === '' || g.kategorie === kategorie;
    return kategoriePasst && woerter.every((wort) => text.includes(wort));
  });
}
