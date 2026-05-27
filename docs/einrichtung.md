# Einrichtungsanleitung — Retterpackladen

Diese Anleitung beschreibt die komplette Einrichtung des Verwaltungssystems in einem neuen Google-Account. Nach Abschluss kann das System sofort benutzt werden.

**Zeitaufwand:** ca. 30–45 Minuten

---

## Voraussetzungen

- Ein Google-Account (Gmail)
- Zugriff auf Google Sheets, Docs, Forms, Drive, Gmail
- Dieses Repository (für die Apps-Script-Dateien)

---

## Schritt 1: Google Sheets anlegen

1. Öffne `sheets.google.com`
2. Neue leere Tabelle erstellen
3. Name: **Retterpackladen**

### Blätter anlegen

Erstelle 5 Blätter (Reiter unten, „+" klicken). Benenne sie genau wie angegeben:

---

#### Blatt: `Einstellungen`

Trage folgende Werte ein (Spalte A = Einstellung, Spalte B = Wert):

| A | B |
|---|---|
| Packer-Name | [Dein vollständiger Name] |
| Packer-Lizenznummer | [Deine Packlizenz-Nr.] |
| Standard-Prüfintervall (Tage) | 365 |
| Erinnerung (Tage vorher) | 60 |
| E-Mail-Absendername | [z.B. „Max Mustermann – Retterschirmpackservice"] |
| E-Mails automatisch senden | NEIN |

> **Hinweis:** Setze „E-Mails automatisch senden" am Anfang auf **NEIN**. So landen alle E-Mails erst als Entwurf in Gmail und du kannst sie vor dem Versand prüfen. Wenn du dem System vertraust, stelle auf **JA** um.

---

#### Blatt: `Kunden`

Kopfzeile (Zeile 1) — trage diese Werte in die Zellen A1 bis F1 ein:

```
Kunden-Nr | Vorname | Nachname | E-Mail | Telefon | Anmerkungen
```

(Jeder Wert in eine eigene Spalte. Keine Daten eintragen — das übernimmt das Formular.)

---

#### Blatt: `Ausrüstung`

Kopfzeile (Zeile 1), Zellen A1 bis J1:

```
Ausrüstungs-Nr | Kunden-Nr | Hersteller | Modell | Seriennummer | Herstellungsdatum | Prüfintervall (Tage) | Letzte Packung | Nächste fällig | Status
```

---

#### Blatt: `Aufträge`

Kopfzeile (Zeile 1), Zellen A1 bis K1:

```
Auftrags-Nr | Datum | Kunden-Nr | Ausrüstungs-Nr | Packer | Lizenznummer | Befund / Zustand | Festgestellte Mängel | Durchgeführte Maßnahmen | Bericht erstellt | Bericht gesendet
```

---

#### Blatt: `Dashboard`

Erstmal leer lassen. Hier kommen später Übersichtsformeln rein.

---

## Schritt 2: Prüfbericht-Vorlage in Google Docs

1. Öffne `docs.google.com`
2. Neues leeres Dokument erstellen
3. Name: **Prüfbericht-Vorlage**
4. Folgenden Inhalt einfügen (exakt so, mit den `{{...}}` Platzhaltern):

```
PRÜFBERICHT — Rettungsgerät

Prüfbericht-Nr:          {{auftrags_nr}}
Datum:                    {{datum}}

KUNDE
Name:                     {{vorname}} {{nachname}}

GERÄT
Hersteller:               {{hersteller}}
Modell:                   {{modell}}
Seriennummer:             {{seriennummer}}
Herstellungsdatum:        {{herstellungsdatum}}

PRÜFUNG
Befund / Zustand:         {{befund}}
Festgestellte Mängel:     {{maengel}}
Durchgeführte Maßnahmen:  {{massnahmen}}

Nächste Prüfung fällig:   {{naechste_faellig}}

PACKER
Name:                     {{packer_name}}
Lizenznummer:             {{packer_lizenz}}
Datum:                    {{datum}}
```

5. **Doc-ID notieren** — steht in der URL:
   `https://docs.google.com/document/d/` **DIESE_ID_HIER** `/edit`
   (Du brauchst sie in Schritt 4.)

---

## Schritt 3: Google Form erstellen

1. Öffne `forms.google.com`
2. Neues leeres Formular → Name: **Packjob erfassen**

### Formular-Aufbau

Das Formular hat bedingte Abschnitte. Baue es wie folgt auf:

---

**Abschnitt 1 — Start**

Frage 1: **Neuer Kunde?**
- Typ: Multiple Choice
- Optionen:
  - `Ja, neuer Kunde`
  - `Nein, bereits vorhanden`
- Pflicht: Ja
- ⚙️ Abschnitt basierend auf Antwort (Drei-Punkte-Menü der Frage):
  - „Ja, neuer Kunde" → Weiter zu Abschnitt 2b
  - „Nein, bereits vorhanden" → Weiter zu Abschnitt 2a

Frage 2: **Neues Gerät?**
- Typ: Multiple Choice
- Optionen:
  - `Ja, neues Gerät`
  - `Nein, bereits vorhanden`
- Pflicht: Ja

> Hinweis: Die Geräte-Weiterleitung wird über die Abschnitte 3a/3b gesteuert.

---

**Abschnitt 2a — Bestehender Kunde**

Abschnittstitel: „Bestehender Kunde"

| Frage | Typ | Pflicht |
|-------|-----|---------|
| Kunden-Nr (bestehender Kunde) | Kurzantwort | Ja |

Beschreibung unter der Frage: `z.B. K001 — findest du in der Tabelle im Blatt „Kunden"`

Am Ende des Abschnitts: Weiter zu → Abschnitt 3 (siehe unten welcher)

---

**Abschnitt 2b — Neuer Kunde**

Abschnittstitel: „Neuer Kunde"

| Frage | Typ | Pflicht |
|-------|-----|---------|
| Vorname | Kurzantwort | Ja |
| Nachname | Kurzantwort | Ja |
| E-Mail | Kurzantwort | Nein |
| Telefon | Kurzantwort | Nein |
| Anmerkungen | Absatz | Nein |

Am Ende des Abschnitts: Weiter zu → Abschnitt 3

---

**Abschnitt 3a — Bestehendes Gerät**

Abschnittstitel: „Bestehendes Gerät"

| Frage | Typ | Pflicht |
|-------|-----|---------|
| Ausrüstungs-Nr (bestehendes Gerät) | Kurzantwort | Ja |

Beschreibung: `z.B. A001 — findest du in der Tabelle im Blatt „Ausrüstung"`

Am Ende: Weiter zu → Abschnitt 4

---

**Abschnitt 3b — Neues Gerät**

Abschnittstitel: „Neues Gerät"

| Frage | Typ | Pflicht |
|-------|-----|---------|
| Hersteller | Kurzantwort | Ja |
| Modell | Kurzantwort | Ja |
| Seriennummer | Kurzantwort | Ja |
| Herstellungsdatum | Datum | Nein |
| Prüfintervall (Tage) | Kurzantwort | Nein |

Beschreibung bei Prüfintervall: `Leer = Standard 365 Tage (1 Jahr)`

Am Ende: Weiter zu → Abschnitt 4

---

**Abschnitt 4 — Packjob-Details**

Abschnittstitel: „Prüfung / Packung"

| Frage | Typ | Pflicht |
|-------|-----|---------|
| Datum der Prüfung | Datum | Ja |
| Befund / Zustand | Absatz | Ja |
| Festgestellte Mängel | Absatz | Nein |
| Durchgeführte Maßnahmen | Absatz | Ja |

---

### Bedingte Weiterleitung einrichten

Die Weiterleitung bei „Neues Gerät?" muss über die Abschnitte gesteuert werden.

Am einfachsten: Beide Abschnitte 2 (a und b) leiten am Ende zu einer Zwischenfrage weiter, die basierend auf der Antwort aus Abschnitt 1 zu 3a oder 3b weiterleitet.

**Alternativer einfacherer Aufbau:** Da Google Forms nur eine Ebene bedingte Logik gut kann, ist folgende Vereinfachung möglich:

- Abschnitt 1: Nur „Neuer Kunde?" mit Weiterleitung
- Nach dem Kunden-Abschnitt (2a/2b) → Alle kommen zum Geräte-Abschnitt
- Dort: „Neues Gerät?" als Frage → Alle Geräte-Felder optional
  - Wenn „Nein, bereits vorhanden" → nur Ausrüstungs-Nr ausfüllen
  - Wenn „Ja, neues Gerät" → Hersteller, Modell etc. ausfüllen

Das ist pragmatischer und funktioniert genauso gut. Das Script erkennt anhand der ausgefüllten Felder, was zu tun ist.

---

### Formular mit Sheet verknüpfen

1. Im Formular: Tab „Antworten"
2. Grünes Tabellen-Symbol klicken
3. „Vorhandene Tabelle auswählen" → das **Retterpackladen**-Sheet auswählen
4. Es wird automatisch ein neues Blatt „Formularantworten" erstellt — das ist OK

---

## Schritt 4: Apps Script einrichten

1. Im **Retterpackladen**-Sheet: Menü → **Erweiterungen → Apps Script**
2. Der Script-Editor öffnet sich

### Dateien anlegen

Die Standard-Datei `Code.gs` umbenennen (Drei-Punkte-Menü → Umbenennen) in: `Konfiguration`

Dann den Inhalt ersetzen durch den Inhalt von `apps-script/Konfiguration.gs` aus diesem Repository.

Neue Script-Dateien anlegen (+ neben „Dateien"):

| Neue Datei | Inhalt kopieren aus |
|------------|---------------------|
| `Hilfsfunktionen` | `apps-script/Hilfsfunktionen.gs` |
| `Pruefbericht` | `apps-script/Pruefbericht.gs` |
| `Erinnerungen` | `apps-script/Erinnerungen.gs` |

### Doc-ID eintragen

In der Datei `Pruefbericht` (Zeile 7):
```
const BERICHT_VORLAGE_ID = 'HIER_DOCS_ID_EINTRAGEN';
```
Ersetze `HIER_DOCS_ID_EINTRAGEN` durch die Doc-ID aus Schritt 2.

### Speichern

Strg+S (oder Cmd+S) — alle Dateien werden gespeichert.

---

## Schritt 5: Trigger einrichten

### A. Formular-Trigger (Prüfbericht bei Einreichung erstellen)

1. Im Script-Editor: links in der Seitenleiste auf **Trigger** klicken (Wecker-/Uhr-Symbol)
2. Unten rechts: **„Trigger hinzufügen"** klicken
3. Im Dialog folgende Dropdowns einstellen:
   - „Auszuführende Funktion": `beiFormularAbgabe`
   - „Auszuführende Bereitstellung": (lass den Standardwert stehen, normalerweise „Head" oder es gibt nur eine Option)
   - „Ereignisquelle auswählen": `Aus Tabelle`
   - „Ereignistyp auswählen": `Bei Formulareinreichung`
4. Auf **Speichern** klicken
5. Google zeigt ein Berechtigungs-Popup:
   - „Berechtigungen überprüfen" klicken
   - Deinen Account auswählen
   - Falls „Google hat diese App nicht überprüft" erscheint: Links unten auf **„Erweitert"** klicken → dann **„Zu [Projektname] wechseln (unsicher)"** klicken
   - Alle Berechtigungen erlauben

### B. Erinnerungs-Trigger (tägliche Prüfung)

1. Im Script-Editor: links in der Seitenleiste auf **Editor** klicken (das `< >` Symbol)
2. Die Datei `Erinnerungen` öffnen (links unter „Dateien" anklicken)
3. Im Code die Funktion `triggerEinrichten` suchen (ganz unten in der Datei)
4. Den Cursor irgendwo in diese Funktion setzen
5. Oben in der Menüleiste: im **Dropdown neben dem Play-Button** (▶) sollte jetzt `triggerEinrichten` stehen. Falls nicht, das Dropdown öffnen und `triggerEinrichten` auswählen.
6. Den **Play-Button (▶) „Ausführen"** klicken
7. Wieder Berechtigungen akzeptieren falls gefragt (gleicher Ablauf wie oben)
8. Unten im **Ausführungsprotokoll** sollte erscheinen: „Täglicher Erinnerungs-Trigger eingerichtet (täglich 8:00 Uhr)."

> **Hinweis:** Wenn du das Dropdown mit den Funktionen nicht findest — es befindet sich oben in der Toolbar, zwischen dem „Debug"-Button und dem „Ausführungsprotokoll"-Button. Es zeigt den Namen der Funktion an, die beim Klick auf ▶ ausgeführt wird.

---

## Schritt 6: Testlauf

Jetzt alles testen! Öffne das Formular (im Forms-Editor oben rechts: Vorschau-Symbol / Auge).

### Test 1: Neukunde mit neuem Gerät

Fülle aus:
- Neuer Kunde? → Ja, neuer Kunde
- Vorname: `Test`
- Nachname: `Person`
- E-Mail: [deine eigene E-Mail-Adresse zum Testen]
- Neues Gerät? → Ja, neues Gerät
- Hersteller: `Gin Gliders`
- Modell: `Yeti 5`
- Seriennummer: `TEST-001`
- Datum der Prüfung: [heute]
- Befund: `Gerät in einwandfreiem Zustand`
- Maßnahmen: `Reguläre Packung durchgeführt`

Abschicken!

### Prüfen ob alles funktioniert hat:

- [ ] Blatt `Kunden`: Neuer Eintrag mit K001, Test, Person?
- [ ] Blatt `Ausrüstung`: Neuer Eintrag mit A001, Gin Gliders, Yeti 5?
- [ ] Blatt `Aufträge`: Neuer Eintrag mit AU001?
- [ ] Google Drive: Ordner `Retterpackladen/Berichte/Person, Test/` mit PDF drin?
- [ ] Gmail: Entwurf mit Prüfbericht als PDF-Anhang? (nur wenn E-Mail angegeben)

Wenn alle Häkchen gesetzt sind: **Das System läuft!** 🎉

---

## Fehlerbehebung

**„Funktion nicht gefunden" beim Trigger:**
- Prüfe ob die Dateinamen korrekt sind und alle Dateien gespeichert wurden

**Kein Entwurf in Gmail:**
- Prüfe ob im Blatt `Einstellungen` die E-Mail-Adresse des Kunden korrekt eingetragen wurde
- Prüfe im Script-Editor: Ausführungen (links) → letzte Ausführung → Fehlerlog

**PDF wird nicht erstellt:**
- Prüfe ob die Doc-ID in `Pruefbericht` korrekt eingetragen ist
- Die Vorlage muss die Platzhalter exakt mit `{{...}}` enthalten

**Berechtigungsfehler:**
- Beim ersten Trigger-Auslösen fragt Google nach Berechtigungen
- Falls verpasst: Trigger löschen und neu erstellen

---

## Fertig!

Das System ist einsatzbereit. Der tägliche Ablauf ist jetzt:

1. Gerät packen
2. Formular auf dem Handy ausfüllen
3. Gmail öffnen → Entwurf prüfen → Senden

Erinnerungen an Kunden gehen jeden Morgen automatisch raus (bzw. als Entwurf, je nach Einstellung).
