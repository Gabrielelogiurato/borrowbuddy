# Prototyp

## Gewähltes Framework: Next.js

Wir bauen den Prototyp mit **Next.js 16** und **TypeScript**.

### Warum

**Eine Technologie für Oberfläche und Server.** BorrowBuddy braucht beides:
eine Oberfläche zum Suchen und Anfragen und einen Server, der prüft, ob ein
Gegenstand im gewünschten Zeitraum frei ist. Diese Prüfung darf nicht im
Browser passieren, sonst umgeht sie jeder. Mit Next.js schreiben wir beides
in derselben Sprache und im selben Projekt, statt zwei getrennte Teile zu
pflegen.

**TypeScript fängt genau unsere Fehlerquelle ab.** Unser grösstes
fachliches Risiko sind Doppelbuchungen und falsche Statuswechsel. Der
Datentyp `Ausleihstatus` erlaubt nur die vier Werte `angefragt`,
`bestaetigt`, `abgelehnt` und `zurueckgegeben`. Ein Tippfehler ist kein
Fehler zur Laufzeit, den jemand beim Vorführen entdeckt, sondern einer beim
Schreiben.

**Deployment ohne Konfiguration.** Vercel baut und veröffentlicht ein
Next.js-Projekt ohne Einrichtung. Wir mussten nur das Repository verbinden.
Für ein Projekt mit vier Personen und wenig Zeit zählt das: Die Zeit geht in
die Fachlogik, nicht in den Bauprozess.

**Wir können an Aufgabe 9 anknüpfen.** Der klickbare Prototyp aus dem
Design Sprint war HTML, CSS und JavaScript. Der Aufbau der Seiten und die
Abläufe gelten weiter, wir setzen sie nur in Komponenten um.

### Was wir dagegen abgewogen haben

| Statt Next.js | Warum nicht |
| --- | --- |
| Nur HTML, CSS und JavaScript | Hätte für den Design Sprint gereicht. Für echte Daten fehlt ein Server, und ohne Typen fällt ein falscher Status erst beim Vorführen auf. |
| React mit Vite | Gleiche Sprache, aber ohne Server. Wir hätten Routing und einen zweiten Dienst dazubauen müssen, den jemand getrennt deployen muss. |
| Spring Boot mit getrenntem Frontend | Zwei Projekte, zwei Sprachen, zwei Deployments. Für einen Prototyp in wenigen Lektionen zu schwer. |

### Bewusst weggelassen: Tailwind

In der Aufgabe steht, die Gestaltung soll eigenständig sein und nicht nach
KI-Baukasten aussehen. Tailwind führt bei uns genau dahin: Die
Standardvorlagen sehen alle gleich aus. Wir nehmen CSS-Module, dann
entscheiden wir Farben, Abstände und Kanten selbst.

## Architektur

```mermaid
flowchart TD
    subgraph Browser
        UI["Oberfläche<br/>Suche · Detailseite · Meine Ausleihen"]
    end

    subgraph Vercel["Vercel · Next.js"]
        SEITEN["Seiten und Server-Komponenten<br/>app/"]
        LOGIK["Fachlogik<br/>lib/ausleihe.ts<br/>Überlappung · Statuswechsel"]
        QUELLE["Datenquelle<br/>lib/daten.ts"]
    end

    LOKAL[("Lokale Daten<br/>im Arbeitsspeicher<br/>läuft ohne Internet")]
    DB[("Supabase<br/>PostgreSQL")]

    UI -->|"Anfrage"| SEITEN
    SEITEN -->|"ist der Zeitraum frei?"| LOGIK
    SEITEN -->|"lesen und schreiben"| QUELLE
    QUELLE -->|"Standard"| LOKAL
    QUELLE -->|"nur mit gesetzter<br/>Umgebungsvariable"| DB

    style LOGIK fill:#1f4d2e,color:#fff
    style LOKAL fill:#f0f0f0
```

### Warum die Fachlogik getrennt liegt

`lib/ausleihe.ts` greift **nicht** auf die Datenbank zu. Die Funktionen
bekommen die bestehenden Ausleihen übergeben und geben eine Antwort zurück.
Das hat zwei Folgen, die uns wichtig sind:

1. **Die Tests laufen ohne Internet und ohne Datenbank.** Für den 1:1 Check
   muss der Prototyp offline laufen. Fachlogik, die eine Datenbank braucht,
   kann das nicht.
2. **Die Regel steht an einer Stelle.** Ob ein Zeitraum belegt ist,
   entscheidet eine Funktion. Die Datenschicht ruft sie auf, statt die
   Prüfung nachzubauen.

### Warum es zwei Datenquellen gibt

Eine Cloud-Datenbank ist offline nicht erreichbar. Die lokale Datenquelle
hält die Daten im Arbeitsspeicher und ist der **Standard** — wer nichts
einstellt, bekommt etwas, das läuft. Supabase wird nur genutzt, wenn die
Umgebungsvariable gesetzt ist, also auf der Live-Seite.

## Umgesetzte kritische Punkte

Aus `risiken.md`:

| Punkt | Stand |
| --- | --- |
| 1 — Keine Doppelbuchungen | umgesetzt in `lib/ausleihe.ts`, 18 Tests grün |
| 2 — Saubere Statuswechsel | umgesetzt in `lib/ausleihe.ts`, nur die verleihende Person entscheidet |
| 3 — Datenschicht und Oberfläche | in Arbeit |

Die fünf in `risiken.md` genannten Überlappungsfälle sind alle getestet:
davor, danach, exakt gleich, teilweise überlappend und vollständig
eingeschlossen. Dazu der Randfall, dass der letzte Ausleihtag noch belegt
ist.

## Pipeline und Deployment

```mermaid
flowchart LR
    PUSH["Push auf<br/>Feature-Branch"] --> CI
    CI{"GitHub Actions<br/>Lint · Tests · Build"}
    CI -->|"rot"| STOPP["Merge gesperrt<br/>kein Deployment"]
    CI -->|"grün"| PR["Pull Request<br/>braucht 1 Freigabe"]
    PR --> MAIN["main"]
    MAIN --> VERCEL["Vercel<br/>deployed automatisch"]

    style STOPP fill:#b3261e,color:#fff
    style VERCEL fill:#1f4d2e,color:#fff
```

Ein roter Test lässt den Check scheitern. Ohne grünen Check lässt sich der
Pull Request nicht mergen, und weil Vercel ausschliesslich von `main`
deployed, kommt fehlerhafter Code nicht auf die Live-Seite.

Absicht dabei: Wir brauchen **keine Zugangsdaten im Repository**. Die
Pipeline deployed nicht selbst, sie entscheidet nur, ob etwas auf `main`
darf. Das Deployment macht Vercel über die GitHub-Verbindung.
