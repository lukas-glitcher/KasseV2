# Railway Deployment Anleitung

## Schritt 1: Railway Login
Führen Sie in einem Terminal aus:
```bash
railway login
```
Dies öffnet einen Browser, wo Sie sich bei Railway anmelden können.

## Schritt 2: Projekt deployen
Nach dem Login führen Sie aus:
```bash
railway init
railway up
```

## Alternative: Über Railway Dashboard
1. Gehen Sie zu https://railway.app
2. Klicken Sie auf "New Project"
3. Wählen Sie "Deploy from GitHub repo" oder "Empty Project"
4. Falls GitHub: Verbinden Sie Ihr Repository
5. Falls Empty: Laden Sie den Projektordner hoch

Das Projekt ist bereits für Railway konfiguriert:
- `railway.json` - Railway Konfiguration
- `.gitignore` - Git Ignore Datei
- `package.json` - Node.js Konfiguration mit Start-Script
