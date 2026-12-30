const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {spawn} = require('node:child_process');

const root = path.join(__dirname, '..');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png'};

function startServer(){
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    let file = url.pathname === '/' ? '/index.html' : url.pathname;
    const full = path.join(root, file);
    if (!full.startsWith(root) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
      res.writeHead(404); res.end('missing'); return;
    }
    res.writeHead(200, {'Content-Type': mime[path.extname(full)] || 'application/octet-stream'});
    fs.createReadStream(full).pipe(res);
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function withPage(run){
  const playwright = require('playwright');
  const browser = await playwright.chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    args: ['--no-sandbox','--disable-gpu']
  });
  const page = await browser.newPage();
  try { await run(page); }
  finally { await browser.close(); }
}

let server, origin;
before(async () => {
  server = await startServer();
  origin = 'http://127.0.0.1:' + server.address().port;
});
after(async () => { await new Promise(resolve => server.close(resolve)); });

async function clickPill(page, group, value){
  await page.click('#' + group + ' button[data-v="' + value + '"]');
}

async function boardText(page){
  return page.locator('#board').innerText();
}

test('existing rating scenarios still render their established paths', async () => {
  await withPage(async page => {
    await page.goto(origin + '/');
    await clickPill(page, 'cert', 'private');
    await clickPill(page, 'cls', 'RH');
    await clickPill(page, 'goal', 'ppl');
    let text = await boardText(page);
    assert.match(text, /PRIVATE PILOT ADDING AN ADDITIONAL CATEGORY/);
    assert.match(text, /Private Helicopter → Private Airplane \(ASEL\)/);
    assert.match(text, /61\.63 applies to additional ratings other than at the ATP certification level/);

    await clickPill(page, 'cls', 'GL');
    text = await boardText(page);
    assert.match(text, /PRIVATE PILOT ADDING AN ADDITIONAL CATEGORY/);
    assert.match(text, /does not exempt glider ratings/);

    await clickPill(page, 'cert', 'commercial');
    await clickPill(page, 'cls', 'ASEL');
    await clickPill(page, 'goal', 'amel');
    text = await boardText(page);
    assert.match(text, /ADDITIONAL CLASS|COMMERCIAL PILOT ADDING AN ADDITIONAL CLASS/);
    assert.match(text, /balloon-to-airship exception/);

    await clickPill(page, 'cert', 'private');
    await clickPill(page, 'cls', 'ASEL');
    await clickPill(page, 'goal', 'amel');
    text = await boardText(page);
    assert.match(text, /COMMERCIAL CERTIFICATE · NEW CLASS \(AMEL\) AT A NEW LEVEL/);
    assert.match(text, /61\.123/);
  });
});

test('special paths, retest search, notes, and toolkit navigation work', async () => {
  await withPage(async page => {
    await page.goto(origin + '/');
    assert.equal(await page.locator('a.toolkit-home').getAttribute('href'), 'https://generalhype718.github.io/');
    assert.ok(await page.locator('button[data-notes="send"]').count() >= 1);

    await page.fill('#path-search', 'retest');
    let text = await boardText(page);
    assert.match(text, /RETEST AFTER FAILED KNOWLEDGE OR PRACTICAL TEST/);
    assert.match(text, /A\.77/);
    assert.match(text, /not a waiting period before retesting/);
    assert.match(text, /61\.49\(b\)/);
    assert.match(await page.locator('#search-status').innerText(), /Retest after failed knowledge or practical test/);
    assert.equal(await page.locator('#special button[data-v="retest"]').count(), 1);
    assert.equal(await page.locator('#special button').count(), 1);

    await page.fill('#path-search', '');
    await clickPill(page, 'special', 'foreign');
    text = await boardText(page);
    assert.match(text, /FOREIGN LICENSE BASIS/);
    assert.match(text, /61\.75/);
    assert.match(text, /U\.S\. student pilot certificate/);
    assert.match(text, /private pilot privileges only/);
    assert.match(text, /49 CFR Part 1552/);
    assert.match(text, /never a substitute for foreign-license eligibility/);

    await clickPill(page, 'special', 'nonfaa');
    text = await boardText(page);
    assert.match(text, /NON-FAA INSTRUCTOR TRAINING CREDIT/);
    assert.match(text, /61\.41/);
    assert.match(text, /only to endorse that the training was given/);
    assert.match(text, /not 61\.73 military competency/);

    await clickPill(page, 'special', 'military');
    text = await boardText(page);
    assert.match(text, /MILITARY COMPETENCY/);
    assert.match(text, /not automatic credit for any military training/);
    assert.match(text, /military competency aeronautical knowledge test/);
    assert.match(text, /61\.73\(b\)/);
    assert.match(text, /61\.73\(h\)/);
    assert.match(text, /61\.73 vs 61\.41/);

    await page.click('button[data-notes="copy"]');
    const notes = await page.evaluate(() => window.buildNotesText());
    assert.match(notes, /MILITARY COMPETENCY/);
    assert.match(notes, /Military competency \(61\.73\)/);
  });
});

test('retest reference card is searchable from the existing hash route', async () => {
  await withPage(async page => {
    await page.goto(origin + '/#/endorse?e=retest');
    const text = await page.locator('#reference-view').innerText();
    assert.match(text, /Retest after failed knowledge or practical test/);
    assert.match(text, /A\.77/);
    assert.match(text, /not a waiting period before retesting/);
    assert.equal(await page.locator('#planner-view').isHidden(), true);
  });
});
