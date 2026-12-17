import { runBenchmark } from './benchmark.js';

self.addEventListener('message', ({ data: tracks }) => {
  try {
    const results = runBenchmark(tracks, (done, total) => self.postMessage({ done, total }));
    self.postMessage({ results, measuredAt: new Date().toISOString() });
  } catch (error) {
    self.postMessage({ error: error.message });
  }
});
