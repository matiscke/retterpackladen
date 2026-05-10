// ============================================================
// Erinnerungen.gs
// Täglicher Trigger: prüft Fälligkeiten und verschickt Erinnerungen
// ============================================================

/**
 * Wird täglich automatisch ausgeführt (Zeit-basierter Trigger).
 * Prüft alle aktiven Geräte auf bald fällige Prüfungen.
 */
function pruefeErinnerungen() {
  const tabelle = SpreadsheetApp.getActiveSpreadsheet();
  const ausruestungsBlatt = tabelle.getSheetByName('Ausrüstung');
  const kundenBlatt = tabelle.getSheetByName('Kunden');

  const ausruestungDaten = ausruestungsBlatt.getDataRange().getValues();
  const kundenDaten = kundenBlatt.getDataRange().getValues();

  const tageVorher = parseInt(getEinstellung('Erinnerung (Tage vorher)')) || 60;
  const heute = new Date();
  heute.setHours(0, 0, 0, 0);

  // Kunden-Lookup aufbauen
  const kundenMap = {};
  for (let i = 1; i < kundenDaten.length; i++) {
    kundenMap[kundenDaten[i][0]] = {
      vorname:  kundenDaten[i][1],
      nachname: kundenDaten[i][2],
      email:    kundenDaten[i][3],
    };
  }

  // Jede Ausrüstungszeile prüfen (ab Zeile 2, Index 1)
  for (let i = 1; i < ausruestungDaten.length; i++) {
    const zeile = ausruestungDaten[i];
    const ausruestungsNr = zeile[0];
    const kundenNr       = zeile[1];
    const hersteller     = zeile[2];
    const modell         = zeile[3];
    const seriennummer   = zeile[4];
    const status         = zeile[9]; // Spalte J: Status
    const naechsteFaellig = zeile[8]; // Spalte I: Nächste fällig

    // Stillgelegte Geräte überspringen
    if (status === 'Stillgelegt') continue;

    // Kein Fälligkeitsdatum: überspringen
    if (!naechsteFaellig) continue;

    const faelligkeitsDatum = new Date(naechsteFaellig);
    faelligkeitsDatum.setHours(0, 0, 0, 0);

    const tageDiff = Math.round((faelligkeitsDatum - heute) / (1000 * 60 * 60 * 24));

    // Nur senden, wenn genau in tageVorher Tagen fällig
    // (verhindert, dass bei Wiederholung mehrfach gesendet wird)
    if (tageDiff !== tageVorher) continue;

    const kunde = kundenMap[kundenNr];
    if (!kunde || !kunde.email) continue;

    const betreff = `Erinnerung: Prüftermin für dein Rettungsgerät naht (${formatiereDatum(faelligkeitsDatum)})`;
    const emailText = erstelleErinnerungsEmailText(kunde, hersteller, modell, seriennummer, faelligkeitsDatum);

    sendeOderEntwurf(kunde.email, betreff, emailText, null);
    Logger.log(`Erinnerung für ${kundenNr} / ${ausruestungsNr} vorbereitet (fällig: ${formatiereDatum(faelligkeitsDatum)})`);
  }
}

/**
 * Erstellt den HTML-Text für die Erinnerungs-E-Mail.
 */
function erstelleErinnerungsEmailText(kunde, hersteller, modell, seriennummer, faelligkeitsDatum) {
  const packerName = getEinstellung('Packer-Name');
  const tageVorher = getEinstellung('Erinnerung (Tage vorher)');

  return `
<p>Guten Tag ${kunde.vorname} ${kunde.nachname},</p>

<p>die nächste Prüfung deines Rettungsgeräts steht in ${tageVorher} Tagen an:</p>

<ul>
  <li><strong>Hersteller / Modell:</strong> ${hersteller} ${modell}</li>
  <li><strong>Seriennummer:</strong> ${seriennummer}</li>
  <li><strong>Prüftermin:</strong> ${formatiereDatum(faelligkeitsDatum)}</li>
</ul>

<p>Bitte melde dich, um einen Termin zu vereinbaren.</p>

<p>Viele Grüße<br>${packerName}</p>
`;
}

// ---------------------------------------------------------------
// Trigger einrichten (einmalig ausführen)
// ---------------------------------------------------------------

/**
 * Richtet den täglichen Trigger für Erinnerungen ein.
 * Diese Funktion nur einmal manuell ausführen (z.B. bei der Einrichtung).
 */
function triggerEinrichten() {
  // Bestehende Trigger löschen, um Duplikate zu vermeiden
  const vorhandene = ScriptApp.getProjectTriggers();
  for (const trigger of vorhandene) {
    if (trigger.getHandlerFunction() === 'pruefeErinnerungen') {
      ScriptApp.deleteTrigger(trigger);
    }
  }

  // Neuen täglichen Trigger erstellen (jeden Morgen um 8 Uhr)
  ScriptApp.newTrigger('pruefeErinnerungen')
    .timeBased()
    .everyDays(1)
    .atHour(8)
    .create();

  Logger.log('Täglicher Erinnerungs-Trigger eingerichtet (täglich 8:00 Uhr).');
}
