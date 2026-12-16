/**
 * Partitions discovered unique photographs into separate, non-overlapping collections
 * so every room, island, destination, and page section showcases fresh photographs
 * rather than repeating the same pool everywhere.
 */
export function partitionPhotos(allPhotos = []) {
  const entrance = allPhotos.find((p) => p.isEntrance) || allPhotos[0] || null;
  let pool = allPhotos.filter((p) => (entrance ? p.id !== entrance.id : true));

  // 9 dedicated slots covering all 20 non-entrance photos cleanly with zero overlap
  const keys = [
    'photoGallery',
    'museumRoom1',
    'timeMachineMemories',
    'worldMapIsland',
    'worldOfMoments',
    'birthdayTimeline',
    'throughTheMoments',
    'surprisesAndPuzzle',
    'finaleSlideshow',
  ];

  const buckets = Object.fromEntries(keys.map((k) => [k, []]));

  if (pool.length === 0) {
    return { entrance, ...buckets };
  }

  // Reserve the white dress photo (birthday-photo-5) & yellow kurta photo (883957)
  // directly for finaleSlideshow while keeping every bucket 100% separate.
  const whitePhoto = pool.find((p) => p.url.includes('birthday-photo-5'));
  const yellowPhoto = pool.find((p) => p.url.includes('883957'));
  if (whitePhoto && yellowPhoto) {
    buckets.finaleSlideshow.push(whitePhoto, yellowPhoto);
    pool = pool.filter((p) => p.id !== whitePhoto.id && p.id !== yellowPhoto.id);
    // Prioritize newly discovered photographs into photoGallery first so all newly uploaded photos are front-and-center
    const dealKeys = keys.filter((k) => k !== 'finaleSlideshow');
    const newlyDiscovered = pool.filter((p) => p.url.includes('discovered-'));
    const classicPool = pool.filter((p) => !p.url.includes('discovered-'));
    const orderedPool = [...newlyDiscovered, ...classicPool];

    orderedPool.forEach((photo, idx) => {
      buckets[dealKeys[idx % dealKeys.length]].push(photo);
    });
  } else {
    pool.forEach((photo, idx) => {
      buckets[keys[idx % keys.length]].push(photo);
    });
  }

  for (const k of keys) {
    if (buckets[k].length === 0) {
      buckets[k] = [pool[0] || whitePhoto || yellowPhoto].filter(Boolean);
    }
  }

  return {
    entrance,
    ...buckets,
  };
}
