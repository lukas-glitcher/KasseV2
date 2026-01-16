#!/bin/bash
# Komplettes Setup für Raspberry Pi
# Installiert alles und behebt sqlite3 Probleme

echo "=========================================="
echo "  Komplettes Setup für Kassenanwendung"
echo "  Raspberry Pi Version"
echo "=========================================="
echo ""

cd "$(dirname "$0")" || exit 1

echo "Verzeichnis: $(pwd)"
echo ""

# Schritt 1: Node.js prüfen/installieren
echo "Schritt 1: Prüfe Node.js..."
if ! command -v node >/dev/null 2>&1; then
    echo "Node.js nicht gefunden. Installiere..."
    sudo apt update
    sudo apt install -y nodejs npm
    if ! command -v node >/dev/null 2>&1; then
        echo "FEHLER: Node.js Installation fehlgeschlagen!"
        exit 1
    fi
fi

echo "✓ Node.js gefunden: $(node -v)"
echo ""

# Schritt 2: Build-Tools installieren
echo "Schritt 2: Installiere Build-Tools (für sqlite3)..."
sudo apt update
sudo apt install -y build-essential python3
echo "✓ Build-Tools installiert"
echo ""

# Schritt 3: Alte Installationen entfernen
echo "Schritt 3: Entferne alte Installationen..."
if [ -d "node_modules" ]; then
    rm -rf node_modules
    echo "✓ node_modules entfernt"
fi
if [ -f "package-lock.json" ]; then
    rm -f package-lock.json
    echo "✓ package-lock.json entfernt"
fi
npm cache clean --force 2>/dev/null || true
echo "✓ npm Cache geleert"
echo ""

# Schritt 4: Abhängigkeiten installieren
echo "Schritt 4: Installiere Abhängigkeiten..."
echo "Dies kann einige Minuten dauern (sqlite3 wird kompiliert)..."
echo ""

npm install

if [ $? -ne 0 ]; then
    echo ""
    echo "FEHLER: Installation fehlgeschlagen!"
    echo ""
    echo "Versuche sqlite3 separat neu zu bauen..."
    npm install sqlite3 --build-from-source
    
    if [ $? -ne 0 ]; then
        echo ""
        echo "FEHLER: sqlite3 Installation fehlgeschlagen!"
        echo ""
        echo "Versuchen Sie:"
        echo "  bash fix-sqlite.sh"
        exit 1
    fi
fi

echo ""
echo "✓ Abhängigkeiten installiert"
echo ""

# Schritt 5: Verzeichnisse erstellen
echo "Schritt 5: Erstelle Verzeichnisse..."
mkdir -p uploads/products
mkdir -p uploads/twint
mkdir -p uploads/logo
mkdir -p data
echo "✓ Verzeichnisse erstellt"
echo ""

# Schritt 6: Test ob sqlite3 funktioniert
echo "Schritt 6: Teste sqlite3..."
node -e "require('sqlite3'); console.log('✓ sqlite3 funktioniert!');" 2>&1

if [ $? -ne 0 ]; then
    echo ""
    echo "WARNUNG: sqlite3 Test fehlgeschlagen!"
    echo "Versuche sqlite3 neu zu bauen..."
    echo ""
    npm rebuild sqlite3
fi
echo ""

# Schritt 7: Berechtigungen setzen
echo "Schritt 7: Setze Berechtigungen..."
chmod +x start.sh 2>/dev/null
chmod +x fix-sqlite.sh 2>/dev/null
echo "✓ Berechtigungen gesetzt"
echo ""

# Schritt 8: Zeilenenden konvertieren (falls von Windows)
echo "Schritt 8: Konvertiere Zeilenenden..."
if command -v dos2unix >/dev/null 2>&1; then
    dos2unix start.sh 2>/dev/null
    dos2unix fix-sqlite.sh 2>/dev/null
    echo "✓ Zeilenenden konvertiert (dos2unix)"
elif command -v sed >/dev/null 2>&1; then
    sed -i 's/\r$//' start.sh 2>/dev/null
    sed -i 's/\r$//' fix-sqlite.sh 2>/dev/null
    echo "✓ Zeilenenden konvertiert (sed)"
else
    echo "! Konnte Zeilenenden nicht konvertieren (nicht kritisch)"
fi
echo ""

# Zusammenfassung
echo "=========================================="
echo "  Setup abgeschlossen!"
echo "=========================================="
echo ""
echo "Starte die Kasse mit:"
echo "  bash start.sh"
echo ""
echo "ODER direkt:"
echo "  node backend/server.js"
echo ""
echo "Die Kasse läuft auf: http://localhost:3000"
echo ""
read -p "Möchten Sie die Kasse jetzt starten? (j/n): " start
if [ "$start" = "j" ] || [ "$start" = "J" ] || [ "$start" = "y" ] || [ "$start" = "Y" ]; then
    echo ""
    echo "Starte Server..."
    echo ""
    node backend/server.js
fi

