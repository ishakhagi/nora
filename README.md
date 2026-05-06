# nora

nora ist eine minimale Desktop-App zum Diktieren, Transkribieren und automatischen Einfügen von Text. Die App nimmt Audio über das Mikrofon auf, transkribiert es mit OpenAI, verbessert Rechtschreibung, Grammatik, Formatierung und Stil und kopiert den finalen Text automatisch in die Zwischenablage. Optional kann nora den Text direkt in die zuvor aktive App einfügen.

## Features

- Minimaler Recorder mit Mikrofon-Button, Timer und animierter Lautstärkeanzeige.
- Globaler Shortcut `Ctrl+U` zum öffnen der App und Starten der Aufnahme.
- Erneutes Drücken von `Ctrl+U` stoppt die Aufnahme.
- OpenAI-Transkription über die OpenAI SDK.
- Zweiter OpenAI-Schritt zur Textverbesserung: Rechtschreibung, Grammatik, Satzzeichen, Absätze und Formatierung.
- Automatische Erkennung von Zieltypen wie E-Mail, WhatsApp, Slack, Notiz, Liste oder Stichpunkte.
- Gesprochene Bearbeitungsbefehle wie "letzten Satz entfernen" oder "mach daraus Stichpunkte".
- Automatisches Kopieren des finalen Texts in die Zwischenablage.
- Optionales Auto-Paste in die App, die vor nora aktiv war.
- Lokale Historie der letzten Transkriptionen.
- Eigene History-Seite mit Kopieren per Klick.
- Einstellungen für Schreibstil, Automation, Sprachbefehle, Wörterbuch und API-Key.
- Benutzerdefiniertes Wörterbuch für Namen, Marken, Produkte, Fachbegriffe und Abkürzungen.
- Eigener OpenAI API-Key kann lokal verschlüsselt gespeichert werden.
- Lokale Speicherung von Einstellungen und Verlauf.

## Tech Stack

- Electron
- React
- TypeScript
- Vite
- Tailwind CSS
- OpenAI SDK
- lucide-react Icons

## Voraussetzungen

- Node.js
- npm
- OpenAI API-Key
- Mikrofonzugriff für Electron/nora

Für Auto-Paste unter macOS wird zusätzlich Zugriff auf Bedienungshilfen benötigt. macOS fragt beim ersten Verwenden nach der Berechtigung. Falls das Einfügen nicht funktioniert, prüfe:

```text
Systemeinstellungen > Datenschutz & Sicherheit > Bedienungshilfen
```

und erlaube dort nora bzw. Electron.

## Installation

```bash
npm install
```

## OpenAI konfigurieren

Du kannst den API-Key entweder als Umgebungsvariable setzen:

```bash
export OPENAI_API_KEY="sk-..."
```

oder in der App unter:

```text
Einstellungen > API
```

einen eigenen Key speichern. Der in der App gespeicherte Key hat Vorrang vor `OPENAI_API_KEY`.

Optionale Umgebungsvariablen:

```bash
export OPENAI_BASE_URL="https://api.openai.com/v1"
export OPENAI_TRANSCRIPTION_MODEL="gpt-4o-mini-transcribe"
export OPENAI_REFINEMENT_MODEL="gpt-5.2"
```

Wenn `OPENAI_REFINEMENT_MODEL` nicht gesetzt ist, nutzt die App alternativ `OPENAI_TEXT_MODEL`. Wenn beides fehlt, wird `gpt-5.2` verwendet.

## Lokal starten

Development-Modus:

```bash
npm run dev
```

Dieser Befehl startet Vite auf `127.0.0.1:5173`, baut den Electron-Main-Prozess und öffnet die App.

Produktionsnah starten:

```bash
npm start
```

Dieser Befehl führt zürst den Build aus und startet danach Electron mit den gebauten Dateien.

## Build

TypeScript prüfen:

```bash
npm run typecheck
```

Electron-Main-Prozess baün:

```bash
npm run build:electron
```

Kompletten Build ausführen:

```bash
npm run build
```

Der Build erzeugt:

```text
dist/           Renderer-Build
dist-electron/  Electron-Main- und Preload-Build
```

Hinweis: Dieses Projekt erzeugt aktüll keinen installierbaren `.dmg`-, `.app`- oder `.exe`-Installer. `npm run build` baut die App-Dateien, und `npm start` startet sie lokal mit Electron.

## Bedienung

1. `Ctrl+U` drücken, um nora zu öffnen und die Aufnahme zu starten.
2. Sprechen.
3. `Ctrl+U` erneut drücken oder den Stop-Button klicken.
4. nora transkribiert die Aufnahme, verbessert den Text und kopiert ihn in die Zwischenablage.
5. Wenn Auto-Paste aktiviert ist, wird der Text direkt in die vorher aktive App eingefügt.

Der Recorder zeigt während der Aufnahme:

- Mikrofonstatus
- Aufnahmezeit
- Lautstärkeanimation
- Status der Transkription

## Einstellungen

Die Einstellungen sind über das Settings-Icon im Recorder erreichbar.

### Text

Hier kann der Stil der Textverbesserung gewählt werden:

- Default
- Professionell
- Freundlich
- Kreativ
- Locker
- Jugendlich
- Kurz & klar

Bei `Default` entscheidet nora anhand des Inhalts, welcher Stil und welches Format sinnvoll ist.

### Automation

Hier kann Auto-Paste aktiviert werden. Wenn diese Option aktiv ist, merkt sich nora beim Start per Shortcut die zuvor aktive App und fügt den fertigen Text nach der Transkription dort ein.

### Wörterbuch

Das Wörterbuch bevorzugt bestimmte Schreibweisen. Das ist hilfreich für:

- Personennamen
- Firmennamen
- Produktnamen
- Fachbegriffe
- Abkürzungen

Begriffe können zeilenweise oder komma-getrennt eingetragen werden.

### Befehle

Sprachbefehle können als Bearbeitungsanweisungen interpretiert werden. Beispiele:

- "den letzten Satz entfernen"
- "streiche das"
- "mach daraus Stichpunkte"
- "formuliere das als E-Mail"

### API

Hier kann ein eigener OpenAI API-Key gespeichert oder entfernt werden. Der Key wird mit Electron `safeStorage` lokal verschlüsselt gespeichert.

## Lokale Daten

nora speichert Daten lokal im Electron-User-Data-Verzeichnis.

Unter macOS liegt das typischerweise hier:

```text
~/Library/Application Support/nora/
```

Wichtige Dateien:

```text
settings.json
transcription-history.json
```

`settings.json` enthält App-Einstellungen, Wörterbuchbegriffe und den verschlüsselten API-Key, falls einer in der App gespeichert wurde.

`transcription-history.json` enthält die letzten gespeicherten Transkriptionen.

## Projektstruktur

```text
assets/
  icon-logo.png        App-/Fenster-/Dock-Icon
  logo-white.png       Logo für die Recorder-Leiste

electron/
  main.ts              Electron-App, Fenster, Shortcut, App-Icon
  preload.ts           Sichere Bridge zwischen Renderer und Main
  ipc/
    register-handlers.ts
  services/
    auto-paste.service.ts
    history.service.ts
    openai-client.ts
    settings.service.ts
    text-refinement.service.ts
    transcription.service.ts

shared/
  ipc.ts               Gemeinsame IPC-Typen und Kanalnamen

src/
  App.tsx              Routing und globaler Shortcut-Handler
  screens/
    ChatScreen/
    HistoryScreen/
    SettingsScreen/
  components/
  lib/
  styles.css
```

## Wichtige Implementierungsdetails

Renderer-Code greift nicht direkt auf Node- oder Electron-APIs zu. Stattdessen stellt `electron/preload.ts` eine typisierte `window.backend` API bereit. Diese ruft über IPC Services im Electron-Main-Prozess auf.

Die App nutzt `HashRouter`, damit Routing auch im gebauten Electron-`file://`-Kontext funktioniert.

Auto-Paste ist aktüll macOS-spezifisch implementiert. Es nutzt AppleScript und macOS Bedienungshilfen, um die zuvor aktive App wieder zu fokussieren und `Cmd+V` auszuführen.

## Assets

Die App nutzt die Dateien im Root-Ordner `assets/`:

- `icon-logo.png` für Fenster- und Dock-Icon
- `logo-white.png` für die schwarze Recorder-Leiste

Nach änderungen am App-Icon muss nora neu gestartet werden. Je nach macOS-Cache kann es nötig sein, die App bzw. Electron komplett zu beenden und erneut zu starten.
