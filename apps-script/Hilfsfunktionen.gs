// ============================================================
// Hilfsfunktionen.gs
// Gemeinsam genutzte Hilfsfunktionen
// ============================================================

/**
 * Formatiert ein Datum als deutsches Datumsformat: TT.MM.JJJJ
 */
function formatiereDatum(datum) {
  if (!datum) return '';
  const d = new Date(datum);
  const tag = String(d.getDate()).padStart(2, '0');
  const monat = String(d.getMonth() + 1).padStart(2, '0');
  const jahr = d.getFullYear();
  return `${tag}.${monat}.${jahr}`;
}

/**
 * Gibt einen Dateinamen-sicheren String zurück (keine Sonderzeichen, keine Leerzeichen)
 */
function sichereDateiname(text) {
  return text
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_\-]/g, '')
    .substring(0, 50);
}

/**
 * Findet oder erstellt einen Unterordner in Google Drive.
 * @param {Folder} elternOrdner - Übergeordneter Ordner
 * @param {string} name - Name des Unterordners
 * @returns {Folder}
 */
function holOderErstelleOrdner(elternOrdner, name) {
  const vorhandene = elternOrdner.getFoldersByName(name);
  if (vorhandene.hasNext()) {
    return vorhandene.next();
  }
  return elternOrdner.createFolder(name);
}

/**
 * Gibt den Wurzelordner "Retterpackladen/Berichte" in Drive zurück.
 * Erstellt ihn, falls er noch nicht existiert.
 */
function getBerichteOrdner() {
  const root = DriveApp.getRootFolder();
  const hauptOrdner = holOderErstelleOrdner(root, 'Retterpackladen');
  return holOderErstelleOrdner(hauptOrdner, 'Berichte');
}

/**
 * Sendet oder speichert eine E-Mail als Entwurf, abhängig von den Einstellungen.
 * @param {string} empfaenger - E-Mail-Adresse
 * @param {string} betreff - Betreff
 * @param {string} textHtml - HTML-Inhalt der E-Mail
 * @param {Blob} anhang - PDF-Anhang (optional)
 */
function sendeOderEntwurf(empfaenger, betreff, textHtml, anhang) {
  const optionen = {
    htmlBody: textHtml,
    name: getEinstellung('E-Mail-Absendername'),
  };
  if (anhang) {
    optionen.attachments = [anhang];
  }

  if (automatischSenden()) {
    GmailApp.sendEmail(empfaenger, betreff, '', optionen);
    Logger.log('E-Mail gesendet an: ' + empfaenger);
  } else {
    // Als Entwurf speichern
    const rohText = textHtml.replace(/<[^>]+>/g, ''); // Fallback-Plaintext
    GmailApp.createDraft(empfaenger, betreff, rohText, optionen);
    Logger.log('Entwurf erstellt für: ' + empfaenger);
  }
}
