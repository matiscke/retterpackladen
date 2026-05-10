# Handbuch: Retterpackladen – Digitales Verwaltungssystem

**Version:** 0.1 (Prototyp)  
**Stand:** Mai 2026  
**Zielgruppe:** Packbetrieb (Einzelperson)

---

## Übersicht

Dieses System hilft dir, deinen Packbetrieb für Rettungsgeräte vollständig digital zu verwalten. Es läuft komplett über Google Workspace (Sheets, Docs, Gmail, Drive) – du brauchst keine technischen Kenntnisse, um es zu bedienen.

**Was das System erledigt:**

- Kundendaten und Gerätedaten verwalten
- Automatisch berechnen, wann ein Gerät wieder geprüft werden muss
- Erinnerungen an Kunden per E-Mail schicken (60 Tage vor Fälligkeit)
- Prüfberichte aus einer Vorlage erstellen und als PDF per E-Mail versenden
- Alle Berichte automatisch in Google Drive ablegen

---

## Systemaufbau

Das System besteht aus drei Teilen:

1. **Die Tabelle (Google Sheets)** – hier liegen alle Daten
2. **Die Berichtsvorlage (Google Docs)** – Vorlage für den Prüfbericht
3. **Die Automatisierung (Apps Script)** – läuft unsichtbar im Hintergrund

---

## Die Tabelle

Die Tabelle hat folgende Blätter (Reiter unten):

### Dashboard

Die Startseite. Zeigt auf einen Blick:
- Überfällige Geräte (rot markiert)
- Geräte, die in den nächsten 60 Tagen fällig werden (gelb markiert)
- Deine letzten Aufträge

Du musst hier nichts eingeben – das Dashboard aktualisiert sich automatisch.

### Kunden

Hier trägst du alle Kunden ein.

| Spalte | Erklärung |
|--------|-----------|
| Kunden-Nr | Wird automatisch vergeben (K001, K002, …) |
| Vorname | |
| Nachname | |
| E-Mail | Hierher gehen alle automatischen E-Mails |
| Telefon | Optional |
| Anmerkungen | Freies Feld für Notizen |

> **Wichtig:** Die E-Mail-Adresse muss korrekt eingetragen sein – an diese Adresse werden Erinnerungen und Prüfberichte verschickt.

### Ausrüstung

Hier wird jedes Rettungsgerät eingetragen, das du je geprüft hast oder betreust.

| Spalte | Erklärung |
|--------|-----------|
| Ausrüstungs-Nr | Wird automatisch vergeben (A001, A002, …) |
| Kunden-Nr | Verweis auf den Kunden (z.B. K001) |
| Hersteller | z.B. Gin Gliders |
| Modell | z.B. Yeti 5 |
| Seriennummer | Laut Gerätepapieren |
| Herstellungsdatum | |
| Prüfintervall (Tage) | Standard: 365 (= 1 Jahr). Kann pro Gerät angepasst werden |
| Letzte Packung | Wird nach jedem Auftrag automatisch aktualisiert |
| Nächste fällig | Wird automatisch berechnet |
| Status | **Aktiv** oder **Stillgelegt** |

> **Tipp:** Wenn ein Gerät verkauft wurde oder nicht mehr in Betrieb ist, setze den Status auf „Stillgelegt". Es taucht dann nicht mehr im Dashboard auf.

### Aufträge

Jede Prüfung/Packung wird hier als eigene Zeile eingetragen. Du trägst einen neuen Auftrag ein, indem du das **Packjob-Formular** ausfüllst (siehe unten). Die Tabelle füllt sich dann automatisch.

| Spalte | Erklärung |
|--------|-----------|
| Auftrags-Nr | Wird automatisch vergeben |
| Datum | Datum der Prüfung |
| Kunden-Nr | |
| Ausrüstungs-Nr | |
| Packer | Dein Name (aus den Einstellungen) |
| Lizenznummer | Deine Packlizenz (aus den Einstellungen) |
| Befund / Zustand | Allgemeiner Zustand des Geräts |
| Festgestellte Mängel | Leer lassen, wenn keine Mängel |
| Durchgeführte Maßnahmen | Was wurde gemacht / repariert |
| Bericht erstellt | Häkchen, sobald der Bericht generiert wurde |
| Bericht gesendet | Häkchen, sobald die E-Mail raus ist |

### Einstellungen

Hier stellst du das System einmalig ein. Diese Werte gelten für alle Berichte und E-Mails.

| Einstellung | Erklärung |
|-------------|-----------|
| Packer-Name | Dein vollständiger Name |
| Packer-Lizenznummer | Deine Packlizenz-Nr. |
| Standard-Prüfintervall (Tage) | Standardmäßig 365 |
| Erinnerung (Tage vorher) | Standardmäßig 60 |
| E-Mail-Absendername | z.B. „Max Mustermann – Retterpackladen" |
| **E-Mails automatisch senden** | **JA** = E-Mails werden sofort gesendet. **NEIN** = E-Mails werden als Entwurf in Gmail gespeichert, du kannst sie erst prüfen und dann selbst absenden. |

> **Empfehlung für den Anfang:** Setze „E-Mails automatisch senden" auf **NEIN**, bis du sicher bist, dass alle Vorlagen und Texte stimmen.

---

## Ein Auftrag – Schritt für Schritt

### 1. Packjob-Formular ausfüllen

Nach jeder Prüfung/Packung öffnest du das **Packjob-Formular** (ein Google-Formular, Link ist in den Einstellungen hinterlegt).

Das Formular führt dich durch vier Abschnitte. Je nach Antwort siehst du nur die relevanten Felder:

**Neukunde mit neuem Gerät** (häufigster Fall beim ersten Kontakt):
1. „Neuer Kunde?" → Ja → Vorname, Nachname, E-Mail, Telefon eingeben
2. „Neues Gerät?" → Ja → Hersteller, Modell, Seriennummer eingeben
3. Packjob-Details: Datum, Befund, Mängel, Maßnahmen

**Bestandskunde, bekanntes Gerät** (Folgeauftrag):
1. „Neuer Kunde?" → Nein → Kunden-Nr eingeben (z.B. K001)
2. „Neues Gerät?" → Nein → Ausrüstungs-Nr eingeben (z.B. A001)
3. Packjob-Details: Datum, Befund, Mängel, Maßnahmen

**Bestandskunde, neues Gerät** (Kunde kauft neue Reserve):
1. „Neuer Kunde?" → Nein → Kunden-Nr eingeben
2. „Neues Gerät?" → Ja → Gerätedaten eingeben
3. Packjob-Details

> **Tipp:** Kunden-Nr und Ausrüstungs-Nr findest du im Dashboard oder in den jeweiligen Blättern der Tabelle.

Das Formular abschicken → fertig. Alles andere passiert automatisch.

### 2. Was dann automatisch passiert

1. Ein neuer Auftrag wird in der Tabelle eingetragen
2. Die „Letzte Packung" und „Nächste fällig" beim Gerät werden aktualisiert
3. Der Prüfbericht wird aus der Vorlage erstellt und als PDF gespeichert (in Google Drive unter `Berichte/[Kundenname]/`)
4. Eine E-Mail mit dem Prüfbericht als Anhang wird vorbereitet

### 3. E-Mail prüfen und senden (bei Einstellung NEIN)

Öffne Gmail. Du findest einen neuen **Entwurf** mit:
- Empfänger: Kunde
- Betreff: „Prüfbericht [Ausrüstungs-Nr] – [Datum]"
- Anhang: Prüfbericht als PDF

Prüfe den Entwurf, passe ihn bei Bedarf an, und klicke auf **Senden**.

---

## Erinnerungen

Jeden Tag prüft das System automatisch, ob bei einem Gerät die nächste Prüfung in 60 Tagen (oder weniger) fällig ist.

Wenn ja, wird eine Erinnerungs-E-Mail an den Kunden vorbereitet:
- Bei Einstellung **NEIN**: landet als Entwurf in Gmail
- Bei Einstellung **JA**: wird automatisch gesendet

**Inhalt der Erinnerungs-E-Mail:**
- Welches Gerät (Hersteller, Modell, Seriennummer)
- Wann die Prüfung fällig ist
- Deine Kontaktdaten (aus den Einstellungen)

---

## Ablage in Google Drive

Alle Prüfberichte werden automatisch gespeichert unter:

```
Retterpackladen/
└── Berichte/
    ├── Müller, Hans/
    │   ├── Prüfbericht_A001_2026-05-10.pdf
    │   └── Prüfbericht_A001_2025-03-22.pdf
    └── Schmidt, Anna/
        └── Prüfbericht_A002_2026-01-15.pdf
```

Du musst nichts manuell ablegen.

---

## Häufige Fragen

**Was passiert, wenn ich das Formular falsch ausfülle?**  
Du kannst die Daten direkt in der Tabelle im Blatt „Aufträge" korrigieren. Dann musst du den Bericht manuell neu erstellen (Menü → „Bericht neu erstellen").

**Kann ich einen Kunden löschen?**  
Besser nicht – setze stattdessen alle seine Geräte auf „Stillgelegt". So bleibt die Geschichte erhalten.

**Was, wenn ein Kunde keine E-Mail-Adresse hat?**  
Lass das Feld leer. Das System überspringt dann die automatischen E-Mails. Der Bericht wird trotzdem in Drive gespeichert.

**Wie ändere ich den Text in der Erinnerungs-E-Mail?**  
Die Texte sind in den E-Mail-Vorlagen hinterlegt (eigenes Google-Doc). Du kannst sie dort direkt bearbeiten.

---

## Einrichtung (einmalig)

> Dieser Abschnitt ist für die Ersteinrichtung gedacht und muss nur einmal durchgeführt werden.

1. Tabelle kopieren (Link: *wird ergänzt*)
2. Berichtsvorlage kopieren (Link: *wird ergänzt*)
3. Blatt „Einstellungen" ausfüllen
4. Apps Script einrichten (automatische tägliche Prüfung aktivieren) — Anleitung separat

---

*Dieses Handbuch wird laufend erweitert.*
