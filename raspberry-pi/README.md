# Kassenanwendung V2 - Raspberry Pi Version

Webbasiertes Kassensystem für Raspberry Pi mit Touch-Display. Diese Version ist speziell für Raspberry Pi optimiert und behebt bekannte Probleme mit sqlite3 auf ARM-Architektur.

## Schnellstart

### 1. Komplettes Setup (empfohlen für erste Installation)

```bash
bash setup-complete.sh
```

Dieses Skript:
- Installiert Node.js (falls nicht vorhanden)
- Installiert Build-Tools für native Module
- Installiert alle Abhängigkeiten
- Behebt sqlite3 Probleme automatisch

### 2. Nur sqlite3 Fix (falls bereits installiert)

```bash
bash fix-sqlite.sh
```

### 3. Kasse starten

```bash
bash start.sh
```

ODER direkt:
```bash
node backend/server.js
```

Die Kasse läuft dann auf: **http://localhost:3000**

## Installation auf Raspberry Pi

### Schritt 1: System vorbereiten

```bash
# System aktualisieren
sudo apt update

# Node.js installieren (falls nicht vorhanden)
sudo apt install -y nodejs npm

# Build-Tools installieren (WICHTIG für sqlite3!)
sudo apt install -y build-essential python3
```

### Schritt 2: Projekt vorbereiten

```bash
# Ins Projektverzeichnis wechseln
cd raspberry-pi

# Alte Installationen entfernen (falls vorhanden)
rm -rf node_modules package-lock.json

# Abhängigkeiten installieren (sqlite3 wird neu kompiliert)
npm install
```

**WICHTIG**: Die Installation kann einige Minuten dauern, da sqlite3 für Raspberry Pi (ARM) neu kompiliert werden muss.

### Schritt 3: Bei Problemen mit sqlite3

Falls der Fehler `err_dlopen_failed` auftritt:

```bash
# Fix-Skript ausführen
bash fix-sqlite.sh

# ODER manuell:
npm rebuild sqlite3
npm install sqlite3 --build-from-source
```

## Start-Skripte

- **`setup-complete.sh`** - Komplettes Setup (empfohlen für erste Installation)
- **`fix-sqlite.sh`** - Behebt sqlite3 Probleme
- **`start.sh`** - Startet nur den Server (ohne Browser)
- **`start-with-browser.sh`** - Startet Server UND öffnet Chromium im Kiosk-Modus (Fullscreen) ✨ **NEU**

### Mit Browser im Kiosk-Modus starten:

```bash
chmod +x start-with-browser.sh
bash start-with-browser.sh
```

Dieses Skript:
- Startet den Server automatisch
- Öffnet Chromium im Fullscreen (Kiosk-Modus) auf http://localhost:3000
- Beendet alles sauber beim Drücken von Strg+C

### Nur Server starten (ohne Browser):

```bash
bash start.sh
```

## Systemd Service (automatischer Start beim Booten)

Die `kasse.service` startet Server UND öffnet Browser automatisch im Kiosk-Modus (Fullscreen):

1. Service-Datei kopieren und anpassen:
```bash
sudo cp kasse.service /etc/systemd/system/
sudo nano /etc/systemd/system/kasse.service
```

2. Pfade in der Service-Datei anpassen:
- `WorkingDirectory`: Pfad zu Ihrem Projekt (z.B. `/home/pi/KasseV2/raspberry-pi`)
- `User`: Ihr Benutzername (z.B. `pi`)
- `ExecStart`: Pfad zum start-with-browser.sh Skript

3. Skript ausführbar machen:
```bash
chmod +x start-with-browser.sh
```

4. Service aktivieren und starten:
```bash
sudo systemctl daemon-reload
sudo systemctl enable kasse.service
sudo systemctl start kasse.service
```

5. Status prüfen:
```bash
sudo systemctl status kasse.service
```

**Siehe auch:** `AUTOSTART-ANLEITUNG.md` für detaillierte Anweisungen!

## Unterschiede zur Windows-Version

Diese Raspberry Pi Version enthält:
- ✅ Optimierte Start-Skripte für Linux
- ✅ Automatische sqlite3 Fix-Funktion
- ✅ Systemd Service-Konfiguration
- ✅ Build-Skripte für native Module
- ✅ Optimierte Installation für ARM-Architektur
- ✅ **Browser-Autostart im Kiosk-Modus (Fullscreen)** ✨ **NEU**

Die Windows-Version im Hauptverzeichnis bleibt unverändert und funktioniert weiterhin normal.

## Fehlerbehebung

### Problem: "node nicht gefunden"
```bash
sudo apt update
sudo apt install -y nodejs npm
```

### Problem: "err_dlopen_failed"
```bash
bash fix-sqlite.sh
```

### Problem: Build-Tools fehlen
```bash
sudo apt install -y build-essential python3
```

### Problem: Port 3000 bereits belegt
```bash
# Anderen Prozess finden
sudo lsof -i :3000

# Oder Port in backend/config.js ändern
```

## Technische Details

- **Node.js**: Version 18.x oder höher empfohlen
- **Architektur**: ARM (Raspberry Pi)
- **Port**: 3000 (konfigurierbar in backend/config.js)
- **Datenbank**: SQLite (wird automatisch erstellt)

## Support

Bei Problemen:
1. Prüfen Sie die Logs: `sudo journalctl -u kasse.service -f` (bei systemd)
2. Führen Sie das Debug-Skript aus: `bash setup-complete.sh`
3. Prüfen Sie die Berechtigungen: `ls -la`
4. Prüfen Sie ob Chromium installiert ist: `which chromium-browser`

