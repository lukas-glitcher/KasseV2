#!/bin/bash
# Start-Skript für Kassenanwendung auf Raspberry Pi

cd "$(dirname "$0")" || exit 1

echo "=========================================="
echo "  Kassenanwendung V2 - Raspberry Pi"
echo "=========================================="
echo ""
echo "Verzeichnis: $(pwd)"
echo ""

# Node.js prüfen
if ! command -v node >/dev/null 2>&1; then
    echo "FEHLER: Node.js nicht gefunden!"
    echo ""
    echo "Installieren Sie Node.js:"
    echo "  sudo apt update"
    echo "  sudo apt install -y nodejs npm"
    echo ""
    echo "ODER führen Sie aus:"
    echo "  bash setup-complete.sh"
    exit 1
fi

echo "Node.js: $(node -v)"
echo ""

# package.json prüfen
if [ ! -f "package.json" ]; then
    echo "FEHLER: package.json nicht gefunden!"
    exit 1
fi

# node_modules prüfen
if [ ! -d "node_modules" ]; then
    echo "Abhängigkeiten werden installiert..."
    echo "Falls sqlite3 Probleme auftreten, führen Sie aus:"
    echo "  bash fix-sqlite.sh"
    echo ""
    npm install || exit 1
fi

# Verzeichnisse erstellen
mkdir -p uploads/products uploads/twint uploads/logo data

# Server-Datei prüfen
if [ ! -f "backend/server.js" ]; then
    echo "FEHLER: backend/server.js nicht gefunden!"
    exit 1
fi

echo "Starte Server auf http://localhost:3000"
echo "Zum Beenden: Ctrl+C"
echo ""

# Server starten
node backend/server.js

