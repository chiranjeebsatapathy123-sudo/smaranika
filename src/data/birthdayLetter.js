/**
 * Structured Personal Birthday Letter Data for Subham Smaranika Angel
 * -------------------------------------------------------------------
 * Keeps letter copy, golden-underlined highlight phrases, and the optional
 * closing friendship gift message separated cleanly in one structured file.
 */

export const PERSONAL_BIRTHDAY_LETTER = {
  envelopeTitle: 'A Little Letter, Just For You',
  envelopeSubtitle: 'Some wishes are better opened than simply read.',
  openButtonText: 'Open Your Letter',
  greeting: 'Dear Subham Smaranika Angel,',
  paragraphs: [
    'Some days deserve a little extra happiness, and today is definitely one of them!',
    'May your life always have countless reasons to smile, wonderful people to share your journey with, and exciting opportunities waiting around every corner.',
    'Keep believing in yourself, keep discovering new things, and never stop chasing the dreams that make you happy.',
    'May this new year of your life bring beautiful experiences, unexpected adventures, good health, success and unforgettable memories.',
    'Keep shining in your own special way.',
    'Wishing you a very Happy Birthday!',
  ],
  closing: 'With warm wishes and lots of happiness.',
  highlightedPhrases: [
    'countless reasons to smile',
    'Keep believing in yourself',
    'chasing the dreams that make you happy',
    'beautiful experiences',
    'unforgettable memories',
    'Keep shining in your own special way',
    'very Happy Birthday',
  ],
  closingSurprise: {
    heading: 'One more thing...',
    buttonLabel: 'Open Little Gift',
    badge: 'Birthday Friendship Keepsake',
    message:
      'Wherever life takes you in the year ahead, may genuine friendships, cheerful conversations, kind encouragement, and moments worth celebrating always stay close beside you. Happy Birthday, Subham Smaranika Angel!',
  },
};

export const DEFAULT_LETTER_BODY = PERSONAL_BIRTHDAY_LETTER.paragraphs.join('\n\n');
