#!/bin/bash
# Startet Server und öffnet Chromium im Kiosk-Modus

cd "$(dirname "$0")" || exit 1

echo "=========================================="
echo "  Kassenanwendung V2 - Start mit Browser"
echo "=========================================="
echo ""

# Node.js prüfen
if ! command -v node >/dev/null 2>&1; then
    echo "FEHLER: Node.js nicht gefunden!"
    exit 1
fi

# Chromium prüfen
CHROMIUM_CMD=""
if command -v chromium-browser >/dev/null 2>&1; then
    CHROMIUM_CMD="chromium-browser"
elif command -v chromium >/dev/null 2>&1; then
    CHROMIUM_CMD="chromium"
else
    echo "FEHLER: Chromium nicht gefunden!"
    echo "Installieren Sie Chromium:"
    echo "  sudo apt update"
    echo "  sudo apt install -y chromium-browser"
    exit 1
fi

echo "Chromium gefunden: $CHROMIUM_CMD"
echo ""

# package.json prüfen
if [ ! -f "package.json" ]; then
    echo "FEHLER: package.json nicht gefunden!"
    exit 1
fi

# node_modules prüfen
if [ ! -d "node_modules" ]; then
    echo "Abhängigkeiten werden installiert..."
    npm install || exit 1
fi

# Verzeichnisse erstellen
mkdir -p uploads/products uploads/twint uploads/logo data

# Server-Datei prüfen
if [ ! -f "backend/server.js" ]; then
    echo "FEHLER: backend/server.js nicht gefunden!"
    exit 1
fi

echo "Starte Server im Hintergrund..."
# Server im Hintergrund starten
node backend/server.js &
SERVER_PID=$!

echo "Server gestartet (PID: $SERVER_PID)"
echo "Warte 5 Sekunden bis Server bereit ist..."
sleep 5

# Prüfe ob Server noch läuft
if ! kill -0 $SERVER_PID 2>/dev/null; then
    echo "FEHLER: Server konnte nicht gestartet werden!"
    exit 1
fi

# Prüfe ob Server wirklich auf Port 3000 antwortet
MAX_RETRIES=10
RETRY_COUNT=0
SERVER_READY=0

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    if curl -s http://localhost:3000 >/dev/null 2>&1; then
        SERVER_READY=1
        break
    fi
    RETRY_COUNT=$((RETRY_COUNT + 1))
    echo "Warte auf Server... ($RETRY_COUNT/$MAX_RETRIES)"
    sleep 1
done

if [ $SERVER_READY -eq 0 ]; then
    echo "WARNUNG: Server antwortet nicht, starte Browser trotzdem..."
fi

# Alte Chromium-Prozesse beenden (falls vorhanden)
echo "Beende alte Chromium-Instanzen..."
pkill -f "chromium.*localhost:3000" 2>/dev/null
sleep 1

echo "Starte Chromium im Kiosk-Modus (Fullscreen)..."
# Chromium im Kiosk-Modus starten
$CHROMIUM_CMD --kiosk \
    --noerrdialogs \
    --disable-infobars \
    --disable-session-crashed-bubble \
    --disable-restore-session-state \
    --disable-features=TranslateUI \
    --autoplay-policy=no-user-gesture-required \
    --start-fullscreen \
    http://localhost:3000 >/dev/null 2>&1 &

BROWSER_PID=$!
echo "Chromium gestartet (PID: $BROWSER_PID)"
echo ""
echo "=========================================="
echo "  Browser läuft im Fullscreen (Kiosk-Modus)"
echo "  URL: http://localhost:3000"
echo "=========================================="
echo ""
echo "Zum Beenden: Drücken Sie Strg+C"
echo ""

# Cleanup-Funktion wenn Skript beendet wird
cleanup() {
    echo ""
    echo "Beende Anwendung..."
    kill $SERVER_PID 2>/dev/null
    sleep 1
    kill $BROWSER_PID 2>/dev/null
    pkill -f "chromium.*localhost:3000" 2>/dev/null
    pkill -f "node.*backend/server.js" 2>/dev/null
    echo "Anwendung beendet."
    exit 0
}

# Signal-Handler für sauberes Beenden
trap cleanup SIGINT SIGTERM EXIT

# Auf Server warten (bleibt aktiv bis Strg+C oder Server beendet wird)
wait $SERVER_PID
cleanup

