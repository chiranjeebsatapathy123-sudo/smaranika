/**
 * Organizes all unique uploaded photographs so:
 * 1) `photoGallery` displays the complete non-entrance collection (all 20 portraits) with newly added photos first.
 * 2) The four interactive 3D worlds (`museumRoom1`, `timeMachineMemories`, `worldMapIsland`, and `worldOfMoments` / `highlights`)
 *    each receive a generous, completely separate set of 5 unique photographs with zero overlap between hubs.
 */
export function partitionPhotos(allPhotos = []) {
  const entrance = allPhotos.find((p) => p.isEntrance) || allPhotos[0] || null;
  let pool = allPhotos.filter((p) => (entrance ? p.id !== entrance.id : true));

  const newlyDiscovered = pool.filter((p) => p.url.includes('discovered-'));
  const classicPool = pool.filter((p) => !p.url.includes('discovered-'));
  const completeCollection = [...newlyDiscovered, ...classicPool];

  // Reserve white (birthday-photo-5) & yellow (883957) outfits for highlights/finale first
  const whitePhoto = pool.find((p) => p.url.includes('birthday-photo-5'));
  const yellowPhoto = pool.find((p) => p.url.includes('883957'));
  const reserved = [whitePhoto, yellowPhoto].filter(Boolean);
  const remaining = completeCollection.filter(
    (p) => !reserved.some((r) => r.id === p.id)
  );

  // Deal remaining photos across the 4 separate 5-photo wings
  const wingKeys = ['museumRoom1', 'timeMachineMemories', 'worldMapIsland', 'highlights'];
  const wings = Object.fromEntries(wingKeys.map((k) => [k, []]));
  wings.highlights.push(...reserved);

  remaining.forEach((photo) => {
    // Pick the wing with fewest items so each wing gets 5 distinct photos cleanly
    wingKeys.sort((a, b) => wings[a].length - wings[b].length);
    wings[wingKeys[0]].push(photo);
  });

  // Fallback only if total collection is < 4 photos
  for (const k of wingKeys) {
    if (wings[k].length === 0 && completeCollection.length > 0) {
      wings[k] = [completeCollection[0]];
    }
  }

  return {
    entrance,
    photoGallery: completeCollection,
    museumRoom1: wings.museumRoom1,
    timeMachineMemories: wings.timeMachineMemories,
    worldMapIsland: wings.worldMapIsland,
    worldOfMoments: wings.highlights,
    birthdayTimeline: wings.highlights,
    throughTheMoments: wings.highlights,
    surprisesAndPuzzle: wings.highlights,
    finaleSlideshow: wings.highlights,
  };
}
