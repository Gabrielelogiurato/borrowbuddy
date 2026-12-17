# Guardrails

Drei Absicherungen halten fehlerhaften Code auf, bevor er auf `main` landet.
Jede greift an einer anderen Stelle, damit keine einzelne Lücke reicht.

| Guardrail | Greift wann | Hält auf |
|---|---|---|
| Pre-Commit-Hook | vor dem Commit, lokal | Code, der nicht durch Lint und Tests kommt |
| Linter (ESLint) | im Hook und in der Pipeline | Fehler im Stil und offensichtliche Programmierfehler |
| Geschützter `main` | beim Merge | jeden Pull Request ohne Freigabe oder mit roter Pipeline |

## Pre-Commit-Hook

Der Hook liegt als `.githooks/pre-commit` **im Repository** und nicht in
`.git/hooks`. So haben ihn alle im Team, und Änderungen daran sind im Review
sichtbar.

Einmalig einschalten:

```
git config core.hooksPath .githooks
```

Er führt vor jedem Commit `npm run lint` und `npm test` aus. Schlägt eines
davon fehl, bricht er ab und es entsteht kein Commit.

### Nachweis, dass der Hook Code aufgehalten hat

Wir haben absichtlich einen falschen Test geschrieben: Er behauptet, der
Zeitraum vom 11. Dezember überschneide sich **nicht** mit einer Ausleihe vom
10. bis 12. Dezember. Das ist falsch, er überschneidet sich sehr wohl.

```
$ git add lib/kaputt.test.ts
$ git commit -m "Test, der den Guardrail auslösen soll"

pre-commit: Lint läuft ...
pre-commit: Tests laufen ...

 - false
 + true

 ❯ lib/kaputt.test.ts:11:5
       9|       { von: '2026-12-10', bis: '2026-12-12' },
      10|     ),
      11|   ).toBe(false);
        |     ^

 Test Files  1 failed | 1 passed (2)
      Tests  1 failed | 18 passed (19)
   Start at  21:51:58
   Duration  166ms (transform 57%, import 25%, tests 11%, worker 7%)

$ git log --oneline -1
b0b7034 (HEAD -> feature/pipeline, origin/main, origin/HEAD, main) Merge pull request #5 from Gabrielelogiurato/feature/projektgeruest
```

Die letzte Zeile ist der Beweis: Der Commit davor steht noch an der Spitze.
Der neue Commit ist nie entstanden.

## Linter

ESLint kommt aus der Next.js-Konfiguration und läuft über `npm run lint`.
Er läuft an zwei Stellen, im Hook und in der Pipeline, weil sich ein Hook
lokal mit `--no-verify` umgehen lässt. Die Pipeline lässt sich nicht umgehen.

## Geschützter main

Auf `main` lässt sich nicht direkt pushen. Jede Änderung braucht einen Pull
Request mit mindestens einer Freigabe, und die Pipeline muss grün sein.

| Einstellung | Wert |
|---|---|
| Freigaben nötig | 1 |
| Gilt auch für Besitzer und Admins | ja |
| Direkter Push auf `main` | gesperrt |
| Force-Push | gesperrt |
| Nötiger Status-Check | Lint, Tests und Build |

Dass der Schutz auch für Admins gilt, ist Absicht. Sonst wäre er für die
Person, die am ehesten unter Zeitdruck daran vorbei will, wirkungslos.

### Nachweis, dass der Schutz gegriffen hat

Beim ersten Deployment lag der Code in Pull Request 5 und `main` enthielt nur
Dokumentation. Gabriele konnte den eigenen Pull Request nicht selbst
durchwinken, obwohl ihm das Repository gehört. Der Code kam erst auf `main`,
nachdem ein Teammitglied ihn geprüft und freigegeben hatte.
