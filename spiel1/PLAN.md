# Der Flaschensammler – Implementierungsplan (Version 1)

> **Hinweis:** Das ist der ursprüngliche Entwurf für Spiel 1 „Geht sich aus“. Das Spiel wurde seither weiterentwickelt, deshalb weichen Dauer, Werte, Figuren und Grafik ab. Die aktuellen Zahlen stehen in [config.js](config.js), die Texte in [texts.js](texts.js).

## Ziel und Umfang

Ein 2D-Browserspiel über 5 Spieltage, ein Durchlauf dauert etwa 15 Minuten. Man sammelt Flaschen, gibt sie am Automaten ab und trifft abends Entscheidungen. Am Ende steht eine nüchterne Bilanz. Die Sozialkritik steckt in Regeln, Ereignissen und Zahlen – nicht in Moralpredigten.

**Nicht in Version 1:** Speicherstände, mehrere Figuren, Upgrades, Scrollen, Grafikdateien, Musik.

## Technik

- **Vanilla JavaScript + HTML-Canvas**, keine Build-Tools, keine Abhängigkeiten.
- Starten mit einem lokalen Server (z. B. `npx serve`) oder direkt `index.html` öffnen.
- **Grafik:** Emojis und einfache Formen. **Sound:** optional später.
- **Spielfeld:** 960×640 Pixel, ein einziger Bildschirm.

## Projektstruktur

```
flaschensammler/
├── index.html      # Canvas + lädt die Skripte
├── style.css       # Rahmen, Schrift, Overlays
├── config.js       # alle Zahlen zum Balancing an einem Ort
├── texts.js        # Sprüche, Tagesereignisse, Morgen-/Abendtexte
├── map.js          # Positionen von Mülleimern, Automat, Zonen
├── entities.js     # Spieler, Passanten, Security, Mülleimer
├── game.js         # Spielschleife, Zustände, Eingabe
└── ui.js           # HUD, Textkarten, Entscheidungsdialog, Bilanz
```

**Regel:** Alle Zahlen gehören in `config.js`, alle Texte in `texts.js`. Nichts davon wird im Code verstreut.

## Spielzustände

```
TITEL → MORGEN (Textkarte) → SAMMELN → ABEND (Entscheidung) → nächster Tag …
                                                      ↓ nach Tag 5
                                                    BILANZ
```

Einfache Zustandsmaschine in `game.js`:
`state = "title" | "morning" | "collect" | "evening" | "summary"`

## Karte

Ein Bildschirm mit vier Zonen:

- **Bahnhof** – volle Mülleimer, aber Security
- **Park** – mittlere Ausbeute, viele Passanten
- **Wohnstraße** – ruhig, wenig Ausbeute
- **Supermarkt** – hier steht der Leergutautomat

## Startwerte (`config.js`)

| Wert | Start |
|---|---|
| Tageslänge | 120 Sekunden |
| Pfand pro Flasche/Dose | 0,25 € |
| Tragelimit | 12 |
| Anzahl Mülleimer | 10 (Bahnhof 3, Park 3, Straße 4) |
| Chance auf Fund | 55 % (Bahnhof 80 %) |
| Fund pro Mülleimer | 1–3 Teile |
| Suchdauer | 1,0 s (bei niedriger Würde bis 2,5 s) |
| Nachfüllen eines Mülleimers | nach 20–40 Sekunden |
| Startgeld | 3,20 € |
| Miete am Ende von Tag 5 | 45 € |
| Essen / Medikamente | 2,50 € / 4,00 € |
| Energie | 100, −1 pro Sekunde Gehen |
| Würde | 100, −8 pro abwertendem Spruch |
| Spielergeschwindigkeit | 160 px/s (bei Energie < 30: 100 px/s) |

Ziel des Balancings: Man soll die Miete **knapp nicht** schaffen und es trotzdem sofort noch einmal versuchen wollen.

## Meilensteine

Jeder Meilenstein ist ein eigener Prompt beim Vibecoden. Nach jedem Schritt testen und committen.

### 1. Grundgerüst
- Canvas, Spielschleife mit `requestAnimationFrame` und Delta-Zeit
- Spielfigur 🧓, Steuerung mit WASD und Pfeiltasten
- Spielfeldgrenzen, Zonen farbig angedeutet

✅ **Fertig, wenn:** die Figur sich flüssig über das Spielfeld bewegt.

### 2. Sammeln und Abgeben
- Mülleimer 🗑️ mit Inhalt und Nachfüll-Timer
- Leertaste in der Nähe: Suchdauer mit Fortschrittsbalken, dann Fund oder „Leer“
- Automat 🏧 am Supermarkt: Flaschen in Geld umwandeln, Zähler rattert hoch
- HUD: Geld, Flaschen (x/12), Tagesuhr

✅ **Fertig, wenn:** man einen Tag lang sammeln und Geld verdienen kann.

### 3. Tagesablauf
- Zustände Morgen → Sammeln → Abend über 5 Tage
- Morgen: Textkarte mit Lage und Ziel („Freitag ist die Miete fällig: 45 €“)
- Abend: Entscheidungsdialog mit Optionen, die sich nie alle ausgehen:
  - Essen (2,50 €) – sonst startet der nächste Tag mit weniger Energie
  - Medikamente gegen Rückenschmerzen (4 €) – sonst langsamer
  - Notschlafstelle (0 €, aber nur bis 18 Uhr geöffnet – zu spät)
  - Für die Miete zurücklegen

✅ **Fertig, wenn:** man alle 5 Tage durchspielen kann.

### 4. Würde und Passanten
- Würdebalken ❤️ im HUD
- 5 Passanten 🚶 mit Zufallswegen; in ihrer Nähe erscheint eine Sprechblase aus `texts.js` und die Würde sinkt
- Niedrige Würde → längere Suchdauer (die Figur zögert)
- Niedrige Energie → langsamere Bewegung
- Security 👮 im Bahnhof: Wer erwischt wird, wird an den Rand verwiesen und verliert Zeit

✅ **Fertig, wenn:** man den Druck spürt und anfängt, Routen zu planen.

### 5. Tagesereignisse
Pro Tag eine Regel, angekündigt auf der Morgen-Textkarte:

| Tag | Ereignis |
|---|---|
| 1 | Normaler Tag |
| 2 | Regen: langsamer, Passanten gereizter |
| 3 | Supermarkt-Schild: max. 10 Flaschen pro Abgabe |
| 4 | Park-Mülleimer durch „Design-Mülleimer“ ersetzt – kein Hineingreifen möglich |
| 5 | Fußballspiel: mehr Flaschen, aber ein zweiter Sammler als Konkurrenz |

Zufällige Ereignisse:
- Automat „außer Betrieb“ (10 % pro Abgabe-Versuch)
- Jede 5. Dose wird abgelehnt („Artikel nicht erkannt“)

Freundliche Momente:
- Eine Flasche steht neben dem Mülleimer statt darin
- Eine Kassiererin schenkt einen Kaffee (+Energie, +Würde)

✅ **Fertig, wenn:** sich jeder Tag anders anfühlt.

### 6. Bilanz und Balancing
- Statistik mitzählen: gelaufene Strecke (Pixel → km), durchsuchte Mülleimer, Gesamtverdienst, Spielzeit, Beleidigungen, freundliche Begegnungen
- Bilanz-Bildschirm, nüchtern formuliert, zum Beispiel:

  > 5 Tage. 31 km gelaufen. 247 Mülleimer durchsucht. 38,75 € verdient.
  > Das sind 1,29 € pro Stunde.
  > Wie oft dich jemand angesprochen hat, ohne dich zu beleidigen: 2
  > Die Miete war 45 €.

- Umrechnung: 1 Spieltag (120 s) entspricht 6 Stunden echter Arbeit
- Button „Nochmal spielen“
- Mehrmals selbst spielen und Werte in `config.js` anpassen

✅ **Fertig, wenn:** man die Miete fast schafft und sofort noch einmal spielen will.

### 7. Feinschliff (optional)
- Soundeffekte: Flaschenklirren, Automat, Sprechblase
- Titelbildschirm
- Abschlusstext zur Realität des Pfandsammelns mit Link zu einer Hilfsorganisation
- Veröffentlichung auf itch.io oder GitHub Pages

## Hinweise fürs Vibecoden

- In jedem Prompt auf diese Datei verweisen: „Setze Meilenstein 3 aus PLAN.md um.“
- Nach jedem Meilenstein einen funktionierenden Stand verlangen und einen Git-Commit machen.
- Zahlen nur in `config.js`, Texte nur in `texts.js`.
- Sprüche und Ereignistexte selbst schreiben – dort steckt die Sozialkritik.
- Der Humor geht nie auf Kosten des Sammlers, sondern auf Kosten des Systems.
