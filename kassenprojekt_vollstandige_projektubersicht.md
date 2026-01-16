# Ziel
Webbasiertes Kassensystem (Touch-optimiert) für einen **Raspberry Pi mit Touch-Display**. Fokus: schnelle Bedienung, klare UI, einfache Pflege von Produkten/Preisen/Bildern und nachvollziehbare **Statistik als CSV**.

# Plattform
- Läuft als **Webseite/Web-App** (lokal im Browser am Raspberry Pi).
- Touch-first UI (große Buttons, klare Kontraste, wenig Tippen).

# Hauptbildschirm (Kasse)
## Kopfbereich
- **Oben links:** Kassentitel (z. B. „Barbetrieb XY“) – **in Einstellungen änderbar**.
- **Oben rechts:** **Einstellungen-Button** (Zahnrad-Icon, optional Text „Einstellungen“).

## Linke Seite: Produkte
### Produktgruppen
- Unter dem Titel: **Produktgruppen** als große Touch-Buttons.
- Tippen auf Gruppe → darunter werden die **Produkte dieser Gruppe** angezeigt.

### Produktkacheln (Produktkarten)
- Jede Kachel zeigt:
  - **Bild/Icon** (PNG/JPEG pro Produkt)
  - **Produktname**
  - **Preis**
- Kacheln sind **gleich groß**.
- **Kachelgröße einstellbar**:
  - **Breite (horizontal) in Pixel**
  - **Höhe (vertikal) in Pixel**
- **Spaltenanzahl einstellbar** (wie viele Kacheln nebeneinander).
  - Standard/Startwert kann **4 Spalten** sein (wie ursprünglich gewünscht), aber verstellbar.
- **Nur vertikales Scrollen** (nach unten), **kein** horizontaler Scroll.

## Rechte Seite: Warenkorb
- Warenkorb zeigt:
  - Positionen (Produkt, Anzahl, Einzelpreis, Zeilensumme)
  - Gesamtsumme
- **Storno-Button**: leert den Warenkorb sofort.

## Abschluss / Zahlungsarten
### 1) Barzahlung
- Button „Bar“ öffnet einen Dialog/Overlay:
  - **Nummernblock** zur Eingabe: „Vom Kunden erhalten“
  - Anzeige:
    - Total
    - Erhalten
    - **Rückgeld** (automatisch berechnet)
  - Buttons: **Abbrechen** / **Bestätigen**
- **Bestätigen** schließt den Kauf ab.

### 2) Twint
- Button „Twint“:
  - zeigt den in den Einstellungen hinterlegten **Twint-QR-Code (PNG/JPEG)**.
  - Abschluss wird als „Twint“ in der Statistik gezählt.

### 3) Helfende
- Button „Helfende“:
  - keine Zahlung, aber als **eigene Kategorie** in der Statistik erfasst.

### Nach jedem Abschluss
- **Nach Abschluss eines Einkaufs** (Bar, Twint oder Helfende):
  - **Warenkorb wird automatisch geleert**
  - Kasse startet sofort wieder **leer** (ohne Produkte im Warenkorb).

# Einstellungen (3 Reiter)
## Reiter 1: Allgemein
- **Kassentitel** oben links anpassen.

## Reiter 2: Produkte
### Produktgruppen
- **Produktgruppe hinzufügen**
- **Produktgruppe löschen**

### Produkte
- **Produkt hinzufügen** mit:
  - Name
  - Preis
  - zugehörige Produktgruppe
  - Bild **PNG/JPEG** (wird als Icon auf der Kachel angezeigt)

## Reiter 3: Statistik
### CSV Export
- Statistik als **CSV downloadbar**.

### Automatischer CSV-Export
- Eingabefeld: **Intervall in Minuten** (z. B. 10)
- Automatik: alle X Minuten wird die CSV **automatisch gespeichert/abgelegt** im **Downloads-Ordner**.

### Statistik löschen
- Button „Statistik löschen“
- **Sicherheitsabfrage** (Bestätigung nötig), bevor wirklich gelöscht wird.

# Statistik-Inhalte (CSV) – vollständige Erfassung
In der CSV sollen alle relevanten Infos für Nachvollziehbarkeit & Auswertung stehen:
- **Zeitstempel** (Datum + Uhrzeit)
- **Zahlart**: Bar / Twint / Helfende
- **Positionen pro Verkauf**:
  - Produktname
  - Produktgruppe
  - Anzahl
  - Einzelpreis
  - Zeilensumme
- **Totalsumme** (pro Verkauf)
- Für Barzahlungen zusätzlich (falls gewünscht/aktiviert):
  - Erhalten (Kundenbetrag)
  - Rückgeld

# Bedienlogik (Kurz)
- Produkt antippen → landet im Warenkorb (Anzahl erhöht sich bei erneutem Tippen).
- Storno leert Warenkorb.
- Bar: Betrag eingeben → Rückgeld → Bestätigen/Abbrechen.
- Twint: QR anzeigen → Kauf abschließen.
- Helfende: Kauf ohne Zahlung abschließen.
- Nach Abschluss immer: Warenkorb automatisch leer.

# UI/UX Vorgaben
- **Modern, übersichtlich, touch-optimiert**:
  - große Touch-Zonen
  - klare Hierarchie (Gruppen → Produkte → Warenkorb)
  - schnelle Rückmeldung (visuell/akustisch optional)
  - Dialoge groß, eindeutig (Abbrechen/Bestätigen)

# Daten & Ablage (Implementationshinweis, ohne Festlegung)
- Persistenz braucht:
  - Produktgruppen
  - Produkte (inkl. Bilddatei-Pfad)
  - Einstellungen (Titel, Kachelgröße, Spaltenzahl, Intervall, Twint-QR)
  - Verkäufe/Statistik
- Geeignet wären z. B. **SQLite** oder JSON-Dateien (je nach Aufwand/Robustheit).

