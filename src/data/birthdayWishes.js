/**
 * Structured Birthday Wish Collection for Subham Smaranika Angel
 * --------------------------------------------------------------
 * 52 individually written birthday wishes across 10 uplifting themes:
 * Happiness, Friendship, Confidence, Success, New beginnings,
 * Beautiful memories, Smiles and laughter, Dreams and achievements,
 * Positive energy, Everyday happiness.
 *
 * Includes automated uniqueness, opening-word diversity, and tone validation.
 */

export const WISH_COLLECTION = [
  // Happiness (6)
  { id: 'w-01', theme: 'Happiness', text: 'Bright mornings and peaceful evenings belong beside you throughout this year, Subham Smaranika Angel.' },
  { id: 'w-02', theme: 'Happiness', text: 'Cheerful surprises find you right when you least expect them, turning ordinary hours golden.' },
  { id: 'w-03', theme: 'Happiness', text: 'Pure contentment stays close in every quiet moment and every lively celebration, Subham Smaranika Angel.' },
  { id: 'w-04', theme: 'Happiness', text: 'Joyous music, warm company, and carefree hours fill every weekend of your new year, Subham Smaranika Angel.' },
  { id: 'w-05', theme: 'Happiness', text: 'True lightness of heart guides your calendar from crisp sunrise to calm twilight, Subham Smaranika Angel.' },
  { id: 'w-06', theme: 'Happiness', text: 'Sunlit moments settle gently into your days so happiness feels effortless all year long.' },

  // Friendship (5)
  { id: 'w-07', theme: 'Friendship', text: 'Kind companionship surrounds you with honest encouragement, shared jokes, and steadfast warmth.' },
  { id: 'w-08', theme: 'Friendship', text: 'Supportive voices always celebrate both your quiet growth and your proudest milestones, Subham Smaranika Angel.' },
  { id: 'w-09', theme: 'Friendship', text: 'Meaningful conversations over warm tea brighten even your busiest weeks, Subham Smaranika Angel.' },
  { id: 'w-10', theme: 'Friendship', text: 'Thoughtful gestures from welcoming people remind you daily how valued your presence is.' },
  { id: 'w-11', theme: 'Friendship', text: 'Loyal camaraderie turns every gathering into an uplifting hour full of easy stories.' },

  // Confidence (5)
  { id: 'w-12', theme: 'Confidence', text: 'Steady poise stays with you whenever you walk into a brand-new room or exciting opportunity, Subham Smaranika Angel.' },
  { id: 'w-13', theme: 'Confidence', text: 'Quiet self-belief silences doubt and lets your natural clarity shine cleanly, Subham Smaranika Angel.' },
  { id: 'w-14', theme: 'Confidence', text: 'Trusting your own thoughtful voice leads you smoothly toward choices that make you proud, Subham Smaranika Angel.' },
  { id: 'w-15', theme: 'Confidence', text: 'Brave calm helps you embrace unfamiliar challenges with steady curiosity and strength.' },
  { id: 'w-16', theme: 'Confidence', text: 'Stand proud of the resilience and grace you bring into every chapter, Subham Smaranika Angel.' },

  // Success (5)
  { id: 'w-17', theme: 'Success', text: 'Well-deserved recognition honors every focused hour and earnest effort you invest this year.' },
  { id: 'w-18', theme: 'Success', text: 'Every door meant for your talent swings open right on schedule, Subham Smaranika Angel.' },
  { id: 'w-19', theme: 'Success', text: 'Rewarding breakthroughs crown your dedication with genuine pride and lasting momentum, Subham Smaranika Angel.' },
  { id: 'w-20', theme: 'Success', text: 'Clear strategy and patient consistency carry your ambitious plans straight across the finish line, Subham Smaranika Angel.' },
  { id: 'w-21', theme: 'Success', text: 'Raise a celebratory toast to impressive milestones ahead—each one earned through your own hard work.' },

  // New beginnings (5)
  { id: 'w-22', theme: 'New beginnings', text: 'Fresh chapters greet you cleanly with wide-open horizons and inspiring paths to explore, Subham Smaranika Angel.' },
  { id: 'w-23', theme: 'New beginnings', text: 'Step boldly into tomorrow knowing the best pages of your story await your pen.' },
  { id: 'w-24', theme: 'New beginnings', text: 'Exciting journeys await around fresh corners ready to spark curiosity and delight, Subham Smaranika Angel.' },
  { id: 'w-25', theme: 'New beginnings', text: 'Welcome this birthday sunrise as the starting line for twelve unforgettable months of growth.' },
  { id: 'w-26', theme: 'New beginnings', text: 'Renewed energy makes every fresh beginning feel hopeful, clear, and deeply inviting, Subham Smaranika Angel.' },

  // Beautiful memories (5)
  { id: 'w-27', theme: 'Beautiful memories', text: 'Unforgettable snapshots from sunlit adventures fill your album with smiles worth revisiting forever.' },
  { id: 'w-28', theme: 'Beautiful memories', text: 'Collect timeless moments this year that will still make you smile effortlessly years ahead, Subham Smaranika Angel.' },
  { id: 'w-29', theme: 'Beautiful memories', text: 'Cherished travels, spontaneous detours, and peaceful afternoons become golden stories to tell, Subham Smaranika Angel.' },
  { id: 'w-30', theme: 'Beautiful memories', text: 'Every celebration you host or attend leaves bright memories glowing warmly in its wake.' },
  { id: 'w-31', theme: 'Beautiful memories', text: 'Hold onto the small wonderful details that make today uniquely precious for Subham Smaranika Angel.' },

  // Smiles and laughter (5)
  { id: 'w-32', theme: 'Smiles and laughter', text: 'Laughter bubbles up effortlessly in the middle of busy days and lingers comfortably into evening.' },
  { id: 'w-33', theme: 'Smiles and laughter', text: 'Reasons to grin keep multiplying until happiness feels like your favorite daily habit, Subham Smaranika Angel.' },
  { id: 'w-34', theme: 'Smiles and laughter', text: 'Your bright smile keeps lifting every room simply by showing up cleanly and naturally, Subham Smaranika Angel.' },
  { id: 'w-35', theme: 'Smiles and laughter', text: 'Playful humor helps tough weeks feel lighter and makes calm afternoons even sweeter, Subham Smaranika Angel.' },
  { id: 'w-36', theme: 'Smiles and laughter', text: 'Countless genuine laughs brighten every season standing between this birthday and the next.' },

  // Dreams and achievements (6)
  { id: 'w-37', theme: 'Dreams and achievements', text: 'Bold aspirations move steadily from quiet notebooks into real-world accomplishments you can hold, Subham Smaranika Angel.' },
  { id: 'w-38', theme: 'Dreams and achievements', text: 'Aim gracefully for high summits knowing persistence turns distant goals into familiar views, Subham Smaranika Angel.' },
  { id: 'w-39', theme: 'Dreams and achievements', text: 'Creative sparks align naturally with practical timing so your favorite projects flourish, Subham Smaranika Angel.' },
  { id: 'w-40', theme: 'Dreams and achievements', text: 'Celebrate how remarkably far your hard-earned skills have carried you already—more heights await.' },
  { id: 'w-41', theme: 'Dreams and achievements', text: 'Reach fearlessly toward big goals without ever losing sight of how fulfilling small progress feels.' },
  { id: 'w-42', theme: 'Dreams and achievements', text: 'Each dream nurtured with patience blooms cleanly right in its ideal season for Subham Smaranika Angel.' },

  // Positive energy (5)
  { id: 'w-43', theme: 'Positive energy', text: 'Uplifting clarity shields your peace of mind and keeps bright focus centered on what matters.' },
  { id: 'w-44', theme: 'Positive energy', text: 'Generous warmth you share around you echoes smoothly back into your own world tenfold, Subham Smaranika Angel.' },
  { id: 'w-45', theme: 'Positive energy', text: 'Carry grounded optimism through brisk mornings, calm rainy evenings, and vibrant festivals alike, Subham Smaranika Angel.' },
  { id: 'w-46', theme: 'Positive energy', text: 'Good fortune teams up happily with your hopeful outlook to bring smooth, bright results, Subham Smaranika Angel.' },
  { id: 'w-47', theme: 'Positive energy', text: 'Stay energized by curiosity, gratitude, and clean enthusiasm for whatever inspires you next.' },

  // Everyday happiness (5)
  { id: 'w-48', theme: 'Everyday happiness', text: 'Favorite playlists hit at the exact right second whenever you need a quick boost, Subham Smaranika Angel.' },
  { id: 'w-49', theme: 'Everyday happiness', text: 'Peaceful morning breezes, cozy cups, and clean blue skies enrich your ordinary weekdays, Subham Smaranika Angel.' },
  { id: 'w-50', theme: 'Everyday happiness', text: 'Notice gentle magic tucked inside smooth commutes, green leaves, and unhurried evening walks, Subham Smaranika Angel.' },
  { id: 'w-51', theme: 'Everyday happiness', text: 'Discover simple contentment in finished tasks, crisp sunshine, and restful nights all week long.' },
  { id: 'w-52', theme: 'Everyday happiness', text: 'Here is to Subham Smaranika Angel enjoying healthy rhythms, smiling eyes, and bright peace every single day.' },
];

export const DEFAULT_WISH_STRINGS = WISH_COLLECTION.map((w) => w.text);

export const OPTIONAL_WISH_SURPRISES = {
  envelope: {
    id: 'surprise-envelope',
    badge: 'Surprise A · Golden Envelope',
    title: 'A Friendly Birthday Note',
    message:
      'Dear Subham Smaranika Angel, thank you for bringing so much positivity, grace, and bright warmth wherever you go. May every new day ahead greet you with good health, joyful laughter, and reasons to feel proud.',
  },
  star: {
    id: 'surprise-star',
    badge: 'Surprise B · Mystery Star',
    title: 'Unexpected Wish Star',
    message:
      'Right around your next big goal, an unexpected open door and encouraging good news are waiting to brighten your calendar and turn your hard work into an unforgettable victory.',
  },
  memory: {
    id: 'surprise-memory',
    badge: 'Surprise C · Memory Card',
    title: 'Timeless Keepsake',
    message:
      'Today marks another shining milestone in a journey full of character and kindness. Carry your brightest smile forward into every place and season this next year explores.',
  },
};

const FORBIDDEN_ROMANTIC_REGEX =
  /\b(girlfriend|boyfriend|lover|romance|romantic|valentine|kiss|soulmate|marry|marriage|proposal|dating|babe|darling|sweetheart)\b/i;

/**
 * Automatically validates wish uniqueness, collection count (>= 50),
 * opening word variety, and non-romantic friendly language.
 */
export function validateWishCollection(wishes = DEFAULT_WISH_STRINGS) {
  const seen = new Set();
  const duplicates = [];
  const forbiddenMatches = [];
  const emptyIndices = [];
  const openingCounts = {};

  wishes.forEach((raw, idx) => {
    const text = (typeof raw === 'string' ? raw : raw?.text || '').trim();
    if (!text) {
      emptyIndices.push(idx);
      return;
    }
    const norm = text.toLowerCase().replace(/\s+/g, ' ');
    if (seen.has(norm)) {
      duplicates.push({ index: idx, text });
    } else {
      seen.add(norm);
    }

    if (FORBIDDEN_ROMANTIC_REGEX.test(text)) {
      forbiddenMatches.push({ index: idx, text });
    }

    const firstWord = norm.split(/[^a-z]+/).filter(Boolean)[0] || '';
    if (firstWord) {
      openingCounts[firstWord] = (openingCounts[firstWord] || 0) + 1;
    }
  });

  const repeatedOpeners = Object.entries(openingCounts)
    .filter(([, count]) => count > 2)
    .map(([word, count]) => ({ word, count }));

  const valid =
    wishes.length >= 50 &&
    emptyIndices.length === 0 &&
    duplicates.length === 0 &&
    forbiddenMatches.length === 0;

  return {
    valid,
    totalCount: wishes.length,
    uniqueCount: seen.size,
    duplicateCount: duplicates.length,
    duplicates,
    emptyIndices,
    forbiddenMatches,
    repeatedOpeners,
    summary: valid
      ? `Validated ${wishes.length} unique friendly birthday wishes (0 duplicates, 0 restricted terms).`
      : `Issues: count=${wishes.length}, empty=${emptyIndices.length}, dup=${duplicates.length}, forbidden=${forbiddenMatches.length}.`,
  };
}
