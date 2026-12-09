# Technische Risiken und PoC-Ziele

BBW Modul 245, Aufgabe 11 · Projekt BorrowBuddy · Gabriele, Wellington, Mahmood, Mehmet

## Projektbeschreibung

### Projektname

BorrowBuddy — «Brauchst du es nur kurz? Leih es dir!»

### Ausgangslage und Problem

Lernende brauchen Gegenstände oft nur für eine Lektion, eine Prüfung oder ein Projekt:
HDMI-Adapter, Taschenrechner, USB-C-Kabel, Netzwerkadapter, Fachbücher. Ein HDMI-Adapter
kostet über CHF 30 und wird an vielleicht zwei Tagen im ganzen Semester gebraucht. Gekauft
wird er trotzdem. Wer stattdessen fragt, fragt in der Klassenchatgruppe, und die Frage geht
zwischen hundert anderen Nachrichten unter. Gleichzeitig liegt genau dieser Adapter bei
anderen Lernenden ungenutzt im Schrank.

Es fehlt also kein Material. Es fehlt eine geordnete Möglichkeit, das vorhandene Material
innerhalb der eigenen Schule zu finden und verbindlich auszuleihen.

### Zielgruppe

- **Primär:** Lernende von ungefähr 15 bis 25 Jahren, die kurzfristig einen Gegenstand brauchen.
- **Sekundär:** Lernende, die einen Gegenstand besitzen und ihn nicht ständig benötigen.

Dieselbe Person kann beide Rollen einnehmen. Wer heute einen Adapter ausleiht, verleiht
morgen seinen Taschenrechner.

### Lösungsidee

Eine Web-App, über die Lernende innerhalb ihrer Schule Gegenstände ausleihen und verleihen.
Der Ablauf: Gegenstand suchen, Verfügbarkeit am gewünschten Datum prüfen, Ausleihanfrage mit
Zeitraum senden, die verleihende Person bestätigt oder lehnt ab, Übergabe im Schulhaus,
Rückgabe wird dokumentiert.

BorrowBuddy besitzt selbst keine Gegenstände und vermittelt nur. Das entspricht den vier
Geschäftsmodellmustern aus Aufgabe 8: Peer-to-Peer, Two-Sided Market, Rent Instead of Buy
und Pay Per Use.

### Rollen im Team

| Person | Verantwortungsbereich |
| --- | --- |
| Gabriele | Projektleitung und Koordination, Ausleihablauf und Statuslogik |
| Wellington | UX und Frontend, Benutzerführung, Umsetzung der Oberfläche |
| Mahmood | Backend und Datenbank, Datenmodell, Anbindung externer Dienste, Deployment |
| Mehmet | Testing und Qualitätssicherung, Dokumentation, Guardrails und CI |

### Ziel des Proof of Concept

Der PoC soll eine einzige Frage beantworten: **Lässt sich eine verbindliche Ausleihe
zwischen zwei Lernenden technisch sauber abbilden, inklusive korrekter Verfügbarkeit?**

Das ist die Stelle, an der die Idee technisch kippen kann. Eine Liste von Gegenständen
anzuzeigen ist einfach. Schwierig ist, dass zwei Personen gleichzeitig denselben Gegenstand
für überlappende Zeiträume anfragen können und das System dabei korrekt bleibt.

### Was der Prototyp technisch beweisen soll

1. Ein Gegenstand lässt sich mit Verfügbarkeit in einer echten Datenbank speichern und wieder auslesen.
2. Eine Suche mit Wunschdatum zeigt nur Gegenstände, die in diesem Zeitraum tatsächlich frei sind.
3. Eine Ausleihanfrage läuft von der anfragenden bis zur verleihenden Person durch, mit echtem Statuswechsel in der Datenbank.
4. Die App läuft nicht nur lokal, sondern deployt aus dem Repository mit angebundener Datenbank.

### Abgrenzung: was bewusst nicht Teil des PoC ist

- Echte Zahlungsabwicklung. Die Provision von 10 % bleibt eine Annahme aus Aufgabe 8.
- Bewertungssystem, Push-Benachrichtigungen, Chat zwischen den Lernenden.
- Mehrere Schulen, Administrationsbereich, Rollen- und Rechteverwaltung über das Nötigste hinaus.
- Bild-Upload, sofern am Schluss die Zeit fehlt. Der Klick-Prototyp arbeitet mit einfachen Grafiken.
- Gestalterischer Feinschliff. Das Aussehen ist im Klick-Prototyp aus Aufgabe 9 bereits geklärt.

## Technische Risiken

Sortiert nach Dringlichkeit: zuerst hohe Wahrscheinlichkeit und hohe Auswirkung.
Mit «Annahme» markierte Risiken müssen wir im Team bestätigen, bevor wir sie so stehen lassen.

| Risiko | Wahrscheinlichkeit | Auswirkung | Massnahme |
| --- | --- | --- | --- |
| Niemand im Team hat bisher mit Supabase gearbeitet (Annahme, im Team zu bestätigen) | hoch | hoch | In der ersten Prototyp-Lektion einen Spike machen: Tabelle anlegen, einen Datensatz schreiben und wieder lesen. Klappt das nach zwei Lektionen nicht, weichen wir auf eine einfachere Ablage aus (SQLite oder eine JSON-Datei auf dem Server), damit der Kernfluss trotzdem steht. |
| Überlappende Ausleihzeiträume werden nicht erkannt, ein Gegenstand wird doppelt vergeben | mittel | hoch | Die Überlappungsprüfung als Erstes umsetzen und mit automatischen Tests gegen fünf Fälle absichern: davor, danach, exakt gleich, teilweise überlappend, vollständig eingeschlossen. |
| Supabase-Zugangsdaten landen im Repository | mittel | hoch | Keys ausschliesslich in `.env.local`, `.env*` steht in `.gitignore`. Vor dem ersten Push den Diff prüfen. Auf Vercel werden die Keys als Umgebungsvariablen hinterlegt, nie im Code. |
| Row Level Security ist falsch konfiguriert, jede Person sieht oder ändert fremde Ausleihen | mittel | hoch | RLS von Anfang an aktivieren statt am Schluss. Policies mit einem zweiten Testkonto prüfen: Konto B darf eine Ausleihe von Konto A weder sehen noch ändern. |
| Das Deployment mit Datenbankanbindung scheitert an Umgebungsvariablen oder am Build | mittel | hoch | Schon in der ersten Prototyp-Lektion deployen, auch mit fast leerer App. Danach nach jedem grösseren Schritt erneut, damit ein Fehler sofort auffällt. |
| Vier Personen arbeiten gleichzeitig an wenigen Dateien, es gibt viele Merge-Konflikte | hoch | mittel | Pro Person eine klare Dateizuständigkeit, kleine Pull Requests, täglich `main` in den eigenen Branch ziehen statt einmal am Schluss. |
| Next.js und TypeScript sind im Team unterschiedlich gut bekannt (Annahme, im Team zu bestätigen) | hoch | mittel | Das Projektgerüst gemeinsam zu viert aufsetzen, danach die ersten beiden Funktionen zu zweit programmieren, damit niemand abgehängt wird. |
| Die Zeit reicht nicht für alle sieben MVP-Funktionen aus der Vorbereitung | hoch | mittel | Kernfluss zuerst, der Rest wird bewusst gestrichen statt halbfertig gelassen. Nach jeder Lektion deployen, damit immer eine lauffähige Version existiert. |
| Die Prüfung auf eine Schul-E-Mail-Adresse lässt sich nicht sauber umsetzen | mittel | mittel | Für den PoC nur die Domain der E-Mail prüfen und diese Vereinfachung offen dokumentieren. Eine echte Verifizierung über die Schule ist nicht Teil des PoC. |
| Zwei Nutzerrollen gleichzeitig zu testen ist umständlich, weil man zwei Konten braucht | hoch | tief | Zwei feste Testkonten und Startdaten (Seed) anlegen. Die Zugangsdaten teilen wir im Team, nicht im Repository. |
| Bild-Upload über Supabase Storage ist unbekannt und kostet Zeit | mittel | tief | Das Bild bleibt im PoC optional. Wir verwenden die einfachen Grafiken aus dem Klick-Prototyp und bauen den Upload nur, wenn am Schluss Zeit bleibt. |

### Offene Annahmen

Der Technologie-Stack (Next.js, TypeScript, Supabase, Vercel) steht bisher nur als Vorschlag
in unserer MVP-Vorbereitung aus Aufgabe 8. Das Team hat ihn noch nicht verbindlich bestätigt.
Solange das offen ist, sind alle Risiken, die sich auf diesen Stack beziehen, ebenfalls
vorläufig. Diese Entscheidung treffen wir in der ersten Lektion von Aufgabe 12.


## Kritische Umsetzungspunkte für Aufgabe 12

Drei Punkte, die der Prototyp echt können muss. Nicht als Klick-Attrappe, sondern mit
echten Daten aus der Datenbank. Alles andere kommt erst danach.

### 1. Verfügbarkeit am Wunschdatum

**Was umgesetzt wird:** Beim Suchen gibt man einen Zeitraum an. Die Trefferliste zeigt nur
Gegenstände, die in diesem Zeitraum frei sind. Besetzte Gegenstände werden ausgegraut und
lassen sich nicht anfragen.

**Abgeleitet aus:** dem Risiko «Überlappende Ausleihzeiträume werden nicht erkannt» und aus
dem Ergebnis unserer fünf Nutzertests in Aufgabe 9: Vier von fünf Testpersonen haben
übersehen, ob der Gegenstand am gewünschten Tag überhaupt frei ist.

**Warum das wichtig ist:** Das ist der Punkt, an dem die Idee technisch und inhaltlich
gleichzeitig scheitern kann. Wenn ein Gegenstand doppelt vergeben wird, steht jemand ohne
Adapter vor der Präsentation. Genau das soll BorrowBuddy verhindern.

**Wie wir prüfen:** Automatische Tests für fünf Überlappungsfälle (davor, danach, exakt
gleich, teilweise überlappend, vollständig eingeschlossen). Zusätzlich manuell: zwei Konten
fragen denselben Gegenstand für denselben Tag an.

**Erfolg heisst:** Alle fünf Testfälle laufen grün, und die zweite Anfrage für einen bereits
belegten Zeitraum wird abgelehnt statt angenommen.

### 2. Durchgängiger Ausleihfluss über zwei Konten

**Was umgesetzt wird:** Konto A stellt eine Ausleihanfrage, Konto B sieht sie und bestätigt
oder lehnt ab, der Status ändert sich bei beiden sichtbar. Der Status steht in der Datenbank,
nicht nur im Browser.

**Abgeleitet aus:** den Risiken «Niemand im Team hat bisher mit Supabase gearbeitet» und
«Row Level Security ist falsch konfiguriert». Beide zeigen sich erst, wenn zwei verschiedene
Konten dieselben Daten unterschiedlich sehen sollen.

**Warum das wichtig ist:** Das ist unser Two-Sided Market in einem einzigen Ablauf. Ohne
funktionierenden Statuswechsel zwischen zwei Personen ist BorrowBuddy nur ein Katalog.

**Wie wir prüfen:** Mit zwei Testkonten den ganzen Weg durchspielen: anfragen, bestätigen,
Status prüfen. Danach dasselbe mit Ablehnen. Zusätzlich prüfen, dass Konto B keine fremden
Ausleihen sieht.

**Erfolg heisst:** Nach dem Bestätigen durch Konto B steht die Ausleihe bei beiden Konten auf
«bestätigt», und ein drittes Konto sieht davon nichts.

### 3. Deployment aus dem Repository mit angebundener Datenbank

**Was umgesetzt wird:** Ein Push auf `main` führt zu einer öffentlich erreichbaren Version,
die mit der echten Datenbank arbeitet. Die Zugangsdaten liegen als Umgebungsvariablen beim
Hosting, nicht im Code.

**Abgeleitet aus:** den Risiken «Das Deployment mit Datenbankanbindung scheitert» und
«Supabase-Zugangsdaten landen im Repository».

**Warum das wichtig ist:** Lokal läuft fast alles. Ein PoC gilt erst als bewiesen, wenn er
auch deployt läuft. Je später wir das erste Mal deployen, desto teurer wird der Fehler.

**Wie wir prüfen:** In der ersten Prototyp-Lektion deployen, auch mit fast leerer App. Danach
nach jedem grösseren Schritt. Im Repository mit einer Suche nach Schlüsselwörtern prüfen, dass
keine Keys eingecheckt sind.

**Erfolg heisst:** Die deployte Version legt einen Gegenstand an, und der Datensatz ist
danach auch in der Datenbank sichtbar. Im Repository findet sich kein einziger Key.
