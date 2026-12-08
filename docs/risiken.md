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

<!-- Dieser Abschnitt wird von Mahmood ergänzt. -->

## Kritische Umsetzungspunkte für Aufgabe 12

<!-- Dieser Abschnitt wird von Wellington ergänzt. -->
