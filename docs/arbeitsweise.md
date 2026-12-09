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

**Aktuell eingerichtet:**

- Noch keine technische Guardrail. In Aufgabe 11 steht die Planung, eingerichtet wird in
  Aufgabe 12.
- Was bereits gelebt wird, aber nur als Teamregel und nicht technisch erzwungen: Arbeit auf
  Feature-Branches, Pull Request statt direktem Push, Review durch eine andere Person.

**Geschützter `main`: bewusste Einschränkung**

GitHub erlaubt den Branch-Schutz und die neueren Rulesets bei **privaten** Repositories im
Gratis-Tarif nicht. Beide Versuche wurden mit `403 Upgrade to GitHub Pro or make this
repository public` abgelehnt.

Wir haben uns entschieden, das Repository **privat zu lassen**, damit nicht die ganze Klasse
unseren Stand mitlesen kann, solange alle an derselben Aufgabe arbeiten. Damit verzichten wir
bewusst auf die technische Merge-Sperre.

Das heisst konkret:

- Die Pull-Request-Pflicht und das Review sind bei uns eine **Teamabmachung**, keine
  technisch erzwungene Prüfung. Wir behaupten nicht, dass `main` geschützt sei.
- Die übrigen Guardrails sind davon nicht betroffen. Linter, automatische Tests,
  Pre-Commit-Hook und die CI laufen auch bei einem privaten Repository im Gratis-Tarif und
  prüfen tatsächlich.
- Nachvollziehbar bleibt es trotzdem: Wer direkt auf `main` pusht, sieht man im Git-Verlauf
  sofort.

**Geplant für Aufgabe 12:**

| Guardrail | Was sie prüft | Wann sie greift |
| --- | --- | --- |
| ESLint und Prettier | Code-Stil und offensichtliche Fehler | lokal und in der CI |
| Automatische Tests (Vitest) | Verfügbarkeitslogik und Statuswechsel | lokal und in der CI |
| Pre-Commit-Hook (husky und lint-staged) | Linter über die geänderten Dateien | vor jedem Commit |
| GitHub Actions | Linter, Tests und Build bei jedem Pull Request | bei jedem Push und Pull Request |
| Geschützter `main`-Branch | *nicht möglich, siehe Abschnitt oben* | — |
| Review durch eine andere Person | mindestens eine Freigabe vor dem Merge | Teamabmachung, nicht erzwungen |

Die Reihenfolge beim Einrichten: zuerst die CI mit Linter und Tests, danach der
Pre-Commit-Hook. Die CI ist wichtiger, weil sie bei jedem Pull Request greift und niemand sie
versehentlich überspringen kann. Der Pre-Commit-Hook fängt Fehler früher ab, lässt sich aber
mit `--no-verify` umgehen.
