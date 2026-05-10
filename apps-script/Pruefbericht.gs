// ============================================================
// Pruefbericht.gs
// Erstellt einen Prüfbericht als PDF und verschickt ihn per E-Mail
// (oder speichert ihn als Entwurf, je nach Einstellung)
// ============================================================

// ID der Google-Docs-Berichtsvorlage – nach Einrichtung hier eintragen:
const BERICHT_VORLAGE_ID = 'HIER_DOCS_ID_EINTRAGEN';

/**
 * Wird vom Google-Formular ausgelöst, wenn ein neuer Packjob eingetragen wird.
 * Legt bei Bedarf automatisch neuen Kunden und/oder neue Ausrüstung an.
 * @param {Object} e - Formular-Event
 */
function beiFormularAbgabe(e) {
  const antworten = e.namedValues;

  // ---------------------------------------------------------------
  // Schritt 1: Kunde bestimmen (bestehend oder neu anlegen)
  // ---------------------------------------------------------------
  let kundenNr;
  const kundeNeu = antworten['Neuer Kunde?'][0].trim() === 'Nein, bereits vorhanden';

  if (kundeNeu) {
    // Bestehender Kunde: Kunden-Nr direkt aus dem Formular
    kundenNr = antworten['Kunden-Nr (bestehender Kunde)'][0].trim().toUpperCase();
  } else {
    // Neuer Kunde: Datensatz anlegen, neue Kunden-Nr vergeben
    kundenNr = legeKundeAn({
      vorname:      antworten['Vorname'][0].trim(),
      nachname:     antworten['Nachname'][0].trim(),
      email:        antworten['E-Mail'][0].trim(),
      telefon:      (antworten['Telefon'] || [''])[0].trim(),
      anmerkungen:  (antworten['Anmerkungen'] || [''])[0].trim(),
    });
    Logger.log('Neuer Kunde angelegt: ' + kundenNr);
  }

  const kunde = holeKundendaten(kundenNr);
  if (!kunde) {
    Logger.log('Fehler: Kein Kunde gefunden für Nr: ' + kundenNr);
    return;
  }

  // ---------------------------------------------------------------
  // Schritt 2: Ausrüstung bestimmen (bestehend oder neu anlegen)
  // ---------------------------------------------------------------
  let ausruestungsNr;
  const geraetNeu = antworten['Neues Gerät?'][0].trim() === 'Nein, bereits vorhanden';

  if (geraetNeu) {
    ausruestungsNr = antworten['Ausrüstungs-Nr (bestehendes Gerät)'][0].trim().toUpperCase();
  } else {
    const intervallText = (antworten['Prüfintervall (Tage)'] || [''])[0].trim();
    const intervall = intervallText ? parseInt(intervallText) : parseInt(getEinstellung('Standard-Prüfintervall (Tage)'));
    ausruestungsNr = legeAusruestungAn({
      kundenNr:          kundenNr,
      hersteller:        antworten['Hersteller'][0].trim(),
      modell:            antworten['Modell'][0].trim(),
      seriennummer:      antworten['Seriennummer'][0].trim(),
      herstellungsdatum: antworten['Herstellungsdatum'][0].trim(),
      intervall:         intervall,
    });
    Logger.log('Neue Ausrüstung angelegt: ' + ausruestungsNr);
  }

  const ausruestung = holeAusruestungsdaten(ausruestungsNr);
  if (!ausruestung) {
    Logger.log('Fehler: Keine Ausrüstung gefunden für Nr: ' + ausruestungsNr);
    return;
  }

  // ---------------------------------------------------------------
  // Schritt 3: Packjob-Daten aus dem Formular
  // ---------------------------------------------------------------
  const datum       = antworten['Datum der Prüfung'][0];
  const befund      = antworten['Befund / Zustand'][0];
  const maengel     = (antworten['Festgestellte Mängel'] || ['–'])[0] || '–';
  const massnahmen  = antworten['Durchgeführte Maßnahmen'][0];

  // ---------------------------------------------------------------
  // Schritt 4: Auftrag eintragen und Fälligkeitsdatum berechnen
  // ---------------------------------------------------------------
  const auftragsNr = trageAuftragEin(kundenNr, ausruestungsNr, datum, befund, maengel, massnahmen);

  const intervall = parseInt(ausruestung.intervall) || parseInt(getEinstellung('Standard-Prüfintervall (Tage)'));
  const naechsteFaelligkeit = new Date(new Date(datum).getTime() + intervall * 24 * 60 * 60 * 1000);
  aktualisiereAusruestung(ausruestungsNr, datum, naechsteFaelligkeit);

  // ---------------------------------------------------------------
  // Schritt 5: Prüfbericht erstellen und E-Mail senden/entwerfen
  // ---------------------------------------------------------------
  const platzhalter = {
    '{{auftrags_nr}}':         auftragsNr,
    '{{datum}}':               formatiereDatum(datum),
    '{{vorname}}':             kunde.vorname,
    '{{nachname}}':            kunde.nachname,
    '{{hersteller}}':          ausruestung.hersteller,
    '{{modell}}':              ausruestung.modell,
    '{{seriennummer}}':        ausruestung.seriennummer,
    '{{herstellungsdatum}}':   formatiereDatum(ausruestung.herstellungsdatum),
    '{{befund}}':              befund,
    '{{maengel}}':             maengel,
    '{{massnahmen}}':          massnahmen,
    '{{naechste_faellig}}':    formatiereDatum(naechsteFaelligkeit),
    '{{packer_name}}':         getEinstellung('Packer-Name'),
    '{{packer_lizenz}}':       getEinstellung('Packer-Lizenznummer'),
  };

  const pdf = erstellePdf(platzhalter, auftragsNr, kunde, ausruestung, datum);
  markiereBerichtErstellt(auftragsNr);

  if (kunde.email) {
    const betreff = `Prüfbericht ${ausruestungsNr} – ${formatiereDatum(datum)}`;
    const emailText = erstelleBerichtEmailText(kunde, ausruestung, auftragsNr, datum, naechsteFaelligkeit);
    sendeOderEntwurf(kunde.email, betreff, emailText, pdf);
    markiereBerichtGesendet(auftragsNr);
  } else {
    Logger.log('Keine E-Mail für Kunde ' + kundenNr + ' – Bericht nur in Drive gespeichert.');
  }
}

// ---------------------------------------------------------------
// Neue Kunden und Ausrüstung anlegen
// ---------------------------------------------------------------

/**
 * Legt einen neuen Kunden im Blatt "Kunden" an und gibt die neue Kunden-Nr zurück.
 * @param {Object} daten - { vorname, nachname, email, telefon, anmerkungen }
 * @returns {string} Kunden-Nr (z.B. "K042")
 */
function legeKundeAn(daten) {
  const blatt = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Kunden');
  const letzteZeile = blatt.getLastRow();
  const kundenNr = 'K' + String(letzteZeile).padStart(3, '0');

  blatt.appendRow([
    kundenNr,
    daten.vorname,
    daten.nachname,
    daten.email,
    daten.telefon,
    daten.anmerkungen,
  ]);
  return kundenNr;
}

/**
 * Legt eine neue Ausrüstung im Blatt "Ausrüstung" an und gibt die Ausrüstungs-Nr zurück.
 * @param {Object} daten - { kundenNr, hersteller, modell, seriennummer, herstellungsdatum, intervall }
 * @returns {string} Ausrüstungs-Nr (z.B. "A017")
 */
function legeAusruestungAn(daten) {
  const blatt = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Ausrüstung');
  const letzteZeile = blatt.getLastRow();
  const ausruestungsNr = 'A' + String(letzteZeile).padStart(3, '0');

  blatt.appendRow([
    ausruestungsNr,
    daten.kundenNr,
    daten.hersteller,
    daten.modell,
    daten.seriennummer,
    daten.herstellungsdatum,
    daten.intervall,
    '',   // Letzte Packung — wird nach Auftrag gesetzt
    '',   // Nächste fällig — wird nach Auftrag gesetzt
    'Aktiv',
  ]);
  return ausruestungsNr;
}

// ---------------------------------------------------------------
// PDF erstellen und E-Mail-Text aufbauen
// ---------------------------------------------------------------

/**
 * Erstellt eine Kopie der Vorlage, ersetzt Platzhalter und exportiert als PDF.
 * Speichert das PDF in Drive unter Berichte/[Kundenname]/
 */
function erstellePdf(platzhalter, auftragsNr, kunde, ausruestung, datum) {
  const datumSicher = formatiereDatum(datum).replace(/\./g, '-');
  const kopie = DriveApp.getFileById(BERICHT_VORLAGE_ID).makeCopy(
    `Prüfbericht_${auftragsNr}_${datumSicher}`
  );
  const doc = DocumentApp.openById(kopie.getId());
  const body = doc.getBody();

  for (const [platzhalterText, wert] of Object.entries(platzhalter)) {
    body.replaceText(platzhalterText, wert);
  }
  doc.saveAndClose();

  const pdfBlob = kopie.getAs('application/pdf').setName(
    `Prüfbericht_${auftragsNr}_${datumSicher}.pdf`
  );

  const berichteOrdner = getBerichteOrdner();
  const kundenOrdner = holOderErstelleOrdner(
    berichteOrdner,
    `${kunde.nachname}, ${kunde.vorname}`
  );
  kundenOrdner.createFile(pdfBlob);

  // Temporäre Docs-Kopie löschen
  kopie.setTrashed(true);

  return pdfBlob;
}

/**
 * Erstellt den HTML-Text für die Prüfbericht-E-Mail.
 */
function erstelleBerichtEmailText(kunde, ausruestung, auftragsNr, datum, naechsteFaellig) {
  const packerName = getEinstellung('Packer-Name');
  return `
<p>Guten Tag ${kunde.vorname} ${kunde.nachname},</p>

<p>im Anhang findest du den Prüfbericht für dein Rettungsgerät:</p>

<ul>
  <li><strong>Hersteller / Modell:</strong> ${ausruestung.hersteller} ${ausruestung.modell}</li>
  <li><strong>Seriennummer:</strong> ${ausruestung.seriennummer}</li>
  <li><strong>Datum der Prüfung:</strong> ${formatiereDatum(datum)}</li>
  <li><strong>Nächste Prüfung fällig:</strong> ${formatiereDatum(naechsteFaellig)}</li>
</ul>

<p>Bei Fragen stehe ich gerne zur Verfügung.</p>

<p>Viele Grüße<br>${packerName}</p>
`;
}

// ---------------------------------------------------------------
// Tabellenzugriff
// ---------------------------------------------------------------

function holeKundendaten(kundenNr) {
  const blatt = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Kunden');
  const daten = blatt.getDataRange().getValues();
  for (let i = 1; i < daten.length; i++) {
    if (String(daten[i][0]).trim() === kundenNr) {
      return {
        nr:       daten[i][0],
        vorname:  daten[i][1],
        nachname: daten[i][2],
        email:    daten[i][3],
        telefon:  daten[i][4],
      };
    }
  }
  return null;
}

function holeAusruestungsdaten(ausruestungsNr) {
  const blatt = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Ausrüstung');
  const daten = blatt.getDataRange().getValues();
  for (let i = 1; i < daten.length; i++) {
    if (String(daten[i][0]).trim() === ausruestungsNr) {
      return {
        nr:                daten[i][0],
        kundenNr:          daten[i][1],
        hersteller:        daten[i][2],
        modell:            daten[i][3],
        seriennummer:      daten[i][4],
        herstellungsdatum: daten[i][5],
        intervall:         daten[i][6],
      };
    }
  }
  return null;
}

function trageAuftragEin(kundenNr, ausruestungsNr, datum, befund, maengel, massnahmen) {
  const blatt = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Aufträge');
  const letzteZeile = blatt.getLastRow();
  const auftragsNr = 'AU' + String(letzteZeile).padStart(3, '0');

  const packerName = getEinstellung('Packer-Name');
  const lizenzNr   = getEinstellung('Packer-Lizenznummer');

  blatt.appendRow([
    auftragsNr, datum, kundenNr, ausruestungsNr,
    packerName, lizenzNr, befund, maengel, massnahmen,
    false, false,
  ]);
  return auftragsNr;
}

function aktualisiereAusruestung(ausruestungsNr, letztePack, naechsteFaellig) {
  const blatt = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Ausrüstung');
  const daten = blatt.getDataRange().getValues();
  for (let i = 1; i < daten.length; i++) {
    if (String(daten[i][0]).trim() === ausruestungsNr) {
      blatt.getRange(i + 1, 8).setValue(letztePack);
      blatt.getRange(i + 1, 9).setValue(naechsteFaellig);
      return;
    }
  }
}

function markiereBerichtErstellt(auftragsNr) {
  _setzeAuftragHaekchen(auftragsNr, 10);
}

function markiereBerichtGesendet(auftragsNr) {
  _setzeAuftragHaekchen(auftragsNr, 11);
}

function _setzeAuftragHaekchen(auftragsNr, spalte) {
  const blatt = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Aufträge');
  const daten = blatt.getDataRange().getValues();
  for (let i = 1; i < daten.length; i++) {
    if (String(daten[i][0]).trim() === auftragsNr) {
      blatt.getRange(i + 1, spalte).setValue(true);
      return;
    }
  }
}
