/**
 * Organizes all unique uploaded photographs across showcase & 3D wings.
 * When `enrichFn` is passed (server/tests), resolves full registry metadata.
 * In frontend bundles, preserves pre-enriched photoSets supplied securely by the server.
 */
function fallbackEnrichSection(items = [], sectionId = 'gallery') {
  return items.map((photo) => {
    const override = photo?.sectionQuotes?.[sectionId];
    return {
      ...photo,
      title: override?.title || photo.title || photo.subtitle || '',
      subtitle: override?.title || photo.subtitle || photo.title || '',
      caption: override?.quote || photo.caption || '',
    };
  });
}

export function partitionPhotos(allPhotos = [], enrichFn = fallbackEnrichSection) {
  const enrich = typeof enrichFn === 'function' ? enrichFn : fallbackEnrichSection;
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
    photoGallery: enrich(completeCollection, 'gallery'),
    museumRoom1: enrich(wings.museumRoom1, 'museum'),
    timeMachineMemories: enrich(wings.timeMachineMemories, 'timeMachine'),
    worldMapIsland: enrich(wings.worldMapIsland, 'island'),
    worldOfMoments: enrich(wings.highlights, 'worldOfMoments'),
    birthdayTimeline: enrich(wings.highlights, 'timeline'),
    throughTheMoments: enrich(wings.highlights, 'journey'),
    surprisesAndPuzzle: enrich(wings.highlights, 'surprise'),
    finaleSlideshow: enrich(completeCollection, 'finale'),
    secretGardenPhotos: enrich(completeCollection, 'secretGarden'),
    keepsakePhotos: enrich(completeCollection, 'keepsake'),
  };
}
