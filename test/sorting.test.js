import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runBenchmark, scenarios, sizes } from '../src/benchmark.js';
import { assertSortedResult, compareArtists, mergeSort, strategies } from '../src/sort.js';

const tracks = JSON.parse(readFileSync(new URL('../public/data/spotify-sample.json', import.meta.url), 'utf8'));

test('both strategies preserve complete songs for empty, single, repeated and real data', () => {
  const repeated = [{ artists: 'Zulu' }, { artists: 'ada' }, { artists: 'Áda' }];
  for (const { sort } of Object.values(strategies)) {
    for (const input of [[], tracks.slice(0, 1), repeated, tracks.slice(0, 1000)]) {
      assertSortedResult(input, sort(input.slice(), compareArtists));
    }
  }
  const sorted = mergeSort(repeated.slice(), compareArtists);
  assert.equal(sorted[0], repeated[1]);
  assert.equal(sorted[1], repeated[2]);
});

test('benchmark covers all sizes and scenarios and constructs maximum Merge Sort comparisons', () => {
  const results = runBenchmark(tracks);
  assert.equal(results.length, sizes.length * Object.keys(scenarios).length);
  for (const scenario of Object.keys(scenarios)) {
    const rows = results.filter((result) => result.scenario === scenario);
    assert.deepEqual(rows.map(({ size }) => size), sizes);
    for (const row of rows) {
      assert.ok(Number.isFinite(row.shell.time) && row.shell.time >= 0);
      assert.ok(Number.isFinite(row.merge.time) && row.merge.time >= 0);
      if (scenario === 'worst') {
        const height = Math.ceil(Math.log2(row.size));
        assert.equal(row.merge.comparisons, row.size * height - 2 ** height + 1);
        const average = results.find((entry) => entry.scenario === 'average' && entry.size === row.size);
        assert.ok(row.shell.comparisons >= average.shell.comparisons);
      }
    }
  }
});
