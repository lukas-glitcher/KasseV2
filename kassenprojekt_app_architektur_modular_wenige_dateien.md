# Architektur-Ziel
- **Modular & übersichtlich**, aber **nicht** in zig Dateien zerlegt.
- Klar getrennt: **UI**, **Business-Logik**, **Datenhaltung**, **Export/Jobs**.
- Läuft lokal auf dem **Raspberry Pi** (Touch), im Browser.

---

# Empfohlene Gesamtstruktur (2-Schichten)
1) **Frontend (SPA im Browser)**
- Zeigt Kasse, Produkte, Warenkorb, Zahlungsdialoge, Einstellungen.
- Ruft Backend per HTTP/JSON auf.

2) **Backend (lokaler Webserver)**
- Speichert Daten (Produkte, Gruppen, Einstellungen, Verkäufe).
- Erzeugt CSV (Download & Auto-Export in Downloads).
- Nimmt Bild-Uploads an (Produktbilder & Twint-QR).

---

# Ordner-/Dateistruktur (kompakt)
```text
pos-app/
  backend/
    server.js          # Startpunkt: Routes + Static Frontend + Uploads
    db.js              # SQLite/Storage Init + einfache Queries
    services.js        # Business-Logik: products/settings/sales/stats
    exportJob.js       # Intervall-CSV Export (Timer), Downloads-Pfad
    config.js          # Pfade/Defaults (Downloads, Uploads, Port)

  frontend/
    index.html         # Shell (Touch-optimiert)
    app.js             # UI-State + Views + API-Calls (1 Datei)
    ui.css             # Styles (größere Buttons, Grid, Dialoge)

  data/
    app.sqlite         # Datenbank (oder JSON falls du willst)

  uploads/
    products/          # Produktbilder
    twint/             # Twint QR

  README.md
```
**Warum so?**
- Frontend bleibt bei **3 Dateien**.
- Backend bleibt bei **5 Dateien** mit klaren Zuständigkeiten.
- Uploads + DB sauber getrennt.

---

# Backend-Module (was ist wo?)
## `server.js`
- Startet HTTP-Server.
- Serviert `frontend/` statisch.
- Definiert REST-Endpunkte.
- Kümmert sich um Upload-Handling (PNG/JPEG) und verweist danach auf `services.js`.

## `db.js`
- Initialisiert DB (Tabellen anlegen, falls fehlen).
- Stellt simple Funktionen bereit: `query()`, `run()`, `transaction()`.

## `services.js` (Kernlogik, bewusst zentral)
Enthält logisch gruppierte Bereiche, aber in **einer** Datei:
- **Settings**: Titel, Spaltenanzahl, Kachelbreite/-höhe, CSV-Intervall, Twint-QR-Pfad
- **Products**: Gruppen CRUD, Produkte CRUD (inkl. Bildpfad)
- **Cart/Sales**: Verkauf abschließen (Bar/Twint/Helfende)
- **Stats**: Verkaufsdaten abrufen, CSV erzeugen, Statistik löschen (mit Confirm-Flag)

## `exportJob.js`
- Startet/stoppt Timer basierend auf Setting „Intervall in Minuten“.
- Schreibt CSV automatisch in **Downloads**.
- Reagiert, wenn Intervall im Setting geändert wird.

## `config.js`
- Pfade/Defaults:
  - Upload-Verzeichnisse
  - Downloads-Ordner (Pi-User)
  - Default-UI-Werte (z. B. 4 Spalten)

---

# Frontend-Aufbau (1 State-Store, wenige Views)
## `app.js`
- Ein zentraler **State**:
  - aktive Produktgruppe
  - Produktliste
  - Warenkorbpositionen + Total
  - Settings (Titel, Grid, etc.)
  - UI-Dialoge (Bar-Zahlung, Twint-QR, Confirm-Dialog)
- „Views“ als Funktionen:
  - `renderHeader()`
  - `renderGroups()`
  - `renderProductsGrid()`
  - `renderCart()`
  - `renderDialogs()`
  - `renderSettings()` (Tabs: Allgemein/Produkte/Statistik)
- Grid:
  - CSS Grid mit `grid-template-columns: repeat(spalten, 1fr)`
  - Kachelgröße via inline style / CSS-Variablen (px Werte aus Settings)
  - **nur vertikales Scrollen** im Produktbereich

---

# REST-API (minimal, aber vollständig)
## Settings
- `GET /api/settings`
- `PUT /api/settings`  (Titel, Spalten, Kachelbreite/-höhe, CSV-Intervall)
- `POST /api/upload/twint` (PNG/JPEG)

## Produktgruppen
- `GET /api/groups`
- `POST /api/groups`
- `DELETE /api/groups/:id`

## Produkte
- `GET /api/products?groupId=...`
- `POST /api/products` (Name, Preis, groupId + Bild)
- `DELETE /api/products/:id`
- `POST /api/upload/product` (PNG/JPEG)

## Verkauf / Statistik
- `POST /api/sales/checkout`  (paymentMethod: cash|twint|helper + items + optional cashReceived)
- `GET /api/stats` (Filter optional)
- `GET /api/stats.csv` (CSV Download)
- `DELETE /api/stats` (löschen + confirm=true)

---

# Datenmodell (DB – schlank)
- `settings` (key, value)
- `groups` (id, name)
- `products` (id, groupId, name, price, imagePath)
- `sales` (id, timestamp, paymentMethod, total, cashReceived, change)
- `sale_items` (saleId, productId, nameSnapshot, priceSnapshot, qty, lineTotal)

**Warum Snapshots?** Preise/Namen ändern sich später → Statistik bleibt trotzdem korrekt.

---

# Kern-Abläufe
## Checkout (Bar/Twint/Helfende)
1) Frontend sendet Warenkorb + Zahlart an `/api/sales/checkout`.
2) Backend schreibt `sales` + `sale_items`.
3) Backend antwortet OK.
4) Frontend leert **immer** den Warenkorb (Regel: nach jedem Abschluss leer).

## Auto-CSV Export
- `exportJob.js` liest Intervall aus Settings.
- Alle X Minuten: CSV generieren und in Downloads ablegen.

## Statistik löschen
- Frontend zeigt Sicherheitsdialog.
- Bei Bestätigung: `DELETE /api/stats?confirm=true`.

---

# Deployment auf Raspberry Pi (einfach)
- Backend startet lokal (z. B. `node backend/server.js`).
- Browser im Kiosk-Modus öffnet `http://localhost:<port>`.
- Daten bleiben lokal (DB + Uploads).

---

# Erweiterungen (optional, ohne Struktur zu sprengen)
- Benutzerrollen/Pin für Einstellungen
- Mehrere Steuersätze
- Offline-Backup / Export-Ordner wählen
- Drucker/Belegdruck (später als extra `printer.js` Service)