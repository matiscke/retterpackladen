// ============================================================
// Pruefbericht.gs
// Erstellt einen Prüfbericht als PDF und verschickt ihn per E-Mail
// (oder speichert ihn als Entwurf, je nach Einstellung)
// ============================================================

// ID der Google-Docs-Berichtsvorlage – nach Einrichtung hier eintragen:
const BERICHT_VORLAGE_ID = 'HIER_DOCS_ID_EINTRAGEN';

/**
 * Wird vom Google-Formular ausgelöst, wenn ein neuer Packjob eingetragen wird.
 * @param {Object} e - Formular-Event
 */
function beiFormularAbgabe(e) {
  const antworten = e.namedValues;

  // Formulardaten lesen
  const kundenNr     = antworten['Kunden-Nr'][0].trim();
  const ausruestungsNr = antworten['Ausrüstungs-Nr'][0].trim();
  const datum        = antworten['Datum'][0];
  const befund       = antworten['Befund / Zustand'][0];
  const maengel      = antworten['Festgestellte Mängel'][0] || '–';
  const massnahmen   = antworten['Durchgeführte Maßnahmen'][0];

  // Kundendaten aus Tabelle holen
  const kunde = holeKundendaten(kundenNr);
  if (!kunde) {
    Logger.log('Kein Kunde gefunden für: ' + kundenNr);
    return;
  }

  // Gerätedaten aus Tabelle holen
  const ausruestung = holeAusruestungsdaten(ausruestungsNr);
  if (!ausruestung) {
    Logger.log('Keine Ausrüstung gefunden für: ' + ausruestungsNr);
    return;
  }

  // Auftrags-Nr generieren und in Aufträge-Blatt eintragen
  const auftragsNr = trageAuftragEin(kundenNr, ausruestungsNr, datum, befund, maengel, massnahmen);

  // Nächstes Fälligkeitsdatum berechnen und Ausrüstung aktualisieren
  const intervall = parseInt(ausruestung.intervall) || parseInt(getEinstellung('Standard-Prüfintervall (Tage)'));
  const naechsteFaelligkeit = new Date(new Date(datum).getTime() + intervall * 24 * 60 * 60 * 1000);
  aktualisiereAusruestung(ausruestungsNr, datum, naechsteFaelligkeit);

  // Platzhalter für die Vorlage befüllen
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

  // PDF erstellen
  const pdf = erstellePdf(platzhalter, auftragsNr, kunde, ausruestung, datum);

  // E-Mail senden oder Entwurf erstellen
  if (kunde.email) {
    const betreff = `Prüfbericht ${ausruestungsNr} – ${formatiereDatum(datum)}`;
    const emailText = erstelleBerichtEmailText(kunde, ausruestung, auftragsNr, datum, naechsteFaelligkeit);
    sendeOderEntwurf(kunde.email, betreff, emailText, pdf);
    markiereBerichtGesendet(auftragsNr);
  } else {
    Logger.log('Kein E-Mail für Kunde: ' + kundenNr + ' – Bericht nur in Drive gespeichert.');
  }

  markiereBerichtErstellt(auftragsNr);
}

/**
 * Erstellt eine Kopie der Vorlage, ersetzt Platzhalter und exportiert als PDF.
 * Speichert das PDF in Drive unter Berichte/[Kundenname]/
 */
function erstellePdf(platzhalter, auftragsNr, kunde, ausruestung, datum) {
  // Vorlage kopieren
  const kopie = DriveApp.getFileById(BERICHT_VORLAGE_ID).makeCopy(
    `Prüfbericht_${auftragsNr}_${formatiereDatum(datum).replace(/\./g, '-')}`
  );
  const doc = DocumentApp.openById(kopie.getId());
  const body = doc.getBody();

  // Platzhalter ersetzen
  for (const [platzhalter_text, wert] of Object.entries(platzhalter)) {
    body.replaceText(platzhalter_text, wert);
  }
  doc.saveAndClose();

  // Als PDF exportieren
  const pdfBlob = kopie.getAs('application/pdf').setName(
    `Prüfbericht_${auftragsNr}_${formatiereDatum(datum).replace(/\./g, '-')}.pdf`
  );

  // In Drive ablegen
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
// Hilfsfunktionen für Tabellenzugriff
// ---------------------------------------------------------------

function holeKundendaten(kundenNr) {
  const blatt = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Kunden');
  const daten = blatt.getDataRange().getValues();
  // Zeile 0 = Kopfzeile
  for (let i = 1; i < daten.length; i++) {
    if (daten[i][0] === kundenNr) {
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
    if (daten[i][0] === ausruestungsNr) {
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

  const packerName  = getEinstellung('Packer-Name');
  const lizenzNr    = getEinstellung('Packer-Lizenznummer');

  blatt.appendRow([
    auftragsNr, datum, kundenNr, ausruestungsNr,
    packerName, lizenzNr, befund, maengel, massnahmen,
    false, false  // Bericht erstellt, Bericht gesendet
  ]);
  return auftragsNr;
}

function aktualisiereAusruestung(ausruestungsNr, letztePack, naechsteFaellig) {
  const blatt = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Ausrüstung');
  const daten = blatt.getDataRange().getValues();
  for (let i = 1; i < daten.length; i++) {
    if (daten[i][0] === ausruestungsNr) {
      blatt.getRange(i + 1, 8).setValue(letztePack);        // Letzte Packung
      blatt.getRange(i + 1, 9).setValue(naechsteFaellig);   // Nächste fällig
      return;
    }
  }
}

function markiereBerichtErstellt(auftragsNr) {
  _setzeAuftragHaekchen(auftragsNr, 10); // Spalte J
}

function markiereBerichtGesendet(auftragsNr) {
  _setzeAuftragHaekchen(auftragsNr, 11); // Spalte K
}

function _setzeAuftragHaekchen(auftragsNr, spalte) {
  const blatt = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Aufträge');
  const daten = blatt.getDataRange().getValues();
  for (let i = 1; i < daten.length; i++) {
    if (daten[i][0] === auftragsNr) {
      blatt.getRange(i + 1, spalte).setValue(true);
      return;
    }
  }
}
