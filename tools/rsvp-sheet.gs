/**
 * RSVP collector for welcometo.wedding sites (Google Apps Script).
 *
 * Setup (5 minutes, free):
 *  1. Create a Google Sheet → Extensions → Apps Script → paste this file → Save.
 *  2. Deploy → New deployment → type "Web app"
 *       Execute as: Me    Who has access: Anyone
 *  3. Copy the web app URL into the wedding page:  rsvp: { endpoint: 'https://script.google.com/macros/s/…/exec' }
 *
 * Each RSVP becomes one row in a tab named after the wedding slug, so one sheet can serve many weddings.
 */
var HEADERS = ['Received', 'Name', 'Phone', 'Guests', 'Attending', 'Functions', 'Message', 'Invited as', 'Language'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var p = JSON.parse(e.postData.contents);
    var slug = String(p.slug || 'rsvps').replace(/[^\w-]/g, '').slice(0, 60) || 'rsvps';
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(slug) || ss.insertSheet(slug);
    if (sh.getLastRow() === 0) sh.appendRow(HEADERS).setFrozenRows(1);
    var clean = function (v) { v = String(v == null ? '' : v).slice(0, 1000); return /^[=+\-@]/.test(v) ? "'" + v : v; };
    sh.appendRow([
      new Date(), clean(p.name), clean(p.phone), Number(p.party) || 0, p.declined ? 'No' : 'Yes',
      clean((p.events || []).join(', ')), clean(p.message), clean(p.invitedAs), clean(p.lang)
    ]);
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
