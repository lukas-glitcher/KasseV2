# Autostart mit Browser im Kiosk-Modus

Diese Anleitung zeigt, wie Sie die Kasse so einrichten, dass sie beim Booten automatisch startet und Chromium im Fullscreen (Kiosk-Modus) öffnet.

## Option 1: Manueller Start mit Browser

```bash
cd raspberry-pi
chmod +x start-with-browser.sh
bash start-with-browser.sh
```

Das Skript:
- Startet den Server im Hintergrund
- Wartet bis der Server bereit ist
- Öffnet Chromium automatisch im Kiosk-Modus (Fullscreen) auf http://localhost:3000
- Beendet beide Prozesse sauber beim Drücken von Strg+C

## Option 2: Autostart mit systemd (empfohlen)

### Schritt 1: Service-Datei anpassen

Bearbeiten Sie die Datei `kasse.service` und passen Sie die Pfade an:

```bash
nano raspberry-pi/kasse.service
```

**Wichtige Einstellungen anpassen:**
- `User=pi` → Ihr Benutzername (z.B. `pi` oder `raspberry`)
- `WorkingDirectory=/home/pi/KasseV2/raspberry-pi` → Ihr tatsächlicher Projekt-Pfad
- `ExecStart=/home/pi/KasseV2/raspberry-pi/start-with-browser.sh` → Ihr tatsächlicher Pfad zum Skript

### Schritt 2: Service installieren

```bash
# Service-Datei nach systemd kopieren
sudo cp raspberry-pi/kasse.service /etc/systemd/system/

# Berechtigungen setzen
sudo chmod 644 /etc/systemd/system/kasse.service

# Skript ausführbar machen
chmod +x raspberry-pi/start-with-browser.sh

# Systemd neu laden
sudo systemctl daemon-reload
```

### Schritt 3: Service aktivieren und starten

```bash
# Service aktivieren (startet automatisch beim Booten)
sudo systemctl enable kasse.service

# Service jetzt starten (ohne Neustart zu testen)
sudo systemctl start kasse.service
```

### Schritt 4: Status prüfen

```bash
# Status prüfen
sudo systemctl status kasse.service

# Logs in Echtzeit ansehen
sudo journalctl -u kasse.service -f

# Letzte 50 Log-Zeilen
sudo journalctl -u kasse.service -n 50
```

## Option 3: Desktop-Autostart (für Raspberry Pi OS mit Desktop)

Erstellen Sie eine Autostart-Datei für den Desktop:

```bash
# Autostart-Verzeichnis erstellen (falls nicht vorhanden)
mkdir -p ~/.config/autostart

# Autostart-Datei erstellen (PASSEN SIE DEN PFAD AN!)
cat > ~/.config/autostart/kasse.desktop << 'EOF'
[Desktop Entry]
Type=Application
Name=Kasse
Exec=/home/pi/KasseV2/raspberry-pi/start-with-browser.sh
Hidden=false
NoDisplay=false
X-GNOME-Autostart-enabled=true
Comment=Startet Kassenanwendung im Kiosk-Modus
EOF

chmod +x ~/.config/autostart/kasse.desktop
chmod +x /home/pi/KasseV2/raspberry-pi/start-with-browser.sh
```

**WICHTIG:** Passen Sie den Pfad `/home/pi/KasseV2/raspberry-pi/start-with-browser.sh` an Ihren tatsächlichen Pfad an!

## Chromium installieren (falls nicht vorhanden)

```bash
sudo apt update
sudo apt install -y chromium-browser
```

Oder für neuere Versionen:

```bash
sudo apt install -y chromium
```

## Service verwalten

```bash
# Service starten
sudo systemctl start kasse.service

# Service stoppen
sudo systemctl stop kasse.service

# Service neu starten
sudo systemctl restart kasse.service

# Service-Status prüfen
sudo systemctl status kasse.service

# Autostart deaktivieren (aber Service bleibt installiert)
sudo systemctl disable kasse.service

# Service komplett entfernen
sudo systemctl disable kasse.service
sudo systemctl stop kasse.service
sudo rm /etc/systemd/system/kasse.service
sudo systemctl daemon-reload
```

## Troubleshooting

### Problem: Browser öffnet sich nicht

1. Prüfen Sie ob Chromium installiert ist:
   ```bash
   which chromium-browser
   which chromium
   ```

2. Prüfen Sie ob der Server läuft:
   ```bash
   curl http://localhost:3000
   ```

3. Prüfen Sie die Logs:
   ```bash
   sudo journalctl -u kasse.service -n 100
   ```

### Problem: Browser öffnet sich, aber nicht im Fullscreen

1. Prüfen Sie ob DISPLAY gesetzt ist (für systemd):
   ```bash
   # In der Service-Datei sollte stehen:
   Environment="DISPLAY=:0"
   ```

2. Prüfen Sie ob grafische Oberfläche läuft:
   ```bash
   echo $DISPLAY
   ```

### Problem: Service startet nicht beim Booten

1. Prüfen Sie ob Service aktiviert ist:
   ```bash
   sudo systemctl is-enabled kasse.service
   ```

2. Prüfen Sie ob `graphical.target` erreichbar ist:
   ```bash
   systemctl get-default
   ```

3. Aktivieren Sie grafisches Target falls nötig:
   ```bash
   sudo systemctl set-default graphical.target
   ```

## Hinweis

Die `kasse.service` startet automatisch Server UND Browser im Kiosk-Modus (Fullscreen). 
Einfach die Datei ersetzen und Service neu laden!

