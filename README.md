# BorrowBuddy

**Brauchst du es nur kurz? Leih es dir!**

Proof of Concept zum Modul 245 an der BBW.

BorrowBuddy ist eine Web-App, über die Lernende innerhalb ihrer Schule Gegenstände
ausleihen und verleihen: Adapter, Kabel, Taschenrechner, Fachbücher. Die Plattform
vermittelt nur, die Gegenstände bleiben Eigentum der verleihenden Person.

## Team

| Name | Teil |
| --- | --- |
| Gabriele Logiurato | Projektleitung, Ausleihablauf und Statuslogik |
| Wellington Dias Santos | Oberfläche und Gestaltung |
| Mahmood Al-Kubaisi | Datenschicht und Datenbank |
| Mehmet Dere | CI/CD, Linter und Guardrails |

## Live

<https://borrowbuddy-poc.vercel.app>

## Lokal starten

Du brauchst **Node 20 oder neuer**. Prüfen mit `node --version`.

```bash
git clone https://github.com/Gabrielelogiurato/borrowbuddy.git
cd borrowbuddy
npm install
npm run dev
```

Dann im Browser auf <http://localhost:3000>.

**Das läuft ohne Internet.** Standardmässig nutzt der Prototyp eine lokale
Datenquelle im Arbeitsspeicher. Eine Datenbank oder Zugangsdaten braucht es dafür
nicht. Nur `npm install` braucht einmalig eine Verbindung.

## Tests

```bash
npm test
```

Prüft die Verfügbarkeitslogik und die Statuswechsel. Läuft ebenfalls ohne Internet
und ohne Datenbank.

Weitere Befehle:

```bash
npm run test:watch   # Tests laufen mit und wiederholen sich bei jeder Änderung
npm run lint         # Linter
npm run build        # Produktions-Build, wie ihn die Pipeline macht
```

## Guardrails einschalten

Einmalig nach dem Klonen:

```bash
git config core.hooksPath .githooks
```

Ab dann laufen vor jedem Commit Linter und Tests. Schlägt etwas fehl, entsteht kein
Commit. Siehe [docs/guardrails.md](docs/guardrails.md).

## Mitarbeiten

Auf `main` lässt sich nicht direkt pushen. Jede Änderung geht über einen eigenen
Branch nach dem Schema `feature/<thema>` und einen Pull Request mit mindestens einer
Freigabe. Die Einzelheiten stehen in [docs/arbeitsweise.md](docs/arbeitsweise.md).

## Dokumentation

- [docs/prototyp.md](docs/prototyp.md) — Wahl des Frameworks, Architektur, Pipeline
- [docs/risiken.md](docs/risiken.md) — Projektbeschreibung, Risiken, kritische Umsetzungspunkte
- [docs/arbeitsweise.md](docs/arbeitsweise.md) — Aufgabenverteilung, Git-Workflow, KI-Einsatz, Guardrails
- [docs/guardrails.md](docs/guardrails.md) — Guardrails und die Nachweise, dass sie greifen

## Technologie

Next.js 16 mit TypeScript, React 19, Vitest für die Tests, Supabase als Datenbank für
die Live-Seite. Bewusst ohne Tailwind — die Begründung steht in
[docs/prototyp.md](docs/prototyp.md).

Der Klick-Prototyp aus dem Design Sprint (Aufgabe 9) liegt weiterhin unter
<https://borrowbuddy-steel.vercel.app> und zeigt den Ablauf ohne Datenbank.
