# MEMORY.md

## Project: Retterpackladen — Reserve Parachute Packing Service Management

## Current Phase: Building (Prototyp)

### Key Decision: Google Workspace
Build entirely on Google Workspace (free). No custom hosting.

| Bedarf | Tool |
|--------|------|
| Kunden- und Gerätedatenbank | Google Sheets |
| Erinnerungen | Apps Script + Gmail |
| Prüfbericht | Google Forms → Apps Script → Docs-Vorlage → PDF → Gmail |
| Ablage | Google Drive |

### Repo-Struktur
- `docs/handbuch.md` — Benutzerdokumentation auf Deutsch
- `apps-script/Konfiguration.gs` — Einstellungen lesen, Auto-Senden-Schalter
- `apps-script/Hilfsfunktionen.gs` — Datum, Drive-Ordner, sendeOderEntwurf()
- `apps-script/Pruefbericht.gs` — Formular-Trigger, PDF-Erstellung, E-Mail
- `apps-script/Erinnerungen.gs` — Täglicher Trigger, Fälligkeitsprüfung

### Wichtige Entscheidungen
- **Auto-Senden-Schalter** in Einstellungen-Blatt: „E-Mails automatisch senden" = JA/NEIN
  - NEIN = Gmail-Entwurf (Packer prüft und sendet manuell)
  - JA = sofort gesendet
- Erinnerungen: 60 Tage vor Fälligkeit, täglich 8:00 Uhr geprüft
- Standard-Prüfintervall: 365 Tage (pro Gerät anpassbar)
- Alles auf Deutsch (Sheets, Docs, E-Mails, Code-Kommentare)

### Noch offen / nächste Schritte
- Google Sheets Workbook tatsächlich anlegen (Blätter, Spalten, Dashboard-Formeln)
- Google Docs Prüfbericht-Vorlage anlegen
- Apps Script in Google Sheets einbinden (Script-ID in `Pruefbericht.gs` eintragen)
- Trigger einrichten (`triggerEinrichten()` einmalig ausführen)
- Steuerliche Seite (Rechnungsstellung) — bewusst zurückgestellt

### Nicht entschieden
- Steuer/Buchhaltung (SevDesk, lexoffice o.ä.) — für später
