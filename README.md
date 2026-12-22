# Der Flaschensammler

Kleine sozialkritische Browserspiele über Pfand, Miete und Würde. Die Kritik steckt in Regeln, Ereignissen und Zahlen. Der Humor geht nie auf Kosten des Sammlers, sondern auf Kosten des Systems.

## Die Spiele

### Spiel 1: Knapp daneben

![Spielfeld mit Bahnhof, Park, Wohnstraße und Supermarkt](spiel1/screenshot.png)

Fünf Tage lang Flaschen sammeln, am Freitag sind 45 € Miete fällig. Jeden Abend entscheidest du, worauf du verzichtest. Passanten, Polizist, Sicherheitsdienst und eine Supermarkt-Mitarbeiterin machen es dir schwer, ein paar Leute helfen.

Dauer: etwa 7 Minuten

| | Computer | Handy |
|---|---|---|
| Gehen | WASD oder Pfeiltasten | Finger auflegen und ziehen |
| Suchen, abgeben | Leertaste | Knopf rechts unten |

### Spiel 2: Unersetzlich

![Büro mit Antrag, Regeln und Entscheidungsvorschlag einer KI](spiel2/screenshot.png)

Die Vorgeschichte: ein guter Job bei einer Versicherung, ein kaputter Rücken und eine KI, die alles von dir lernt.

Dauer: etwa 3 Minuten

| | Computer | Handy |
|---|---|---|
| Ablehnen, genehmigen | ← und → (oder A und D) | Knöpfe |
| Aufstehen, hinsetzen | Leertaste | Knopf |

## Starten

`index.html` im Browser öffnen. Es gibt keine Abhängigkeiten und keinen Build-Schritt.

Alternativ mit einem lokalen Server, danach http://localhost:8000 öffnen:

```bash
python3 -m http.server 8000
```

## Aufbau

```
index.html, style.css   Übersicht aller Spiele
spiel1/                 Knapp daneben (Canvas)
spiel2/                 Unersetzlich (HTML)
```

Jedes Spiel ist eigenständig. In beiden gilt:

- `config.js` enthält die Zahlen fürs Balancing.
- `texts.js` enthält die Texte.
- `game.js` steuert den Ablauf, `ui.js` die Anzeige.

Spiel 1 hat zusätzlich `map.js` (Positionen), `entities.js` (Verhalten der Figuren), `figures.js` und `scenery.js` (Grafik) sowie `chat.js` (Verlauf der Bemerkungen).

## Neues Spiel hinzufügen

1. Ordner `spielN/` mit `index.html` und `screenshot.png` anlegen.
2. In der `index.html` der Übersicht einen `<article>`-Block kopieren und anpassen.
