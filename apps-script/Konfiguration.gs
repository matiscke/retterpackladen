// ============================================================
// Konfiguration.gs
// Liest alle Einstellungen aus dem Blatt "Einstellungen"
// ============================================================

/**
 * Gibt den Wert einer Einstellung aus dem Blatt "Einstellungen" zurück.
 * @param {string} schluessel - Name der Einstellung (Spalte A)
 * @returns {string} Wert der Einstellung (Spalte B)
 */
function getEinstellung(schluessel) {
  const tabelle = SpreadsheetApp.getActiveSpreadsheet();
  const blatt = tabelle.getSheetByName('Einstellungen');
  const daten = blatt.getDataRange().getValues();

  for (let i = 0; i < daten.length; i++) {
    if (daten[i][0] === schluessel) {
      return daten[i][1];
    }
  }
  throw new Error('Einstellung nicht gefunden: ' + schluessel);
}

/**
 * Gibt true zurück, wenn E-Mails automatisch gesendet werden sollen.
 * Liest den Wert "E-Mails automatisch senden" aus den Einstellungen.
 * Erlaubte Werte: JA / NEIN
 */
function automatischSenden() {
  const wert = getEinstellung('E-Mails automatisch senden');
  return wert.toString().trim().toUpperCase() === 'JA';
}
