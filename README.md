# Meine Fotobücher

Eine private, deutschsprachige Fotoalbum-Web-App. Sie ist als Progressive Web App (PWA) aufgebaut und kann über GitHub Pages veröffentlicht und auf dem iPhone zum Home-Bildschirm hinzugefügt werden.

## Funktionen

- Fotobücher/Ordner erstellen
- Fotos aus der Mediathek auswählen (mehrere auf einmal)
- Kamera-Auswahl auf unterstützten Mobilgeräten
- Fotos als Raster ansehen und einzeln groß öffnen
- Vor/zurück blättern, Bildbeschreibung speichern und Foto löschen
- Fotobücher umbenennen oder samt Fotos löschen
- Offline-Grundfunktion durch Service Worker

## Veröffentlichung über GitHub Pages

1. Melde dich bei GitHub an und erstelle ein **neues Repository** (z. B. `meine-fotobuecher`).
2. Lade alle Dateien aus diesem Ordner in das Hauptverzeichnis des Repositorys hoch. Wichtig: `index.html` muss direkt im Hauptverzeichnis liegen.
3. Öffne im Repository **Settings → Pages**.
4. Bei **Build and deployment** wähle **Deploy from a branch**.
5. Wähle Branch **main** und Ordner **/(root)** und speichere.
6. Warte, bis GitHub Pages die Website veröffentlicht hat. Die Adresse wird in den Pages-Einstellungen angezeigt.

## Auf dem iPhone installieren

1. Öffne die veröffentlichte GitHub-Pages-Adresse in **Safari**.
2. Tippe auf **Teilen**.
3. Wähle **Zum Home-Bildschirm** und bestätige.
4. Starte die App über das neue Symbol.

## Speicherung und Privatsphäre – bitte beachten

- Die Fotos werden in **IndexedDB im Browser auf diesem Gerät** gespeichert. Sie werden durch diese App nicht an GitHub hochgeladen.
- GitHub Pages hostet nur die App-Dateien (HTML, CSS, JavaScript und Symbol).
- Browserdaten löschen, Website-Daten entfernen oder das Gerät verlieren kann die lokalen Fotos unwiederbringlich löschen.
- Es gibt in dieser ersten Version **keine iCloud-Synchronisierung und keine automatische Sicherung**. Export/Backup sollte ergänzt werden, bevor du dich ausschließlich auf die App verlässt.
- Wer die GitHub-Seite kennt, kann die App-Dateien aufrufen. Die Fotoinhalte bleiben lokal im Browser; es gibt derzeit keine Anmeldung oder Passwortsperre.
- Die Kamera-Schaltfläche nutzt die Dateiauswahl des Browsers mit Kamera-Hinweis. Das konkrete Verhalten hängt von iPhone, Browser und Berechtigungen ab.

## Technische Hinweise

- Benötigt einen aktuellen Browser mit IndexedDB.
- Für Service Worker und PWA-Funktionen ist HTTPS erforderlich; GitHub Pages stellt HTTPS bereit.
- Die Schrift wird von Google Fonts geladen, wenn eine Internetverbindung besteht. Die App-Funktionen selbst benötigen danach keine Verbindung, sobald sie gecacht wurden.
- Diese App ist eine Web-App, keine native iOS-App aus dem App Store.

## Dateien

- `index.html` – Seitenstruktur und Dialoge
- `styles.css` – Gestaltung und responsive Layout
- `app.js` – Fotobücher, Fotoverwaltung und lokale Datenbank
- `manifest.webmanifest` – PWA-Einstellungen
- `service-worker.js` – Offline-Caching
- `icon.svg` – App-Symbol
