# Kassenanwendung V2

Webbasiertes Kassensystem für Raspberry Pi mit Touch-Display. Die Anwendung ist touch-optimiert und bietet eine vollständige POS-Funktionalität mit Produktverwaltung, Warenkorb, Zahlungsabwicklung und Statistik.

## Technologie-Stack

- **Backend**: Node.js mit Express.js
- **Datenbank**: SQLite
- **Frontend**: Vanilla JavaScript mit Web Components
- **Styling**: CSS3 mit Touch-Optimierung

## Features

- ✅ Produktgruppen und Produkte verwalten (erstellen, bearbeiten, löschen)
- ✅ Produktbilder hochladen
- ✅ Logo-Upload für individuelles Branding
- ✅ Touch-optimierte Produktkacheln (konfigurierbare Größe und Spalten)
- ✅ Warenkorb-Funktionalität
- ✅ Zahlungsarten: Bar, Twint, Helfende
- ✅ Zahlungsdialoge mit Bestätigung (inkl. Rückgeldberechnung bei Barzahlung)
- ✅ Statistik direkt in der Datenbank
- ✅ CSV-Export der Statistik (mit Filter-Möglichkeiten)
- ✅ Twint-QR-Code Upload
- ✅ Einstellungen (Titel, UI-Konfiguration)

## Installation

1. Dependencies installieren:
```bash
npm install
```

2. Server starten:
```bash
npm start
```

Für Development mit Auto-Restart:
```bash
npm run dev
```

3. Browser öffnen:
```
http://localhost:3000
```

## Projektstruktur

```
KasseV2/
├── backend/
│   ├── server.js          # Express Server
│   ├── db.js              # SQLite Datenbank
│   ├── services.js        # Business-Logik
│   └── config.js          # Konfiguration
├── frontend/
│   ├── index.html         # Haupt-HTML
│   ├── app.js             # State-Management
│   ├── components/        # Web Components
│   └── styles/
│       └── main.css        # Styles
├── data/
│   └── app.sqlite         # SQLite Datenbank
└── uploads/
    ├── products/          # Produktbilder
    ├── twint/             # Twint QR-Code
    └── logo/              # Logo-Datei
```

## Verwendung

### Erste Schritte

1. **Produktgruppen erstellen**: Einstellungen → Produkte → Gruppe hinzufügen
2. **Produkte hinzufügen**: Einstellungen → Produkte → Produkt hinzufügen
3. **Logo hochladen**: Einstellungen → Allgemein → Logo hochladen (optional)
4. **Twint-QR hochladen**: Einstellungen → Allgemein → Twint-QR-Code hochladen
5. **UI anpassen**: Einstellungen → Allgemein → Spalten, Kachelgröße

### Verkauf durchführen

1. Produktgruppe auswählen
2. Produkt auf Kachel klicken (wird zum Warenkorb hinzugefügt)
3. Zahlungsart wählen (Bar/Twint/Helfende)
4. Im Dialog bestätigen oder abbrechen
5. Nach Bestätigung wird Warenkorb automatisch geleert

### Statistik

- Alle Verkäufe werden automatisch in der Datenbank gespeichert
- Statistik anzeigen: Einstellungen → Statistik
- Statistik exportieren: Einstellungen → Statistik → CSV exportieren (mit optionalen Filtern: Datum, Zahlungsart)
- Statistik löschen: Einstellungen → Statistik → Statistik löschen (mit Bestätigung)

## API-Endpunkte

### Settings
- `GET /api/settings` - Einstellungen abrufen
- `PUT /api/settings` - Einstellungen aktualisieren

### Gruppen
- `GET /api/groups` - Alle Gruppen
- `POST /api/groups` - Gruppe erstellen
- `DELETE /api/groups/:id` - Gruppe löschen

### Produkte
- `GET /api/products?groupId=...` - Produkte abrufen
- `POST /api/products` - Produkt erstellen
- `PUT /api/products/:id` - Produkt bearbeiten
- `DELETE /api/products/:id` - Produkt löschen

### Uploads
- `POST /api/upload/product` - Produktbild hochladen
- `POST /api/upload/twint` - Twint-QR hochladen
- `POST /api/upload/logo` - Logo hochladen

### Verkäufe
- `POST /api/sales/checkout` - Verkauf abschließen

### Statistik
- `GET /api/stats` - Statistik abrufen (optional: `?startDate=...&endDate=...&paymentMethod=...`)
- `GET /api/stats/export` - Statistik als CSV exportieren (optional: `?startDate=...&endDate=...&paymentMethod=...`)
- `DELETE /api/stats?confirm=true` - Statistik löschen

## Datenbank-Schema

- **settings**: Key-Value Store für Einstellungen
- **groups**: Produktgruppen
- **products**: Produkte mit Bildpfad
- **sales**: Verkäufe mit Zahlungsart
- **sale_items**: Verkaufspositionen (mit Snapshots für korrekte Statistik)

## Touch-Optimierung

- Große Buttons (min. 44px Höhe)
- Klare Kontraste
- Minimale Interaktionen
- Responsive Layout
- Nur vertikales Scrollen im Produktbereich

## Deployment auf Raspberry Pi

1. Node.js installieren
2. Projekt auf Pi kopieren
3. `npm install` ausführen
4. `npm start` ausführen
5. Browser im Kiosk-Modus öffnen: `http://localhost:3000`

## Lizenz

ISC

