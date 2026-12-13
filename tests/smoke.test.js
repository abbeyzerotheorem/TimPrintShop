'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.join(__dirname, '..');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const mainJs = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const preloadJs = fs.readFileSync(path.join(root, 'preload.js'), 'utf8');

// 1. The whole renderer script must parse.
const start = indexHtml.lastIndexOf('<script>');
const end = indexHtml.lastIndexOf('</script>');
assert(start > 0 && end > start, 'main script tag not found');
const script = indexHtml.slice(start + '<script>'.length, end);
new Function(script);

// 2. Key features must be wired up.
for (const needle of [
  'function deleteDoc',
  'function bulkDelete',
  'function markCancelled',
  'function createCreditNote',
  'function recordPaymentOnDoc',
  'function paymentsPanelHtml',
  'function autosaveDraft',
  'function confirmDiscard',
  'function discardDraft',
  'function exportReportsCsv',
  'function saveBlob',
  'pageTexts',
  'function dashApplyRange',
  'function customerQuote',
  'function jobCalculator',
  'function jobCalcData',
  'function jobToDoc',
  'Job Calculator',
  'PVC Print',
  'A0 Print — custom rate',
  'A6 Print — custom rate',
  'function expenses',
  'function saveExpense',
  'function exportEncryptedBackup',
  'function decryptBackupWrapper',
  'function normalizeDb',
  'function processRecurring',
  'Expired Quotes',
  'histFrom',
  'tps-last-backup',
  'tps-draft-v1'
]) {
  assert(indexHtml.includes(needle), 'missing feature marker: ' + needle);
}
assert(!indexHtml.includes('<span>1 / 1</span>'), 'hardcoded preview page number still present');
for (const removed of ['emailDraft', 'whatsappDraft', 'sendDoc', 'phoneIntl', 'mailto:', 'wa.me', 'Load sample quote', 'function sample()', 'vcPaperSize', 'jobPaperChanged', 'copyDoc', 'dashCopy', 'histCopy', 'docText', "'Duplicate'", 'duplicate=false']) {
  assert(!indexHtml.includes(removed), 'email/WhatsApp sending was removed but found again: ' + removed);
}
assert(!indexHtml.includes("d.status==='Paid'?0:d.status==='Partially Paid'?c.total-Number(d.paid):c.total"), 'legacy balance formula still present');

// 3. Electron: native save dialog + sandbox hardening.
assert(mainJs.includes("ipcMain.handle('save-file'"), 'save-file IPC handler missing');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
assert(pkg.build.afterPack === './after-pack.js', 'afterPack icon hook missing from build config');
assert(pkg.build.nsis.include === 'build/installer.nsh', 'custom NSIS include missing from build config');
assert(fs.existsSync(path.join(root, 'icon.ico')), 'icon.ico missing');
assert(fs.existsSync(path.join(root, 'after-pack.js')), 'after-pack.js missing');
assert(fs.readFileSync(path.join(root, 'build/installer.nsh'), 'utf8').includes('ClearIconCache'), 'installer icon-cache refresh missing');
assert(mainJs.includes('sandbox: true'), 'sandbox should be enabled');
assert(preloadJs.includes('saveFile'), 'preload saveFile bridge missing');

// 4. Pure money maths (extracted from the renderer and run with a stub db).
const calcStart = script.indexOf('function vatRate()');
const calcEnd = script.indexOf('function errors(');
assert(calcStart > 0 && calcEnd > calcStart, 'calc block not found');
const sandbox = { db: { business: { vatRate: 15 } }, console };
vm.runInNewContext(
  script.slice(calcStart, calcEnd) + '\n;globalThis.__x = { calc, lineAmount, receivedAmt, balanceDue, paymentsSum };',
  sandbox
);
const { calc, lineAmount, receivedAmt, balanceDue } = sandbox.__x;
const approx = (a, b, msg) => assert(Math.abs(a - b) < 0.005, msg + ': expected ' + b + ', got ' + a);

// Legacy VAT-exclusive behaviour is unchanged.
let c = calc({ items: [{ qty: 2, price: 100 }], discount: 0, discountType: 'percent', vat: true });
approx(c.subtotal, 200, 'excl subtotal');
approx(c.vat, 30, 'excl vat');
approx(c.total, 230, 'excl total');

// VAT-inclusive pricing: R200 incl VAT at 15% -> R173.91 + R26.09.
c = calc({ items: [{ qty: 1, price: 200 }], discount: 0, discountType: 'percent', vat: true, pricesIncludeVat: true });
approx(c.taxable, 200 / 1.15, 'incl taxable');
approx(c.vat, 200 - 200 / 1.15, 'incl vat');
approx(c.total, 200, 'incl total');

// Per-line discount and VAT-exempt lines.
const line = { qty: 1, price: 100, discount: 10 };
approx(lineAmount(line), 90, 'line amount after line discount');
c = calc({ items: [{ qty: 1, price: 100, vatExempt: true }], discount: 0, discountType: 'percent', vat: true });
approx(c.vat, 0, 'exempt vat');
approx(c.total, 100, 'exempt total');

// Payments-aware balances.
const inv = { type: 'Invoice', status: 'Partially Paid', paid: 50, vat: false, discount: 0, discountType: 'percent', items: [{ qty: 1, price: 200 }], payments: [] };
approx(receivedAmt(inv), 50, 'legacy received');
approx(balanceDue(inv), 150, 'legacy balance');
inv.payments = [{ amount: 120 }, { amount: 30 }];
approx(receivedAmt(inv), 150, 'ledger received overrides legacy paid');
approx(balanceDue(inv), 50, 'ledger balance');
inv.status = 'Cancelled';
approx(balanceDue(inv), 0, 'cancelled balance');

// 5. Encrypted backup round-trip (Node WebCrypto stands in for the browser).
(async () => {
  const encStart = script.indexOf('function bytesToB64');
  const encEnd = script.indexOf('function normalizeDb()');
  assert(encStart > 0 && encEnd > encStart, 'encryption helpers not found');
  const encSandbox = { console, crypto: globalThis.crypto, btoa, atob, TextEncoder, TextDecoder, prompt: () => null, saveBlob: async () => 'saved', showLoading: () => {}, hideLoading: () => {}, say: () => {}, toast: () => {}, today: () => '2026-01-01', db: {} };
  vm.runInNewContext(
    script.slice(encStart, encEnd) + '\n;globalThis.__enc = { encryptBackupText, decryptBackupWrapper };',
    encSandbox
  );
  const plain = JSON.stringify({ hello: 'world', amount: 123 });
  const wrapper = await encSandbox.__enc.encryptBackupText(plain, 'correct horse battery');
  assert(wrapper.tpsEncryptedBackup === true, 'wrapper flag missing');
  assert(!JSON.stringify(wrapper).includes('world'), 'plaintext leaked into encrypted wrapper');
  const back = await encSandbox.__enc.decryptBackupWrapper(wrapper, 'correct horse battery');
  assert.strictEqual(back, plain, 'decrypted backup differs');
  let wrongThrew = false;
  try { await encSandbox.__enc.decryptBackupWrapper(wrapper, 'wrong password'); } catch { wrongThrew = true; }
  assert(wrongThrew, 'wrong password should fail to decrypt');
  console.log('smoke tests passed');
})().catch((e) => { console.error(e); process.exit(1); });
