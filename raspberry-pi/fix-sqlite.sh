#!/bin/bash
# Fix für sqlite3 auf Raspberry Pi
# Behebt err_dlopen_failed Fehler

echo "=========================================="
echo "  Fix für sqlite3 (err_dlopen_failed)"
echo "  Raspberry Pi Version"
echo "=========================================="
echo ""

cd "$(dirname "$0")" || exit 1

echo "Verzeichnis: $(pwd)"
echo ""

# Prüfe ob Node.js installiert ist
if ! command -v node >/dev/null 2>&1; then
    echo "FEHLER: Node.js nicht gefunden!"
    echo "Installieren Sie Node.js zuerst:"
    echo "  sudo apt update"
    echo "  sudo apt install -y nodejs npm"
    exit 1
fi

echo "Node.js gefunden: $(node -v)"
echo ""

# Build-Tools installieren (wichtig für native Module!)
echo "Installiere Build-Tools für native Module..."
if [ "$EUID" -ne 0 ]; then 
    echo "Benötigt sudo-Rechte für Build-Tools..."
    sudo apt update
    sudo apt install -y build-essential python3
else
    apt update
    apt install -y build-essential python3
fi

echo ""
echo "Build-Tools installiert"
echo ""

# node_modules entfernen falls vorhanden
if [ -d "node_modules" ]; then
    echo "Entferne alte node_modules..."
    rm -rf node_modules
    echo "✓ Entfernt"
    echo ""
fi

# package-lock.json entfernen falls vorhanden
if [ -f "package-lock.json" ]; then
    echo "Entferne package-lock.json..."
    rm -f package-lock.json
    echo "✓ Entfernt"
    echo ""
fi

# npm cache leeren
echo "Leere npm Cache..."
npm cache clean --force 2>/dev/null || true
echo "✓ Cache geleert"
echo ""

# sqlite3 neu installieren und bauen
echo "Installiere sqlite3 (wird für Raspberry Pi neu kompiliert)..."
echo "Dies kann einige Minuten dauern..."
echo ""

npm install sqlite3 --build-from-source

if [ $? -ne 0 ]; then
    echo ""
    echo "FEHLER: sqlite3 Installation fehlgeschlagen!"
    echo ""
    echo "Versuche alternative Installation..."
    echo ""
    
    # Alternative: Alle Module neu installieren
    echo "Installiere alle Abhängigkeiten neu..."
    npm install --build-from-source
    
    if [ $? -ne 0 ]; then
        echo ""
        echo "FEHLER: Installation fehlgeschlagen!"
        echo ""
        echo "Versuchen Sie manuell:"
        echo "  1. sudo apt install -y build-essential python3"
        echo "  2. npm rebuild sqlite3"
        echo "  3. Oder: npm install sqlite3@5.1.6 --build-from-source"
        exit 1
    fi
fi

echo ""
echo "=========================================="
echo "  sqlite3 Fix abgeschlossen!"
echo "=========================================="
echo ""
echo "Sie können die Kasse jetzt starten mit:"
echo "  bash start.sh"
echo "ODER:"
echo "  node backend/server.js"
echo ""

