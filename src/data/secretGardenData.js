/**
 * Structured Data for THE SECRET GARDEN (Optional Hidden Sanctuary)
 * Dedicated cleanly to Subham Smaranika Angel — zero romantic content.
 */

export const SECRET_GARDEN_COPY = {
  title: 'THE SECRET GARDEN',
  subtitle: 'A quiet twilight sanctuary filled with small birthday wonders.',
  entrancePrompt: 'Some beautiful surprises are waiting to be discovered.',
  enterButton: 'Enter Garden',
  completionMessage:
    'You found every little surprise! May your days always be filled with beautiful discoveries.',
  backButton: 'Return to Birthday Journey',
};

export const SECRET_GARDEN_OBJECTS = [
  {
    id: 'lantern',
    order: 1,
    kind: 'Golden Lantern',
    tag: 'Happiness Wish',
    heading: 'Lantern of Warm Days',
    message:
      'Golden hours greet Subham Smaranika Angel softly throughout the coming year—bringing bright calm to morning routines and joyful peace to evening skies.',
  },
  {
    id: 'star',
    order: 2,
    kind: 'Floating Star',
    tag: 'Encouragement',
    heading: 'North Star Reminder',
    message:
      'Keep trusting the steady clarity inside your own heart and mind—you already hold the patience and courage to turn ambitious dreams into proud milestones.',
  },
  {
    id: 'flower',
    order: 3,
    kind: 'Night Blossom',
    tag: 'Friendship Quote',
    heading: 'Petal of Companionship',
    message:
      'Thoughtful friendships are like evening blossoms—quietly filling ordinary seasons with loyal support, shared laughter, and welcoming warmth.',
  },
  {
    id: 'orb',
    order: 4,
    kind: 'Memory Orb',
    tag: 'Supplied Portrait',
    heading: 'Illuminated Memory',
    // Photo & unique quote loaded deterministically from photoQuoteRegistry ('secretGarden' wing)
    message: '',
  },
  {
    id: 'gift',
    order: 5,
    kind: 'Golden Gift',
    tag: 'Birthday Keepsake',
    heading: 'Sanctuary Treasure',
    message:
      'Wishing Subham Smaranika Angel twelve sunlit months of rewarding adventures, steady good health, inspiring conversations, and endless reasons to smile. Happy Birthday!',
  },
];
