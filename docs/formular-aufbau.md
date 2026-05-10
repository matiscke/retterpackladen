# Formular: Packjob erfassen

Dieses Dokument beschreibt den Aufbau des Google-Formulars „Packjob erfassen".
Es dient als Bauplan beim Einrichten des Formulars in Google Forms.

---

## Übersicht der Abschnitte

Das Formular ist in fünf Abschnitte aufgeteilt. Google Forms zeigt je nach Antwort
nur die relevanten Felder an (bedingte Weiterleitung).

```
Abschnitt 1: Grundfragen (Neuer Kunde? Neues Gerät?)
      │
      ├─── Kunde vorhanden ──► Abschnitt 2a: Kunden-Nr eingeben
      │
      └─── Neuer Kunde     ──► Abschnitt 2b: Kundendaten eingeben
                                      │
                               (beide landen danach bei:)
                                      │
                               Abschnitt 3a oder 3b: Gerät
                                      │
                               Abschnitt 4: Packjob-Details
```

---

## Abschnitt 1 — Start

| Frage | Typ | Pflicht |
|-------|-----|---------|
| Neuer Kunde? | Multiple Choice | Ja |
| Neues Gerät? | Multiple Choice | Ja |

**Optionen „Neuer Kunde?":**
- `Ja, neuer Kunde` → leitet weiter zu Abschnitt 2b
- `Nein, bereits vorhanden` → leitet weiter zu Abschnitt 2a

**Optionen „Neues Gerät?":**
- `Ja, neues Gerät`
- `Nein, bereits vorhanden`

> Die Kombination Gerät-neu/vorhanden wird in Abschnitt 3 gesteuert,
> nachdem der Kunde-Abschnitt abgeschlossen ist.

---

## Abschnitt 2a — Bestehender Kunde

Wird angezeigt wenn: „Neuer Kunde?" = „Nein, bereits vorhanden"

| Frage | Typ | Pflicht | Hinweis |
|-------|-----|---------|---------|
| Kunden-Nr (bestehender Kunde) | Kurzantwort | Ja | z.B. K001 |

---

## Abschnitt 2b — Neuer Kunde

Wird angezeigt wenn: „Neuer Kunde?" = „Ja, neuer Kunde"

| Frage | Typ | Pflicht |
|-------|-----|---------|
| Vorname | Kurzantwort | Ja |
| Nachname | Kurzantwort | Ja |
| E-Mail | Kurzantwort | Nein |
| Telefon | Kurzantwort | Nein |
| Anmerkungen | Absatz | Nein |

---

## Abschnitt 3a — Bestehendes Gerät

Wird angezeigt wenn: „Neues Gerät?" = „Nein, bereits vorhanden"

| Frage | Typ | Pflicht | Hinweis |
|-------|-----|---------|---------|
| Ausrüstungs-Nr (bestehendes Gerät) | Kurzantwort | Ja | z.B. A001 |

---

## Abschnitt 3b — Neues Gerät

Wird angezeigt wenn: „Neues Gerät?" = „Ja, neues Gerät"

| Frage | Typ | Pflicht |
|-------|-----|---------|
| Hersteller | Kurzantwort | Ja |
| Modell | Kurzantwort | Ja |
| Seriennummer | Kurzantwort | Ja |
| Herstellungsdatum | Datum | Nein |
| Prüfintervall (Tage) | Kurzantwort (Zahl) | Nein |

> Prüfintervall: Leer lassen = Standard aus Einstellungen (365 Tage) wird verwendet.

---

## Abschnitt 4 — Packjob-Details

Wird immer angezeigt (alle Pfade landen hier).

| Frage | Typ | Pflicht |
|-------|-----|---------|
| Datum der Prüfung | Datum | Ja |
| Befund / Zustand | Absatz | Ja |
| Festgestellte Mängel | Absatz | Nein |
| Durchgeführte Maßnahmen | Absatz | Ja |

---

## Hinweise zur Einrichtung in Google Forms

1. Formular erstellen: `forms.google.com` → Neues Formular → „Packjob erfassen"
2. Abschnitte wie oben aufbauen
3. Bei Abschnitt 1, Frage „Neuer Kunde?":
   - Drei-Punkte-Menü der Frage → „Abschnitt basierend auf Antwort hinzufügen"
   - „Ja, neuer Kunde" → weiter zu Abschnitt 2b
   - „Nein, bereits vorhanden" → weiter zu Abschnitt 2a
4. Am Ende von Abschnitt 2a und 2b: Weiterleitung jeweils zu Abschnitt 3
   (analog für Gerät-Abschnitte → weiter zu Abschnitt 4)
5. Formular-ID nach Erstellung in `Pruefbericht.gs` als Trigger verknüpfen
   (Apps Script → Trigger → `beiFormularAbgabe` → Aus Formular → Bei Formulareinreichung)

---

## Typische Durchläufe

**Neukunde, neues Gerät (häufigster Fall beim ersten Kontakt):**
Abschnitt 1 → 2b (Kundendaten) → 3b (Gerätedaten) → 4 (Packjob)

**Bestandskunde, bekanntes Gerät (Folgeauftrag):**
Abschnitt 1 → 2a (Kunden-Nr) → 3a (Ausrüstungs-Nr) → 4 (Packjob)

**Bestandskunde, neues Gerät (Kunde kauft neue Reserve):**
Abschnitt 1 → 2a (Kunden-Nr) → 3b (Gerätedaten) → 4 (Packjob)
