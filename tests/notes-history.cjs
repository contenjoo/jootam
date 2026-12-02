// Run with local Google Chrome installed:
//   npm install --no-save --package-lock=false playwright-core
//   node --test tests/notes-history.cjs
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { readFileSync } = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const test = require('node:test');
const { chromium } = require('playwright-core');

const entryTitles = '#entries article > a:first-child';
const storageKey = 'jootam.tab.v2:/';

async function addSource(page, title, sourceUrl) {
  if (!(await page.locator('#notes').evaluate(notes => notes.open))) {
    await page.locator('#notes summary').click();
  }
  const form = page.locator('#sourceForm');
  await form.getByLabel('문서 제목').fill(title);
  await form.getByLabel('원문 주소').fill(sourceUrl);
  await form.getByLabel('내 답의 근거가 되는 문장').fill(title + '의 근거 문장');
  await form.getByRole('button', { name: '출처 담기' }).click();
}

async function openSavedSource(page) {
  await page.locator(entryTitles).first().click();
  await page.getByText('테스트용 원문', { exact: true }).waitFor();
}

async function newNotebook(browser, siteUrl) {
  const page = await browser.newPage();
  page.setDefaultTimeout(10000);
  await page.addInitScript(() => {
    window.addEventListener('pageshow', event => {
      if (event.persisted) console.info('history test: restored ' + location.href);
    });
  });
  await page.goto(siteUrl);
  return page;
}

async function restoreCachedNotebook(page, siteUrl) {
  // A full reload would discard the unsaved records in the quota test.
  await Promise.all([
    page.waitForEvent('console', message => message.text() === 'history test: restored ' + siteUrl),
    page.goBack({ waitUntil: 'commit' }),
  ]);
}

async function expectRecords(page, visible, stored = visible) {
  // On a stale cache hit the app may reload before displaying the current snapshot.
  await page.waitForFunction(({ selector, expected }) => {
    const titles = [...document.querySelectorAll(selector)].map(link => link.textContent);
    return titles.length === expected.length && titles.every((title, i) => title === expected[i]);
  }, { selector: entryTitles, expected: visible });
  const saved = await page.evaluate(key => JSON.parse(sessionStorage.getItem(key)).entries, storageKey);
  assert.deepEqual(saved.map(source => source.title), stored);
}

test('뒤로 가기로 복원한 조사 기록', async t => {
  const app = readFileSync(path.join(__dirname, '../public/index.html'), 'utf8');
  const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (req.url === '/') res.end(app);
    else if (req.url === '/source') res.end('<p>테스트용 원문</p>');
    else { res.statusCode = 404; res.end(); }
  });
  let browser;
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const siteUrl = 'http://127.0.0.1:' + server.address().port + '/';
    const sameSiteSource = new URL('source', siteUrl);
    const otherSiteSource = new URL(sameSiteSource);
    otherSiteSource.hostname = 'localhost';
    browser = await chromium.launch({
      channel: 'chrome',
      ignoreDefaultArgs: ['--disable-back-forward-cache'],
    });

    for (const [scope, sourceUrl] of [
      ['동일 사이트', sameSiteSource.href],
      ['교차 사이트', otherSiteSource.href],
    ]) {
      await t.test(scope + ' 원문에서 뒤로 가도 최신 조사 기록을 보존한다', async () => {
        const page = await newNotebook(browser, siteUrl);
        await addSource(page, '첫째 기록', sourceUrl);
        await openSavedSource(page);
        // The student reopens Jootam in the same tab using its URL or a bookmark.
        await page.goto(siteUrl);
        await addSource(page, '둘째 기록', sourceUrl);
        await expectRecords(page, ['첫째 기록', '둘째 기록']);
        await page.goBack({ waitUntil: 'commit' });
        await page.waitForURL(sourceUrl, { waitUntil: 'commit' });
        await page.getByText('테스트용 원문', { exact: true }).waitFor();
        // Chrome may evict the old document after a newer notebook commits changes.
        await page.goBack({ waitUntil: 'commit' });
        await page.waitForURL(siteUrl, { waitUntil: 'commit' });
        await expectRecords(page, ['첫째 기록', '둘째 기록']);
        await addSource(page, '셋째 기록', sourceUrl);
        await expectRecords(page, ['첫째 기록', '둘째 기록', '셋째 기록']);
        await page.close();
      });

      await t.test(scope + ' 원문에서 돌아오면 저장 공간 부족으로 메모리에만 있는 출처도 복원한다', async () => {
        const page = await newNotebook(browser, siteUrl);
        await addSource(page, '첫째 기록', sourceUrl);
        // Fail only notebook writes in this document. Other storage and tabs stay independent.
        await page.evaluate(key => {
          const original = Storage.prototype.setItem;
          Storage.prototype.setItem = function (name, value) {
            if (this === sessionStorage && name === key) throw new DOMException('Quota exceeded', 'QuotaExceededError');
            return original.call(this, name, value);
          };
          window.restoreNotebookWrites = () => { Storage.prototype.setItem = original; };
        }, storageKey);
        await addSource(page, '둘째 기록', sourceUrl);
        await expectRecords(page, ['첫째 기록', '둘째 기록'], ['첫째 기록']);
        await openSavedSource(page);
        await restoreCachedNotebook(page, siteUrl);
        await expectRecords(page, ['첫째 기록', '둘째 기록'], ['첫째 기록']);
        await page.evaluate(() => window.restoreNotebookWrites());
        await addSource(page, '셋째 기록', sourceUrl);
        await expectRecords(page, ['첫째 기록', '둘째 기록', '셋째 기록']);
        await page.close();
      });
    }
  } finally {
    try {
      await browser?.close();
    } finally {
      if (server.listening) await new Promise(resolve => server.close(resolve));
    }
  }
});
