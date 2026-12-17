import { scenarios } from './benchmark.js';

const integer = new Intl.NumberFormat('id-ID');

export function drawChart(canvas, rows, { width, height, scale = 1, exportTitle = false } = {}) {
  const style = getComputedStyle(document.documentElement);
  const color = (key) => style.getPropertyValue(key).trim();
  const context = canvas.getContext('2d');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  context.scale(scale, scale);
  context.fillStyle = color('--chart-surface');
  context.fillRect(0, 0, width, height);

  const left = width < 500 ? 52 : 68;
  const right = width - 20;
  const top = exportTitle ? 88 : 36;
  const bottom = height - (exportTitle ? 88 : 56);
  const max = Math.max(0.001, ...rows.flatMap((row) => [row.shell.time, row.merge.time]));
  const step = 10 ** Math.floor(Math.log10(max / 4));
  const division = [1, 2, 2.5, 5, 10].find((value) => value * step >= max / 4) * step;
  const ceiling = division * 4;
  const minSize = rows[0].size;
  const maxSize = rows.at(-1).size;
  const x = (size) => left + (size - minSize) / (maxSize - minSize) * (right - left);
  const y = (time) => bottom - (time / ceiling) * (bottom - top);
  const decimal = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 5 });

  function traceSeries(series) {
    context.moveTo(x(rows[0].size), y(rows[0][series].time));
    for (let index = 1; index < rows.length; index++) {
      const previous = rows[index - 1];
      const next = rows[index];
      const middle = (x(previous.size) + x(next.size)) / 2;
      context.bezierCurveTo(middle, y(previous[series].time), middle, y(next[series].time), x(next.size), y(next[series].time));
    }
  }

  if (exportTitle) {
    context.fillStyle = color('--text');
    context.font = '600 23px "Segoe UI", sans-serif';
    context.fillText(`Waktu pengurutan · ${scenarios[rows[0].scenario]}`, left, 32);
    context.fillStyle = color('--secondary');
    context.font = '13px "Segoe UI", sans-serif';
    const method = rows[0].scenario === 'worst' ? ' · Susunan khusus per algoritma' : '';
    context.fillText(`Spotify Tracks Dataset · Median 15 putaran × 8 pengurutan${method}`, left, 55);
  }

  context.font = `${width < 500 ? 11 : 12}px Consolas, monospace`;
  context.textBaseline = 'middle';
  context.textAlign = 'right';
  for (let tick = 0; tick <= 4; tick++) {
    const yPos = y(division * tick);
    context.strokeStyle = color('--line');
    context.lineWidth = 1;
    context.setLineDash(tick === 0 ? [] : [3, 4]);
    context.beginPath();
    context.moveTo(left, yPos);
    context.lineTo(right, yPos);
    context.stroke();
    context.fillStyle = color('--secondary');
    context.fillText(decimal.format(division * tick), left - 8, yPos);
  }
  context.setLineDash([]);
  context.textAlign = 'left';
  context.fillText('Median (ms)', left, top - 19);
  context.textAlign = 'center';
  let lastLabelX = -Infinity;
  for (const row of rows) {
    const xPos = x(row.size);
    if (xPos - lastLabelX < 40 || (row.size !== maxSize && right - xPos < 36)) continue;
    context.fillText(integer.format(row.size), xPos, bottom + 17);
    lastLabelX = xPos;
  }
  context.fillText('Jumlah lagu', (left + right) / 2, bottom + 38);

  const area = context.createLinearGradient(0, top, 0, bottom);
  area.addColorStop(0, color('--chart-area-start'));
  area.addColorStop(1, color('--chart-area-end'));
  context.beginPath();
  traceSeries('shell');
  context.lineTo(right, bottom);
  context.lineTo(left, bottom);
  context.closePath();
  context.fillStyle = area;
  context.fill();

  for (const series of ['merge', 'shell']) {
    const seriesColor = color(series === 'shell' ? '--chart-line' : '--chart-reference');
    context.strokeStyle = seriesColor;
    context.fillStyle = seriesColor;
    context.lineWidth = 2.5;
    context.setLineDash(series === 'merge' ? [6, 4] : []);
    context.beginPath();
    traceSeries(series);
    context.stroke();
    context.setLineDash([]);
    for (const row of rows) {
      context.beginPath();
      context.arc(x(row.size), y(row[series].time), 3.5, 0, Math.PI * 2);
      if (series === 'merge') {
        context.fillStyle = color('--chart-surface');
        context.fill();
        context.stroke();
      } else context.fill();
    }
  }

  if (exportTitle) {
    context.textAlign = 'left';
    for (const [index, label] of ['Shell Sort', 'Merge Sort'].entries()) {
      const xPos = left + index * 136;
      context.strokeStyle = color(index === 0 ? '--chart-line' : '--chart-reference');
      context.setLineDash(index === 0 ? [] : [6, 4]);
      context.beginPath();
      context.moveTo(xPos, height - 22);
      context.lineTo(xPos + 20, height - 22);
      context.stroke();
      context.setLineDash([]);
      context.fillStyle = color('--text');
      context.fillText(label, xPos + 28, height - 22);
    }
  }
}
