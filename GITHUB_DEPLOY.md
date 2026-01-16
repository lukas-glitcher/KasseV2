# GitHub + Railway Deployment Anleitung

## Schritt 1: Git installieren (falls nicht vorhanden)
1. Laden Sie Git herunter: https://git-scm.com/download/win
2. Installieren Sie Git mit den Standardeinstellungen
3. Öffnen Sie ein neues Terminal nach der Installation

## Schritt 2: GitHub-Repository erstellen
1. Gehen Sie zu https://github.com/new
2. Erstellen Sie ein neues Repository (z.B. "KasseV2")
3. **WICHTIG:** Wählen Sie NICHT "Initialize with README" - lassen Sie es leer
4. Klicken Sie auf "Create repository"

## Schritt 3: Projekt auf GitHub pushen

Öffnen Sie ein Terminal im Projektordner und führen Sie aus:

```bash
cd "C:\Users\lukas\OneDrive\Dokumente\0_Hauptordner\Programmierstuff\KasseV2"

# Git initialisieren (falls noch nicht geschehen)
git init

# Alle Dateien hinzufügen
git add .

# Ersten Commit erstellen
git commit -m "Initial commit"

# GitHub-Repository als Remote hinzufügen
# Ersetzen Sie USERNAME und REPO-NAME mit Ihren Werten
git remote add origin https://github.com/USERNAME/REPO-NAME.git

# Auf GitHub pushen
git branch -M main
git push -u origin main
```

## Schritt 4: Railway mit GitHub verbinden

1. Gehen Sie zu https://railway.com/project/dad33324-c98a-40ad-b0fa-08b2f50de819
2. Klicken Sie auf "New" → "GitHub Repo"
3. Wählen Sie Ihr Repository aus
4. Railway wird automatisch das Projekt erkennen und deployen

**ODER** über das bestehende Projekt:
1. Gehen Sie zu Ihrem Projekt: https://railway.com/project/dad33324-c98a-40ad-b0fa-08b2f50de819
2. Klicken Sie auf "Settings"
3. Klicken Sie auf "Source"
4. Klicken Sie auf "Connect GitHub"
5. Wählen Sie Ihr Repository aus

## Schritt 5: Deployment überwachen
- Railway wird automatisch bei jedem Push auf GitHub deployen
- Sie können den Status im Railway-Dashboard sehen
- Die URL ist: https://enthusiastic-youthfulness-production-2929.up.railway.app

## Wichtige Hinweise:
- Stellen Sie sicher, dass `.gitignore` vorhanden ist (ist bereits erstellt)
- Die `node_modules` werden nicht gepusht (gut so!)
- Die SQLite-Datenbank wird nicht gepusht (gut so!)
- Uploads werden nicht gepusht (gut so!)
