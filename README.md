# Retterpackladen

Digitales Verwaltungssystem für einen Rettungsschirm-Packbetrieb. Läuft komplett auf Google Workspace (Sheets, Docs, Forms, Gmail, Drive) — keine eigene Infrastruktur, kein Hosting, keine Programmierkenntnisse zum Bedienen nötig.

## Was das System kann

- **Kunden- und Geräteverwaltung** — alle Daten in einem Google Sheet
- **Packjob in einem Schritt** — ein Google-Formular für alles (neuer Kunde + neues Gerät + Prüfung in einem Durchgang)
- **Prüfberichte automatisch erstellen** — PDF aus Vorlage, abgelegt in Google Drive, per E-Mail an den Kunden
- **Erinnerungen** — 60 Tage vor Fälligkeit wird der Kunde automatisch benachrichtigt
- **Volle Kontrolle** — E-Mails landen wahlweise als Entwurf in Gmail (zum Prüfen vor dem Versand) oder gehen direkt raus

## Dokumentation

| Dokument | Inhalt |
|----------|--------|
| [Handbuch](docs/handbuch.md) | Vollständige Benutzerdokumentation (Deutsch) |
| [Einrichtung](docs/einrichtung.md) | Schritt-für-Schritt Einrichtungsanleitung für einen neuen Google-Account |
| [Formular-Aufbau](docs/formular-aufbau.md) | Bauplan für das Google Form mit bedingten Abschnitten |

## Technische Dateien

Die Apps-Script-Dateien unter `apps-script/` werden in den Script-Editor des Google Sheets kopiert:

| Datei | Funktion |
|-------|----------|
| [Konfiguration.gs](apps-script/Konfiguration.gs) | Liest Einstellungen, Auto-Senden-Schalter |
| [Hilfsfunktionen.gs](apps-script/Hilfsfunktionen.gs) | Datumsformatierung, Drive-Ordner, E-Mail senden/Entwurf |
| [Pruefbericht.gs](apps-script/Pruefbericht.gs) | Formular-Trigger, Kunden/Geräte anlegen, PDF erstellen |
| [Erinnerungen.gs](apps-script/Erinnerungen.gs) | Täglicher Trigger, Fälligkeitsprüfung |

## Schnellstart

1. Neuen Google-Account erstellen (oder vorhandenen nutzen)
2. [Einrichtungsanleitung](docs/einrichtung.md) abarbeiten (~30–45 Min.)
3. Testformular ausfüllen → prüfen ob Bericht in Drive und E-Mail-Entwurf in Gmail landen
4. Fertig — ab jetzt: Gerät packen → Formular ausfüllen → E-Mail prüfen & senden

## Lizenz

MIT
