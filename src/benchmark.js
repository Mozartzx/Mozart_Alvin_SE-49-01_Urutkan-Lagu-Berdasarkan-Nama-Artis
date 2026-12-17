import { assertSortedResult, compareArtists, comparisonCount, mergeSort, strategies } from './sort.js';

export const sizes = [100, 128, 256, 512, 768, 1000];
export const scenarios = { best: 'Terbaik', average: 'Rata-rata', worst: 'Terburuk' };
export const rounds = 15;
export const batchSize = 8;
export const seed = 490103;
const algorithmIds = Object.keys(strategies);

export function shuffled(tracks, randomSeed) {
  const result = tracks.slice();
  let state = randomSeed >>> 0;
  for (let index = result.length - 1; index > 0; index--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const swap = Math.floor(state / 4294967296 * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

function uniqueArtists(tracks, count) {
  const sorted = mergeSort(tracks.slice(), compareArtists);
  const unique = sorted.filter((track, index) => index === 0 || compareArtists(sorted[index - 1], track) !== 0);
  if (unique.length < count) throw new Error('Data artis unik tidak cukup untuk menjalankan kasus terburuk.');
  return unique;
}

function mergeWorst(sorted) {
  if (sorted.length < 2) return sorted;
  const odd = [];
  const even = [];
  for (let index = 0; index < sorted.length; index++) {
    const half = index % 2 ? odd : even;
    half.push(sorted[index]);
  }
  return [...mergeWorst(odd), ...mergeWorst(even)];
}

function averageSeed(size, round) {
  return seed + size * 83 + round * 1973;
}

function shellWorst(sorted) {
  const middle = Math.floor(sorted.length / 2);
  const parity = sorted.map((_, index) => sorted[index % 2 ? (index - 1) / 2 : middle + index / 2]);
  // Include the average-case orders when looking for the highest comparison count.
  const candidates = [parity, sorted.slice().reverse()];
  for (let round = 0; round < rounds * 2; round++) candidates.push(shuffled(sorted, averageSeed(sorted.length, round)));
  let selected = parity;
  let highestCount = -1;
  for (const candidate of candidates) {
    const count = comparisonCount(strategies.shell, candidate);
    if (count > highestCount) {
      highestCount = count;
      selected = candidate;
    }
  }
  return selected;
}

function benchmarkInputs(scenario, sorted, roundSeed) {
  if (scenario === 'worst') return { shell: shellWorst(sorted), merge: mergeWorst(sorted) };
  const input = scenario === 'average' ? shuffled(sorted, roundSeed) : sorted;
  return { shell: input, merge: input };
}

function elapsedPerSort(strategy, input) {
  const copies = Array.from({ length: batchSize }, () => input.slice());
  const start = performance.now();
  for (const copy of copies) strategy.sort(copy, compareArtists);
  const duration = performance.now() - start;
  for (const copy of copies) assertSortedResult(input, copy);
  return duration / batchSize;
}

function median(samples) {
  const ordered = mergeSort(samples.slice(), (a, b) => a - b);
  const middle = Math.floor(ordered.length / 2);
  return ordered.length % 2 ? ordered[middle] : (ordered[middle - 1] + ordered[middle]) / 2;
}

export function runBenchmark(tracks, onProgress = () => {}) {
  const unique = uniqueArtists(tracks, sizes.at(-1));
  const sample = shuffled(unique, seed);
  const results = [];
  const scenarioIds = Object.keys(scenarios);
  const total = sizes.length * scenarioIds.length;

  const warmup = sample.slice(0, sizes[0]);
  for (const strategy of Object.values(strategies)) {
    for (let index = 0; index < batchSize * 4; index++) strategy.sort(warmup.slice(), compareArtists);
  }

  for (const scenario of scenarioIds) {
    for (const size of sizes) {
      const sorted = mergeSort(sample.slice(0, size), compareArtists);
      const observations = { shell: { times: [], comparisons: [] }, merge: { times: [], comparisons: [] } };
      const fixedInputs = scenario === 'average' ? null : benchmarkInputs(scenario, sorted);
      for (let round = 0; round < rounds; round++) {
        const inputs = fixedInputs ?? benchmarkInputs(scenario, sorted, averageSeed(size, round));
        const order = round % 2 ? ['merge', 'shell'] : algorithmIds;
        for (const id of order) {
          observations[id].times.push(elapsedPerSort(strategies[id], inputs[id]));
        }
        for (const id of algorithmIds) {
          observations[id].comparisons.push(comparisonCount(strategies[id], inputs[id]));
        }
      }
      const row = { scenario, size };
      for (const id of algorithmIds) {
        row[id] = { time: median(observations[id].times), comparisons: median(observations[id].comparisons) };
      }
      results.push(row);
      onProgress(results.length, total);
    }
  }
  return results;
}
