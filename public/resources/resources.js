const form = document.querySelector('#resource-search');
const input = document.querySelector('#resource-query');
const status = document.querySelector('#result-count');
const results = document.querySelector('#resource-results');

let catalog = [];
let pagefindModule;
let searchVersion = 0;
let timer;
let ready = false;

function validLink(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

function showResources(items, hasQuery) {
  const list = document.createDocumentFragment();
  for (const item of items) {
    const row = document.createElement('li');
    const title = document.createElement('h2');
    const source = document.createElement('a');
    source.className = 'resource-title';
    source.href = item.url;
    source.textContent = item.title;
    title.append(source);

    const description = document.createElement('p');
    description.textContent = item.description;
    const license = document.createElement('a');
    license.className = 'resource-license';
    license.href = item.licenseUrl;
    license.textContent = item.license;
    license.setAttribute('aria-label', item.title + ' 이용 조건 · ' + item.license);
    row.append(title, description, license);
    list.append(row);
  }

  results.replaceChildren(list);
  if (!items.length && hasQuery) {
    status.textContent = '찾은 자료가 없습니다. 다른 제목이나 주제어로 검색해 보세요.';
  } else {
    status.textContent = (hasQuery ? '검색 결과 ' : '전체 자료 ') + items.length + '개';
  }
}

function normalize(value) {
  return value.normalize('NFKC').toLocaleLowerCase('ko').trim();
}

function catalogMatches(query) {
  const terms = normalize(query).split(/\s+/u);
  return catalog.filter(item => {
    const text = normalize([item.title, item.description, ...item.keywords].join(' '));
    return terms.every(term => text.includes(term));
  });
}

async function findResources(query) {
  // Local previews can use the same reviewed catalog before a search index is built.
  pagefindModule ??= import('./pagefind/pagefind.js').catch(() => null);
  const engine = await pagefindModule;
  const matches = catalogMatches(query);
  if (!engine) return matches;

  try {
    const { results: hits } = await engine.search(query);
    const records = await Promise.all(hits.map(hit => hit.data()));
    const byUrl = new Map(catalog.map(item => [item.url, item]));
    const ranked = records.map(record => byUrl.get(record.meta?.url)).filter(Boolean);
    // Keep literal Korean fragments searchable even if the index tokenizes them differently.
    return Array.from(new Set([...ranked, ...matches]));
  } catch {
    return matches;
  }
}

async function refresh(version) {
  if (!ready) return;
  const query = input.value.trim();
  const items = query ? await findResources(query) : catalog;
  if (version === searchVersion) showResources(items, Boolean(query));
}

function scheduleSearch(delay) {
  clearTimeout(timer);
  const version = ++searchVersion;
  if (delay) timer = setTimeout(() => refresh(version), delay);
  else refresh(version);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  scheduleSearch(0);
});
input.addEventListener('input', event => {
  if (!event.isComposing) scheduleSearch(input.value ? 140 : 0);
});
input.addEventListener('compositionend', () => scheduleSearch(140));

async function loadCatalog() {
  status.textContent = '수업 자료를 불러오는 중입니다.';
  try {
    const response = await fetch('./catalog.json');
    if (!response.ok) throw new Error('Catalog request failed');
    const items = await response.json();
    catalog = items.filter(item => item && typeof item.title === 'string' &&
      typeof item.description === 'string' && Array.isArray(item.keywords) &&
      typeof item.license === 'string' && validLink(item.url) && validLink(item.licenseUrl));
    ready = true;
    scheduleSearch(0);
  } catch {
    status.textContent = '수업 자료를 불러올 수 없습니다. 페이지를 새로고침해 주세요.';
  }
}

loadCatalog();
