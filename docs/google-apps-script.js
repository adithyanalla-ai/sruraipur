/**
 * Google Sheets lead receiver.
 * 1. Create a Sheet. Extensions → Apps Script → paste this file.
 * 2. Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 * 3. Put the /exec URL in GOOGLE_SHEETS_WEBHOOK_URL.
 * The site only shows "success" to a student if this returns HTTP 200.
 */
const COLS = ["leadId","createdAt","origin","type","fullName","mobile","state","city","qualification","percentage","program","admissionYear","preferredTime","source","campaign","utm_source","utm_medium","utm_campaign","utm_content","utm_term","gclid","fbclid","landingPath","referrer","consentGiven","consentVersion","consentAt"];
function doPost(e) {
  const lead = JSON.parse(e.postData.contents);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sh.getLastRow() === 0) sh.appendRow(COLS);
  sh.appendRow(COLS.map(function (c) { return lead[c] === undefined ? "" : lead[c]; }));
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
