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
 * Blessings wall: tick "Show on wall" next to a message and it appears on the site (nothing shows unapproved).
 * After editing this file, redeploy: Deploy → Manage deployments → Edit → New version.
 */
var HEADERS = ['Received', 'Name', 'Phone', 'Guests', 'Attending', 'Functions', 'Message', 'Invited as', 'Language', 'Show on wall'];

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
      clean((p.events || []).join(', ')), clean(p.message), clean(p.invitedAs), clean(p.lang), false
    ]);
    if (p.message) sh.getRange(sh.getLastRow(), HEADERS.length).insertCheckboxes();
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// GET ?wishes=1&slug=riddhima-yash → approved blessings for the site's wall
function doGet(e) {
  var slug = String((e.parameter && e.parameter.slug) || '').replace(/[^\w-]/g, '').slice(0, 60);
  var sh = slug && SpreadsheetApp.getActiveSpreadsheet().getSheetByName(slug), wishes = [];
  if (sh && sh.getLastRow() > 1) {
    sh.getRange(2, 1, sh.getLastRow() - 1, HEADERS.length).getValues().forEach(function (r) {
      if (r[9] === true && r[6]) wishes.push({ name: String(r[1]).slice(0, 60), text: String(r[6]).replace(/^'/, '').slice(0, 280) });
    });
  }
  return ContentService.createTextOutput(JSON.stringify({ wishes: wishes.reverse().slice(0, 40) })).setMimeType(ContentService.MimeType.JSON);
}
