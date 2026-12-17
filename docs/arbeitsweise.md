# Arbeitsweise im PoC-Projekt

BBW Modul 245 · Projekt BorrowBuddy · Gabriele, Wellington, Mahmood, Mehmet

## Aufgabenverteilung

| Person | Verantwortungsbereich |
| --- | --- |
| Gabriele | Projektleitung, Projektbeschreibung und PoC-Ziele, Koordination, Termine |
| Wellington | Frontend und Benutzerführung, Suche, Trefferliste, Anfrageformular |
| Mahmood | Datenmodell, Datenbank, Verfügbarkeitslogik, Deployment |
| Mehmet | Tests, Qualitätssicherung, Dokumentation, CI und Guardrails |

Die Aufteilung folgt den Rollen aus dem Idea-Projekt. Jede Person ist für ihren Bereich
verantwortlich und muss ihn im 1:1 Check selbst erklären können.

Tasks verwalten wir als **GitHub Issues**. Jedes Issue bekommt eine zuständige Person und
wird im Pull Request mit `Closes #<Nummer>` verknüpft. Wir arbeiten nicht mit einer
TASKS.md, weil dort schnell zwei Stände nebeneinander entstehen.

## Git-Workflow

- Jede Person committet mit ihrer **eigenen Git-Identität**, also eigenem Namen und eigener
  E-Mail-Adresse. Vor dem ersten Commit prüft jede Person das mit `git config user.name`
  und `git config user.email`.
- Gearbeitet wird auf **eigenen Feature-Branches** nach dem Schema `feature/<thema>`,
  zum Beispiel `feature/verfuegbarkeit` oder `feature/anfrageformular`.
- Änderungen kommen **ausschliesslich über Pull Requests** auf `main`. Direkt auf `main`
  committet niemand.
- Jeder Pull Request wird von **mindestens einer anderen Person** gelesen und freigegeben.
  Niemand merged seinen eigenen Pull Request ohne Review.
- **Keine Squash-Merges.** Beim Squash verschwinden die einzelnen Commits der Beteiligten
  aus der Historie, und genau die braucht die Lehrperson, um unsere Beiträge zu sehen.
- Commit-Nachrichten sind kurz, deutsch und sagen, was sich geändert hat, zum Beispiel
  `Verfügbarkeitsprüfung für überlappende Zeiträume`. Keine Sammelcommits über mehrere
  Themen.
- Wir committen klein und oft, damit ein Review überhaupt machbar bleibt.

## KI-Einsatz und Review

Wir setzen Claude Code und andere KI-Werkzeuge offen ein, bei Planung, Programmierung,
Dokumentation, Fehlersuche und Tests. Das ist erlaubt und wir verstecken es nicht.

Dabei gelten drei Regeln:

1. **Wer committet, versteht den Code.** KI-generierter Code wird gelesen und bei Bedarf
   umgeschrieben, bevor er in einen Commit geht. Was wir nicht erklären können, kommt nicht
   ins Repository.
2. **Review durch einen Menschen.** Auch KI-generierter Code braucht ein Review durch ein
   anderes Teammitglied. Die prüfende Person schaut nicht nur, ob es läuft, sondern ob sie
   es nachvollziehen kann.
3. **Keine Geheimnisse ins Repository.** Keine Zugangsdaten, keine API-Keys, keine
   Datenbankpasswörter, weder im Code noch in einem Prompt, der im Repository landet.

Jede Person muss im 1:1 Check ihre eigenen Änderungen **und** die gemeinsam gemergte Lösung
ohne Internet und ohne KI erklären können. Wir planen dafür vor dem Check eine Lektion ein,
in der wir uns gegenseitig unseren Code erklären.

## Guardrails

Guardrails sind harte Prüfungen, die verhindern, dass fehlerhafter Code auf `main` landet.
Eine AGENTS.md oder CLAUDE.md gehört ausdrücklich **nicht** dazu: Sie ist eine Bitte an die
KI und prüft nichts.

**Eingerichtet:**

| Guardrail | Was sie prüft | Wann sie greift |
| --- | --- | --- |
| ESLint | Code-Stil und offensichtliche Fehler | vor jedem Commit und in der CI |
| Automatische Tests (Vitest) | Verfügbarkeitslogik und Statuswechsel | vor jedem Commit und in der CI |
| Pre-Commit-Hook | Linter und Tests über das ganze Projekt | vor jedem Commit |
| GitHub Actions | Linter, Tests und Build | bei jedem Push und Pull Request |
| Geschützter `main`-Branch | Freigabe und grüne CI vor dem Merge | bei jedem Merge |

Die Einzelheiten und die Nachweise, dass die Guardrails tatsächlich Code aufgehalten haben,
stehen in [guardrails.md](guardrails.md).

**Korrektur gegenüber Aufgabe 11**

In Aufgabe 11 stand an dieser Stelle, ein geschützter `main` sei für uns nicht möglich.
GitHub erlaubt den Branch-Schutz bei **privaten** Repositories im Gratis-Tarif nicht, beide
Versuche wurden mit `403 Upgrade to GitHub Pro or make this repository public` abgelehnt.
Wir hatten uns deshalb entschieden, das Repository privat zu lassen und auf die technische
Merge-Sperre zu verzichten.

Für Aufgabe 12 haben wir anders entschieden und das Repository **öffentlich** geschaltet.
Damit ist der Branch-Schutz aktiv. Der Preis dafür ist, dass die Klasse unseren Stand
mitlesen kann. Das haben wir in Kauf genommen, weil eine Merge-Sperre, die wirklich sperrt,
mehr wert ist als ein Vorsprung beim Abschreiben.

**Pre-Commit-Hook ohne zusätzliche Pakete**

In Aufgabe 11 war husky mit lint-staged geplant. Umgesetzt haben wir es als einfaches
Shell-Skript unter `.githooks/pre-commit`, eingeschaltet über `git config core.hooksPath
.githooks`. Das spart zwei Abhängigkeiten, und der Hook liegt trotzdem im Repository, sodass
ihn alle im Team haben und Änderungen daran im Review sichtbar sind.

Der Hook prüft das ganze Projekt statt nur die geänderten Dateien. Bei einem Projekt dieser
Grösse dauert das unter zwei Sekunden, und wir fangen damit auch Fehler, die eine Änderung
an anderer Stelle verursacht hat.

**Reihenfolge und Zusammenspiel**

Zuerst die CI mit Linter und Tests, danach der Pre-Commit-Hook. Die CI ist wichtiger, weil
sie bei jedem Pull Request greift und niemand sie versehentlich überspringen kann. Der
Pre-Commit-Hook fängt Fehler früher ab, lässt sich aber mit `--no-verify` umgehen. Beide
prüfen dasselbe, und das mit Absicht: Was am Hook vorbeikommt, hält die CI auf.
