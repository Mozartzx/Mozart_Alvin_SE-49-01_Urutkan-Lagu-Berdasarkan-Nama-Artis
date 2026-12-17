import '@fontsource-variable/inter/wght.css';
import './style.css';
import { assertSortedResult, compareArtists, comparisonCount, strategies } from './sort.js';
import { scenarios, sizes } from './benchmark.js';
import { drawChart } from './chart.js';

const byId = (id) => document.getElementById(id);
const integer = new Intl.NumberFormat('id-ID');
const duration = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const date = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const pageSize = 8;
const descriptions = {
  best: 'Kedua algoritma menerima urutan A–Z yang sama',
  average: 'Kedua algoritma menerima susunan acak yang sama per putaran',
  worst: 'Susunan berat khusus tiap algoritma, dengan lagu yang sama',
};
const resultKey = 'aka-topik-03-benchmark-v2';
const themeKey = 'aka-topik-03-theme';

let library = [];
let visibleTracks = [];
let page = 0;
let scenario = document.querySelector('[name="scenario"]:checked').value;
let measurement = null;
let worker = null;
let theme = readStorage(themeKey);

function readStorage(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function writeStorage(key, value) {
  try { localStorage.setItem(key, value); } catch { /* App still works without storage. */ }
}

function updateTheme() {
  const active = theme ?? 'dark';
  document.documentElement.dataset.theme = active;
  const button = byId('theme-button');
  const label = active === 'dark' ? 'Tema terang' : 'Tema gelap';
  button.setAttribute('aria-label', label);
  button.title = label;
  button.querySelector('.theme-icon').textContent = active === 'dark' ? '☀︎' : '☾';
  renderChart();
}

function renderRoute() {
  const route = location.hash === '#pengujian' ? 'pengujian' : 'katalog';
  byId('katalog').hidden = route !== 'katalog';
  byId('pengujian').hidden = route !== 'pengujian';
  for (const link of document.querySelectorAll('[data-page]')) {
    if (link.dataset.page === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (route === 'pengujian') renderChart();
}

function trackCell(text, className) {
  const cell = document.createElement('td');
  cell.textContent = text;
  if (className) cell.className = className;
  return cell;
}

function trackTime(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function renderPagination() {
  const count = Math.ceil(visibleTracks.length / pageSize);
  const current = page + 1;
  const firstNearby = Math.max(2, Math.min(current - 1, count - 3));
  const lastNearby = Math.min(count - 1, firstNearby + 2);
  const slots = [1];
  if (firstNearby > 2) slots.push(null);
  for (let number = firstNearby; number <= lastNearby; number++) slots.push(number);
  if (lastNearby < count - 1) slots.push(null);
  if (count > 1) slots.push(count);

  const numbers = byId('page-numbers');
  const restoreFocus = numbers.contains(document.activeElement);
  const fragment = document.createDocumentFragment();
  for (const number of slots) {
    if (number === null) {
      const gap = document.createElement('span');
      gap.className = 'page-ellipsis';
      gap.textContent = '…';
      gap.setAttribute('aria-hidden', 'true');
      fragment.append(gap);
      continue;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button page-number';
    button.dataset.pageIndex = number - 1;
    button.textContent = integer.format(number);
    button.setAttribute('aria-label', `Halaman ${integer.format(number)}`);
    if (number === current) button.setAttribute('aria-current', 'page');
    fragment.append(button);
  }
  numbers.replaceChildren(fragment);
  if (restoreFocus) numbers.querySelector('[aria-current="page"]')?.focus({ preventScroll: true });
  const position = byId('page-position');
  position.textContent = `${integer.format(current)} / ${integer.format(count)}`;
  position.removeAttribute('hidden');
  byId('previous').disabled = page === 0;
  byId('next').disabled = current === count;
}

function renderCatalog() {
  const start = page * pageSize;
  const end = Math.min(start + pageSize, visibleTracks.length);
  const fragment = document.createDocumentFragment();
  for (let index = start; index < end; index++) {
    const track = visibleTracks[index];
    const row = document.createElement('tr');
    const position = trackCell(integer.format(index + 1), 'row-number');
    const title = document.createElement('td');
    const group = document.createElement('div');
    group.className = 'track-title';
    const icon = document.createElement('span');
    icon.className = 'record';
    icon.setAttribute('aria-hidden', 'true');
    const name = document.createElement('span');
    name.textContent = track.title;
    title.title = track.album ? `${track.title} (${track.album})` : track.title;
    group.append(icon, name);
    title.append(group);
    const arts = trackCell(track.artists.replaceAll(';', ' / '), 'artist-name');
    arts.title = arts.textContent;
    row.append(position, title, arts, trackCell(trackTime(track.duration), 'duration-cell'));
    fragment.append(row);
  }
  byId('tracks-body').replaceChildren(fragment);
  byId('page-label').textContent = `${integer.format(start + 1)}–${integer.format(end)} dari ${integer.format(visibleTracks.length)} lagu`;
  renderPagination();
}

function resetCatalog() {
  visibleTracks = library.slice(0, Number(byId('catalog-size').value));
  page = 0;
  byId('library-order').textContent = 'Urutan sampel';
  delete byId('library-order').dataset.sorted;
  byId('sort-metrics').hidden = true;
  byId('sort-meta').textContent = 'Pilih algoritma untuk mengukur waktu urut';
  renderCatalog();
}

function sortCatalog() {
  const key = document.querySelector('[name="strategy"]:checked').value;
  const strategy = strategies[key];
  const input = library.slice(0, Number(byId('catalog-size').value));
  const copy = input.slice();
  const start = performance.now();
  const sorted = strategy.sort(copy, compareArtists);
  const elapsed = performance.now() - start;
  try {
    assertSortedResult(input, sorted);
    byId('sort-count').textContent = integer.format(comparisonCount(strategy, input));
    byId('sort-time').textContent = `${duration.format(elapsed)} ms`;
    byId('sort-meta').textContent = `${strategy.label}, ${integer.format(input.length)} lagu`;
    byId('sort-metrics').hidden = false;
    byId('library-order').textContent = 'Artis A–Z';
    byId('library-order').dataset.sorted = 'true';
    visibleTracks = sorted;
    page = 0;
    renderCatalog();
  } catch (error) {
    byId('sort-metrics').hidden = true;
    byId('sort-meta').textContent = `Gagal mengurutkan. ${error.message}`;
  }
}

function currentRows() {
  return measurement?.results.filter((result) => result.scenario === scenario) ?? [];
}

function renderChart() {
  const canvas = byId('chart');
  const rows = currentRows();
  if (rows.length === 0 || canvas.hidden || byId('pengujian').hidden) return;
  const rect = canvas.getBoundingClientRect();
  if (rect.width > 0) drawChart(canvas, rows, { width: rect.width, height: rect.height, scale: Math.min(devicePixelRatio, 3) });
}

function renderBenchmark() {
  byId('scenario-description').textContent = descriptions[scenario];
  const rows = currentRows();
  const populated = rows.length > 0;
  byId('chart').hidden = !populated;
  byId('chart-footer').hidden = !populated;
  byId('empty-chart').hidden = populated || Boolean(worker);
  if (!populated) return;
  const fragment = document.createDocumentFragment();
  for (const result of rows) {
    const row = document.createElement('tr');
    row.append(trackCell(integer.format(result.size)));
    for (const id of ['shell', 'merge']) {
      const cell = trackCell(`${duration.format(result[id].time)} ms`);
      const count = document.createElement('small');
      count.textContent = `${integer.format(result[id].comparisons)} perbandingan`;
      cell.append(count);
      row.append(cell);
    }
    fragment.append(row);
  }
  byId('results-body').replaceChildren(fragment);
  renderChart();
}

function setBenchmarkStatus(measuredAt) {
  byId('benchmark-status').textContent = `Hasil pengujian ${date.format(new Date(measuredAt))}`;
}

function runExperiment() {
  if (worker || library.length === 0) return;
  const button = byId('benchmark-button');
  const progress = byId('benchmark-progress');
  button.disabled = true;
  button.textContent = 'Sedang menguji…';
  progress.removeAttribute('value');
  progress.hidden = false;
  byId('empty-chart').hidden = true;
  byId('benchmark-status').textContent = 'Menyiapkan sampel dan pemanasan';

  function finish(error) {
    worker?.terminate();
    worker = null;
    progress.hidden = true;
    byId('empty-chart').hidden = Boolean(measurement);
    button.disabled = false;
    button.textContent = 'Uji ulang';
    if (error) byId('benchmark-status').textContent = `Pengujian gagal. ${error}`;
  }

  try {
    worker = new Worker(new URL('./benchmark-worker.js', import.meta.url), { type: 'module' });
    worker.addEventListener('error', () => finish('Muat ulang halaman dan coba lagi.'));
    worker.addEventListener('message', ({ data }) => {
      if (data.error) finish(data.error);
      else if (data.results) {
        measurement = data;
        writeStorage(resultKey, JSON.stringify(measurement));
        renderBenchmark();
        setBenchmarkStatus(data.measuredAt);
        finish();
      } else {
        progress.max = data.total;
        progress.value = data.done;
        byId('benchmark-status').textContent = `Mengukur kombinasi ukuran dan skenario (${data.done}/${data.total})`;
      }
    });
    worker.postMessage(library);
  } catch (error) {
    finish(error.message);
  }
}

function download(url, name) {
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function exportCsv() {
  if (!measurement) return;
  const header = 'skenario,jumlah_lagu,shell_median_ms,merge_median_ms,shell_median_perbandingan,merge_median_perbandingan,waktu_pengujian';
  const lines = measurement.results.map((row) => [row.scenario, row.size, row.shell.time.toFixed(6), row.merge.time.toFixed(6), row.shell.comparisons, row.merge.comparisons, measurement.measuredAt].join(','));
  const file = new Blob([[header, ...lines].join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' });
  download(URL.createObjectURL(file), 'hasil-pengujian-aka.csv');
}

function exportImage() {
  const rows = currentRows();
  if (!rows.length) return;
  const canvas = document.createElement('canvas');
  drawChart(canvas, rows, { width: 1000, height: 480, scale: 1.5, exportTitle: true });
  canvas.toBlob((blob) => {
    if (blob) download(URL.createObjectURL(blob), `grafik-${scenario}.png`);
  });
}

async function loadCatalog() {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}data/spotify-sample.json`);
    if (!response.ok) throw new Error('File data tidak tersedia.');
    library = await response.json();
    for (const size of sizes) byId('catalog-size').append(new Option(`${integer.format(size)} lagu`, size));
    byId('library-state').textContent = `${integer.format(library.length)} lagu dalam katalog sampel`;
    byId('catalog-size').disabled = false;
    byId('sort-button').disabled = false;
    byId('benchmark-button').disabled = false;
    resetCatalog();
  } catch (error) {
    byId('library-state').textContent = `Gagal memuat katalog. ${error.message}`;
    byId('page-label').textContent = 'Data belum tersedia';
    byId('benchmark-status').textContent = 'Muat ulang halaman untuk mencoba memuat data';
  }
}

try {
  const saved = JSON.parse(readStorage(resultKey));
  if (saved?.results?.length === sizes.length * Object.keys(scenarios).length) {
    measurement = saved;
    setBenchmarkStatus(measurement.measuredAt);
    byId('benchmark-button').textContent = 'Uji ulang';
  }
} catch { /* Ignore stale results. */ }

byId('theme-button').addEventListener('click', () => {
  theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  writeStorage(themeKey, theme);
  updateTheme();
});
window.addEventListener('hashchange', renderRoute);
byId('catalog-size').addEventListener('change', resetCatalog);
byId('sort-button').addEventListener('click', sortCatalog);
byId('previous').addEventListener('click', () => { page--; renderCatalog(); });
byId('next').addEventListener('click', () => { page++; renderCatalog(); });
byId('page-numbers').addEventListener('click', ({ target }) => {
  const button = target.closest('[data-page-index]');
  if (!button) return;
  const selectedPage = Number(button.dataset.pageIndex);
  if (selectedPage === page) return;
  page = selectedPage;
  renderCatalog();
});
byId('benchmark-button').addEventListener('click', runExperiment);
byId('export-csv').addEventListener('click', exportCsv);
byId('export-png').addEventListener('click', exportImage);
byId('case-controls').addEventListener('change', ({ target }) => {
  scenario = target.value;
  renderBenchmark();
});
new ResizeObserver(renderChart).observe(byId('chart').parentElement);

updateTheme();
renderRoute();
renderBenchmark();
loadCatalog();
