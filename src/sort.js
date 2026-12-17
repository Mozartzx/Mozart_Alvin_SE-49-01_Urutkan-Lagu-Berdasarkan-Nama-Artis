const collator = new Intl.Collator('id', { sensitivity: 'base' });

export function compareArtists(first, second) {
  return collator.compare(first.artists, second.artists);
}

export function shellSort(tracks, compare) {
  for (let gap = Math.floor(tracks.length / 2); gap > 0; gap = Math.floor(gap / 2)) {
    for (let index = gap; index < tracks.length; index++) {
      const track = tracks[index];
      let position = index;
      while (position >= gap && compare(tracks[position - gap], track) > 0) {
        tracks[position] = tracks[position - gap];
        position -= gap;
      }
      tracks[position] = track;
    }
  }
  return tracks;
}

export function mergeSort(tracks, compare) {
  const buffer = new Array(tracks.length);

  function sortRange(start, end) {
    if (end - start < 2) return;
    const middle = start + Math.floor((end - start) / 2);
    sortRange(start, middle);
    sortRange(middle, end);

    let left = start;
    let right = middle;
    let position = start;
    while (left < middle && right < end) {
      if (compare(tracks[left], tracks[right]) <= 0) {
        buffer[position++] = tracks[left++];
      } else {
        buffer[position++] = tracks[right++];
      }
    }
    while (left < middle) buffer[position++] = tracks[left++];
    while (right < end) buffer[position++] = tracks[right++];
    for (let index = start; index < end; index++) tracks[index] = buffer[index];
  }

  sortRange(0, tracks.length);
  return tracks;
}

export const strategies = {
  shell: { label: 'Shell Sort', form: 'Iteratif', sort: shellSort },
  merge: { label: 'Merge Sort', form: 'Rekursif', sort: mergeSort },
};

export function comparisonCount(strategy, input) {
  let comparisons = 0;
  strategy.sort(input.slice(), (first, second) => {
    comparisons++;
    return compareArtists(first, second);
  });
  return comparisons;
}

export function assertSortedResult(input, output) {
  if (input.length !== output.length) throw new Error('Jumlah lagu berubah.');
  const remaining = new Map();
  for (const track of input) remaining.set(track, (remaining.get(track) ?? 0) + 1);
  for (let index = 0; index < output.length; index++) {
    const track = output[index];
    const count = remaining.get(track);
    if (!count) throw new Error('Isi katalog berubah.');
    if (count === 1) remaining.delete(track);
    else remaining.set(track, count - 1);
    if (index > 0 && compareArtists(output[index - 1], track) > 0) {
      throw new Error('Hasil belum urut berdasarkan artis.');
    }
  }
}
