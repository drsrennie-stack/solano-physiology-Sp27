/**
 * BIO 005 clicker. Dr. Sharilyn Rennie.
 * Stores anonymous votes in the Google Sheet this script is attached to.
 * No names, emails or student IDs are collected. Each phone gets a random device code.
 *
 * Setup (once): see SETUP.md in this folder.
 *
 * Calls (all GET, so they work from GitHub Pages):
 *   ?action=vote&session=L01-2027-01-19&card=13&device=abc123&choice=d
 *   ?action=counts&session=L01-2027-01-19&card=13
 *   ?action=reset&session=L01-2027-01-19&card=13&key=YOUR_TEACHER_KEY
 */

var SHEET_NAME = 'votes';

function doGet(e) {
  var p = (e && e.parameter) || {};
  var out;
  try {
    if (p.action === 'vote') out = vote_(p);
    else if (p.action === 'counts') out = counts_(p);
    else if (p.action === 'reset') out = reset_(p);
    else out = { ok: true, app: 'BIO 005 clicker' };
  } catch (err) {
    out = { ok: false, error: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['time', 'session', 'card', 'device', 'choice']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function clean_(v, max) {
  return String(v || '').replace(/[^A-Za-z0-9_\-,.]/g, '').slice(0, max || 40);
}

function vote_(p) {
  var session = clean_(p.session), card = clean_(p.card, 10), device = clean_(p.device, 24), choice = clean_(p.choice, 30).toLowerCase();
  if (!session || !card || !device || !choice) return { ok: false, error: 'missing' };
  if (!/^([a-e]|[udn](,[udn]){0,7})$/.test(choice)) return { ok: false, error: 'bad choice' };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    sheet_().appendRow([new Date(), session, card, device, choice]);
  } finally {
    lock.releaseLock();
  }
  CacheService.getScriptCache().remove('c:' + session + ':' + card);
  return { ok: true };
}

function counts_(p) {
  var session = clean_(p.session), card = clean_(p.card, 10);
  var cache = CacheService.getScriptCache();
  var key = 'c:' + session + ':' + card;
  var hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  var rows = sheet_().getDataRange().getValues();
  var latest = {};
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (String(r[1]) !== session || String(r[2]) !== card) continue;
    if (r[3] === '*reset*') { latest = {}; continue; }
    latest[r[3]] = String(r[4]); // the last vote from each phone counts
  }
  var tally = {}, n = 0;
  Object.keys(latest).forEach(function (d) {
    var c = latest[d];
    n++;
    tally[c] = (tally[c] || 0) + 1;
  });
  var out = { ok: true, n: n, tally: tally };
  cache.put(key, JSON.stringify(out), 2);
  return out;
}

function reset_(p) {
  var want = PropertiesService.getScriptProperties().getProperty('TEACHER_KEY');
  if (!want || p.key !== want) return { ok: false, error: 'key' };
  var session = clean_(p.session), card = clean_(p.card, 10);
  sheet_().appendRow([new Date(), session, card, '*reset*', '']);
  CacheService.getScriptCache().remove('c:' + session + ':' + card);
  return { ok: true };
}
