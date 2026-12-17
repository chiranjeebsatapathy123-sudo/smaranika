import { DEFAULT_WISH_STRINGS } from '../src/data/birthdayWishes.js';
import { PERSONAL_BIRTHDAY_LETTER, DEFAULT_LETTER_BODY } from '../src/data/birthdayLetter.js';

export const DEFAULT_WISHES = DEFAULT_WISH_STRINGS;

export const FINALE_SURPRISE_WISH =
  'Grand Birthday Blessing for Subham Smaranika Angel: May this entire year unfold with remarkable opportunities, radiant health, peaceful days, and every success you dream of. Happy Birthday! ✨';

export const DEFAULT_QUOTES = [
  // Happiness (7)
  { id: 1, category: 'Happiness', text: 'May you always find sunshine and quiet clarity, even on cloudy days.' },
  { id: 2, category: 'Happiness', text: 'True happiness is built from small moments of gratitude, laughter, and peace of mind.' },
  { id: 3, category: 'Happiness', text: 'May joy greet you in quiet mornings, busy afternoons, and restful evenings.' },
  { id: 4, category: 'Happiness', text: 'Joy grows effortlessly when you stay curious, hopeful, and true to yourself.' },
  { id: 5, category: 'Happiness', text: 'A genuine smile is a bright reminder of how many good things exist in the world.' },
  { id: 6, category: 'Happiness', text: 'Collect moments that make you smile long after the celebration candles are blown out.' },
  { id: 7, category: 'Happiness', text: 'When you welcome ordinary hours with cheer, every day feels lighter and brighter.' },

  // Confidence (7)
  { id: 8, category: 'Confidence', text: 'Carry yourself with quiet confidence—your character speaks brighter than any spotlight.' },
  { id: 9, category: 'Confidence', text: 'Elegance is simply being comfortable, confident, and genuinely kind in your own skin.' },
  { id: 10, category: 'Confidence', text: 'Trust the wisdom you have earned through every experience—you are more capable than you know.' },
  { id: 11, category: 'Confidence', text: 'Stand tall in your own uniqueness; there is real strength in being authentically yourself.' },
  { id: 12, category: 'Confidence', text: 'Self-belief turns unfamiliar paths into exciting opportunities.' },
  { id: 13, category: 'Confidence', text: 'Courage does not always roar; sometimes it is the steady poise to keep stepping forward.' },
  { id: 14, category: 'Confidence', text: 'Walk into every room knowing your voice, mind, and presence bring genuine value.' },

  // Success (7)
  { id: 15, category: 'Success', text: 'Success feels even brighter when it belongs to someone grounded, focused, and determined.' },
  { id: 16, category: 'Success', text: 'Small consistent steps today build the proud milestones of tomorrow.' },
  { id: 17, category: 'Success', text: 'Excellence is not an accident—it is the quiet reward of daily dedication.' },
  { id: 18, category: 'Success', text: 'Keep reaching higher; every bright effort today plants strong seeds for the future.' },
  { id: 19, category: 'Success', text: 'When preparation meets steady determination, remarkable doors begin to open.' },
  { id: 20, category: 'Success', text: 'Measure progress by your persistence, clarity, and willingness to keep learning.' },
  { id: 21, category: 'Success', text: 'Every challenge overcome makes your foundation stronger for greater success ahead.' },

  // Personal Growth (7)
  { id: 22, category: 'Personal Growth', text: 'Every year adds wisdom, composure, and brand-new chapters waiting to be lived.' },
  { id: 23, category: 'Personal Growth', text: 'Look back with pride at how much you have grown, and look forward with excitement.' },
  { id: 24, category: 'Personal Growth', text: 'Grow at your own pace, shine in your own light, and honor your own journey.' },
  { id: 25, category: 'Personal Growth', text: 'True growth begins whenever curiosity outweighs hesitation.' },
  { id: 26, category: 'Personal Growth', text: 'Patience with yourself creates the calm space where lasting growth happens.' },
  { id: 27, category: 'Personal Growth', text: 'Each lesson learned becomes a compass guiding you toward wiser choices.' },
  { id: 28, category: 'Personal Growth', text: 'Becoming your best self is a lifelong adventure worth embracing with patience.' },

  // Dreams (6)
  { id: 29, category: 'Dreams', text: 'Every dream you nurture with patience deserves bright skies and steady progress.' },
  { id: 30, category: 'Dreams', text: 'Keep dreaming boldly; clear imagination is the first blueprint of achievement.' },
  { id: 31, category: 'Dreams', text: 'Your potential stretches as wide as the horizons you dare to explore.' },
  { id: 32, category: 'Dreams', text: 'Big dreams flourish when paired with thoughtful planning and joyful energy.' },
  { id: 33, category: 'Dreams', text: 'Hold onto goals that excite your mind and inspire you to grow every day.' },
  { id: 34, category: 'Dreams', text: 'The boldest adventures start with a single hopeful wish and one brave step.' },

  // New Beginnings (6)
  { id: 35, category: 'New Beginnings', text: 'Stay open to new horizons—some of your brightest chapters are only just beginning.' },
  { id: 36, category: 'New Beginnings', text: 'A birthday is a sunlit doorway into twelve brand-new months of possibility.' },
  { id: 37, category: 'New Beginnings', text: 'Fresh starts carry quiet magic when approached with optimism and clarity.' },
  { id: 38, category: 'New Beginnings', text: 'May this new year bring inspiring places, rewarding tasks, and memorable experiences.' },
  { id: 39, category: 'New Beginnings', text: 'Turn the page with gratitude for what you achieved and excitement for what comes next.' },
  { id: 40, category: 'New Beginnings', text: 'Every sunrise offers a clean canvas ready for bright purpose and calm focus.' },

  // Positive Thinking (6)
  { id: 41, category: 'Positive Thinking', text: 'Let your optimism be steadier than any doubt and brighter than any obstacle.' },
  { id: 42, category: 'Positive Thinking', text: "Some people don't need to do anything extraordinary—their calm presence makes a day brighter." },
  { id: 43, category: 'Positive Thinking', text: 'Thoughtfulness and sincerity are rare qualities—never stop sharing yours with the world.' },
  { id: 44, category: 'Positive Thinking', text: 'Where focus chooses encouragement over worry, peace and momentum naturally follow.' },
  { id: 45, category: 'Positive Thinking', text: 'A positive outlook turns unexpected detours into meaningful discoveries.' },
  { id: 46, category: 'Positive Thinking', text: 'Grace is never loud; it shines in kindness, patience, and steady optimism.' },

  // Achievements (6)
  { id: 47, category: 'Achievements', text: 'Today celebrates another bright year of your journey, talents, and achievements.' },
  { id: 48, category: 'Achievements', text: 'Another year wiser, endlessly radiant, and worthy of every cheerful celebration.' },
  { id: 49, category: 'Achievements', text: 'Celebrate every milestone—both quiet personal wins and proud public victories.' },
  { id: 50, category: 'Achievements', text: 'Your dedication and calm discipline pave the way for lasting achievements.' },
  { id: 51, category: 'Achievements', text: 'May the year ahead bring proud accomplishments, restful weekends, and joyful celebrations.' },
  { id: 52, category: 'Achievements', text: 'Great achievements are built one thoughtful decision and one steady day at a time.' },
];

export const DEFAULT_PHOTOS = [
  {
    id: 'eye',
    slotKey: 'eye',
    url: '/images/birthday-eye.webp',
    caption: 'Some moments deserve to be remembered.',
    subtitle: 'The Entrance Portrait',
    objectPos: 'object-center',
    isEntrance: true,
    featured: true,
    inSlideshow: true,
  },
  {
    id: 'photo1',
    slotKey: 'photo1',
    url: '/images/birthday-photo-1.webp',
    caption: 'Elegance in every moment.',
    subtitle: 'Captured Grace',
    objectPos: 'object-top',
    isEntrance: false,
    featured: true,
    inSlideshow: true,
  },
  {
    id: 'photo2',
    slotKey: 'photo2',
    url: '/images/birthday-photo-2.webp',
    caption: 'A smile worth remembering.',
    subtitle: 'Bright Spirit',
    objectPos: 'object-top',
    isEntrance: false,
    featured: true,
    inSlideshow: true,
  },
  {
    id: 'photo3',
    slotKey: 'photo3',
    url: '/images/birthday-photo-3.webp',
    caption: 'Radiant in her own way.',
    subtitle: 'Golden Light',
    objectPos: 'object-top',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
  {
    id: 'photo4',
    slotKey: 'photo4',
    url: '/images/birthday-photo-4.webp',
    caption: 'Graceful in every light.',
    subtitle: 'Timeless Poise',
    objectPos: 'object-top',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
  {
    id: 'photo5',
    slotKey: 'photo5',
    url: '/images/birthday-photo-5.webp',
    caption: 'Delicate details, timeless charm.',
    subtitle: 'Artistry & Elegance',
    objectPos: 'object-center',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
  {
    id: 'photo6',
    slotKey: 'photo6',
    url: '/images/birthday-photo-6.webp',
    caption: 'Warm smiles in natural light.',
    subtitle: 'Sunny Grace',
    objectPos: 'object-top',
    isEntrance: false,
    featured: true,
    inSlideshow: true,
  },
  {
    id: 'photo7',
    slotKey: 'photo7',
    url: '/images/birthday-photo-7.webp',
    caption: 'Joyful moments and bright colors.',
    subtitle: 'Cheerful Charm',
    objectPos: 'object-top',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
  {
    id: 'photo8',
    slotKey: 'photo8',
    url: '/images/birthday-photo-8.webp',
    caption: 'Golden hour elegance.',
    subtitle: 'Sunset Glow',
    objectPos: 'object-top',
    isEntrance: false,
    featured: true,
    inSlideshow: true,
  },
  {
    id: 'photo9',
    slotKey: 'photo9',
    url: '/images/birthday-photo-9.webp',
    caption: 'Breezy grace in motion.',
    subtitle: 'Vibrant Energy',
    objectPos: 'object-top',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
  {
    id: 'photo-c4c08a51',
    slotKey: 'photo-c4c08a51',
    url: '/images/discovered-whatsapp-image-2026-12-16-at-12--c4c08a.webp',
    caption: 'May golden moments and genuine smiles follow you everywhere.',
    subtitle: 'Bright Chapter',
    objectPos: 'object-top',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
  {
    id: 'photo-c5cbcab3',
    slotKey: 'photo-c5cbcab3',
    url: '/images/discovered-whatsapp-image-2026-12-16-at-12--c5cbca.webp',
    caption: 'May every new step ahead bring bright smiles and calm joy.',
    subtitle: 'Morning Radiance',
    objectPos: 'object-top',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
  {
    id: 'photo-0c20390e',
    slotKey: 'photo-0c20390e',
    url: '/images/discovered-whatsapp-image-2026-12-16-at-12--0c2039.webp',
    caption: 'Shine softly in your own light and keep growing every day.',
    subtitle: 'Bright Spirit',
    objectPos: 'object-top',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
  {
    id: 'photo-4ea63e0f',
    slotKey: 'photo-4ea63e0f',
    url: '/images/discovered-whatsapp-image-2026-12-16-at-12--4ea63e.webp',
    caption: 'Great energy turns ordinary moments into bright memories.',
    subtitle: 'Cheerful Poise',
    objectPos: 'object-top',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
  {
    id: 'photo-d8f1dd38',
    slotKey: 'photo-d8f1dd38',
    url: '/images/discovered-whatsapp-image-2026-12-16-at-12--d8f1dd.webp',
    caption: 'Grace, confidence, and warmth make every frame unforgettable.',
    subtitle: 'Sunlit Smile',
    objectPos: 'object-top',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
  {
    id: 'photo-d500aa99',
    slotKey: 'photo-d500aa99',
    url: '/images/discovered-whatsapp-image-2026-12-16-at-12--d500aa.webp',
    caption: 'Here is to sunny mornings, clear dreams, and joyful milestones.',
    subtitle: 'Warm Glow',
    objectPos: 'object-top',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
  {
    id: 'photo-4d3dd042',
    slotKey: 'photo-4d3dd042',
    url: '/images/discovered-whatsapp-image-2026-12-16-at-12--4d3dd0.webp',
    caption: 'A cheerful spirit makes every chapter brighter than the last.',
    subtitle: 'Joyful Step',
    objectPos: 'object-top',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
  {
    id: 'photo-42f60768',
    slotKey: 'photo-42f60768',
    url: '/images/discovered-whatsapp-image-2026-12-16-at-12--42f607.webp',
    caption: 'Walk forward with pride, curiosity, and effortless elegance.',
    subtitle: 'Golden Horizon',
    objectPos: 'object-top',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
  {
    id: 'photo-1cfe5bb3',
    slotKey: 'photo-1cfe5bb3',
    url: '/images/discovered-whatsapp-image-2026-12-16-at-12--1cfe5b.webp',
    caption: 'May optimism and peace guide every adventure this year brings.',
    subtitle: 'Serene Charm',
    objectPos: 'object-top',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
  {
    id: 'photo-458295bd',
    slotKey: 'photo-458295bd',
    url: '/images/discovered-whatsapp-image-2026-12-16-at-12--458295.webp',
    caption: 'Every joyful portrait holds a bright moment worth celebrating.',
    subtitle: 'Festive Elegance',
    objectPos: 'object-top',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
  {
    id: 'photo-883957a5',
    slotKey: 'photo-883957a5',
    url: '/images/discovered-whatsapp-image-2026-12-16-at-12--883957.webp',
    caption: 'Keep reaching higher—wonderful chapters are always unfolding.',
    subtitle: 'Timeless Grace',
    objectPos: 'object-top',
    isEntrance: false,
    featured: false,
    inSlideshow: true,
  },
];

export const DEFAULT_SECRETS = [
  {
    id: 'secret-1',
    location: 'hero',
    badge: 'Star #1 of 10 · Birthday Wish',
    title: 'A Birthday Wish for Subham Smaranika Angel',
    type: 'Birthday Wish',
    content:
      'May your smile shine brighter with every passing year, Subham Smaranika Angel, and may every morning bring calm joy!',
  },
  {
    id: 'secret-2',
    location: 'wishes',
    badge: 'Star #2 of 10 · Positive Quote',
    title: 'An Inspiring Thought for Subham Smaranika Angel',
    type: 'Positive Quote',
    content:
      '“Keep shining, keep growing and keep achieving amazing things, Subham Smaranika Angel—every bright effort today plants seeds for tomorrow.”',
  },
  {
    id: 'secret-3',
    location: 'quotes',
    badge: 'Star #3 of 10 · Fun Surprise',
    title: 'Spotlight Fun Surprise!',
    type: 'Fun Surprise',
    content:
      'Official Birthday Proclamation: Today belongs 100% to celebrating Subham Smaranika Angel—extra cake, extra laughter, and zero worries allowed! 🎉✨',
  },
  {
    id: 'secret-4',
    location: 'gallery',
    badge: 'Star #4 of 10 · Gallery Photograph',
    title: 'A Treasured Portrait',
    type: 'Gallery Moment',
    photoUrl: '/images/birthday-photo-6.webp',
    content: 'Warm smiles in natural light—a cheerful moment captured in time.',
  },
  {
    id: 'secret-5',
    location: 'timeline',
    badge: 'Star #5 of 10 · Celebration Wish',
    title: 'A Special Message for Subham Smaranika Angel',
    type: 'Birthday Message',
    content:
      'Happy Birthday, Subham Smaranika Angel! May your new year be filled with adventure, proud achievements, vibrant health, and unforgettable memories.',
  },
  {
    id: 'secret-6',
    location: 'world-map-north',
    badge: 'Star #6 of 10 · Sky Constellation',
    title: 'Northern Starlight Wish',
    type: 'Adventure Star',
    content:
      'May curiosity and confidence guide every adventure Subham Smaranika Angel steps into this year!',
  },
  {
    id: 'secret-7',
    location: 'world-map-south',
    badge: 'Star #7 of 10 · Cosmic Lantern',
    title: 'Southern Horizon Wish',
    type: 'Adventure Star',
    content:
      'Wishing Subham Smaranika Angel peaceful sunsets, joyful mornings, and exciting new horizons.',
  },
  {
    id: 'secret-8',
    location: 'star-island-spire',
    badge: 'Star #8 of 10 · Star Island Spire',
    title: 'Crystal Spire Blessing',
    type: 'Star Island Discovery',
    content:
      'Like constellations shining across midnight skies, may Subham Smaranika Angel’s achievements shine brightly for years ahead!',
  },
  {
    id: 'secret-9',
    location: 'memory-island-arch',
    badge: 'Star #9 of 10 · Memory Island',
    title: 'Golden Archive Glimmer',
    type: 'Memory Island Discovery',
    photoUrl: '/images/birthday-photo-3.webp',
    content:
      'May your collection of joyful memories keep growing richer with every passing celebration, Subham Smaranika Angel.',
  },
  {
    id: 'secret-10',
    location: 'celebration-island-sky',
    badge: 'Star #10 of 10 · Celebration Island',
    title: 'Grand Festival Star',
    type: 'Celebration Discovery',
    content:
      'Every balloon, sparkle, and candle tonight celebrates an extraordinary birthday for Subham Smaranika Angel!',
  },
];

export const DEFAULT_ISLAND_DESIGN = {
  mapTitle: "Angel's Floating Island Universe",
  atmosphereTheme: 'cosmic-gold',
  glowLevel: 'radiant',
  requireAllIslandsForFinale: true,
  islands: {
    star: {
      name: 'The Star Island',
      tagline: 'Glowing constellations, hidden wishes & the Wish Generator.',
    },
    memory: {
      name: 'The Memory Island',
      tagline: 'An elevated 3D marble gallery of treasured photographs.',
    },
    quote: {
      name: 'The Quote Island',
      tagline: 'A serene sanctuary of inspiring thoughts & positive wisdom.',
    },
    celebration: {
      name: 'The Celebration Island',
      tagline: '3D cake, giant gift box, floating balloons, confetti & fireworks.',
    },
    final: {
      name: 'The Final Surprise Island',
      tagline: 'Unlock the golden galaxy finale dedicated to Subham Smaranika Angel.',
    },
  },
};

export const DEFAULT_CINEMA_CONFIG = {
  sceneOrder: ['magic-world', 'photo-story', 'surprise-doors', 'celebration', 'finale'],
  doorConfig: {
    goldTitle: 'Golden Door · Wishes',
    starTitle: 'Star Door · Quotes',
    giftTitle: 'Gift Door · Photo Surprise',
  },
  secretRooms: [
    {
      id: 'room-1',
      location: 'hero',
      badge: 'Secret Room 1 of 5',
      title: 'Starlight Mirror Chamber',
      animationStyle: 'rings',
      interactionLabel: 'Summon Golden Rings',
      message:
        'May every reflection remind Subham Smaranika Angel of how much brightness, talent, and quiet grace you bring into the world!',
    },
    {
      id: 'room-2',
      location: 'magic-world',
      badge: 'Secret Room 2 of 5',
      title: 'Butterfly Conservatory',
      animationStyle: 'butterflies',
      interactionLabel: 'Release Magic Butterflies',
      message:
        'May new seasons bring Subham Smaranika Angel light steps, fresh horizons, and exciting adventures around every corner!',
    },
    {
      id: 'room-3',
      location: 'photo-story',
      badge: 'Secret Room 3 of 5',
      title: 'Prism Spectrum Sanctuary',
      animationStyle: 'prism',
      interactionLabel: 'Refract Starlight Sparkles',
      message:
        'Just as a prism reveals a full spectrum of light, may every challenge reveal Subham Smaranika Angel’s strength and creativity!',
    },
    {
      id: 'room-4',
      location: 'surprise-doors',
      badge: 'Secret Room 4 of 5',
      title: 'Balloon Horizon Terrace',
      animationStyle: 'balloons',
      interactionLabel: 'Float Higher With Joy',
      message:
        'Wishing Subham Smaranika Angel soaring optimism, lighthearted afternoons, and milestones that make you smile with pride!',
    },
    {
      id: 'room-5',
      location: 'celebration',
      badge: 'Secret Room 5 of 5',
      title: 'Cosmic Crown Observatory',
      animationStyle: 'rings',
      interactionLabel: 'Ignite Golden Dust',
      message:
        'Congratulations on uncovering every secret room, Subham Smaranika Angel! May this year be filled with joy, achievements, and lasting memories!',
    },
  ],
};

export const DEFAULT_TIME_MACHINE_CONFIG = {
  entranceHeadline: 'READY FOR A LITTLE ADVENTURE?',
  entranceButtonText: 'ENTER THE TIME MACHINE',
  portalTheme: 'gold-cyber',
  enableWarpTransitions: true,
  destinations: {
    wishes: {
      title: 'Destination 1 — The World of Wishes',
      subtitle: 'Flip floating 3D golden cards to discover 50+ joyful wishes.',
    },
    memories: {
      title: 'Destination 2 — The World of Memories',
      subtitle: 'An immersive 3D photo exhibition & cinematic slideshow.',
    },
    inspiration: {
      title: 'Destination 3 — The World of Inspiration',
      subtitle: 'Explore 50+ inspiring quotes on happiness, courage, dreams & success.',
    },
    surprises: {
      title: 'Destination 4 — The World of Surprises',
      subtitle: 'Magical gift boxes, floating balloons, hidden stars & photo surprises.',
    },
    celebration: {
      title: 'Destination 5 — The World of Celebration',
      subtitle: '3D birthday cake, interactive candles, confetti & grand fireworks.',
    },
  },
};

export const DEFAULT_MUSEUM_CONFIG = {
  museumTitle: 'THE ANGEL EXPERIENCE — A WORLD OF CELEBRATION',
  welcomeHeadline: 'WELCOME, SUBHAM SMARANIKA ANGEL',
  unlockFinaleRequiresAllRooms: true,
  rooms: {
    room1: {
      title: 'Room 1: The Photography Exhibition',
      guideText: 'Welcome to the Photography Wing! Click any glowing frame in the 3D gallery to admire portraits fullscreen or launch a slideshow.',
    },
    room2: {
      title: 'Room 2: The Hall of Wishes',
      guideText: 'Step inside the Hall of Wishes! Flip any floating wish card or spin the generator for 50+ cheerful birthday wishes.',
    },
    room3: {
      title: 'Room 3: The Inspiration Gallery',
      guideText: 'Take a peaceful stroll through uplifting words on confidence, dreams, courage, success, and happiness.',
    },
    room4: {
      title: 'Room 4: The Mystery Exhibition',
      guideText: 'Five illuminated mystery boxes await you here! Open all five exhibits to unlock a bonus celebration reward.',
    },
    room5: {
      title: 'Room 5: The Celebration Hall',
      guideText: 'Blow out interactive candles on the giant 3D birthday cake, launch balloons, fire confetti, and enjoy fireworks!',
    },
  },
  mysteryBoxes: [
    { id: 'mb-1', label: 'Mystery Exhibit I', surprise: 'Golden Starlight wish: May joyful discoveries greet Subham Smaranika Angel every single morning!' },
    { id: 'mb-2', label: 'Mystery Exhibit II', surprise: 'Celebration Toast: Here is to proud accomplishments and sunlit adventures ahead for Subham Smaranika Angel!' },
    { id: 'mb-3', label: 'Mystery Exhibit III', surprise: 'Confidence Keepsake: Subham Smaranika Angel, your calm poise and warmth brighten every room you step into.' },
    { id: 'mb-4', label: 'Mystery Exhibit IV', surprise: 'Horizon Blessing: May every dream Subham Smaranika Angel nurtures with patience turn into a bright milestone!' },
    { id: 'mb-5', label: 'Mystery Exhibit V', surprise: 'Grand Exhibit Note: Happy Birthday, Subham Smaranika Angel! Wishing you endless laughter and peace of mind!' },
  ],
  hiddenExhibits: [
    { id: 'ex-star', kind: 'star', location: 'entrance', title: 'Glowing Exhibit Star', message: 'A hidden star glows for Subham Smaranika Angel — wishing you clarity and happiness all year long!' },
    { id: 'ex-gift', kind: 'gift', location: 'room1', title: 'Hidden Keepsake Gift', message: 'Small Mystery Keepsake for Subham Smaranika Angel: May unexpected delightful moments greet you wherever this new year leads.' },
    { id: 'ex-crystal', kind: 'crystal', location: 'room2', title: 'Floating Prism Crystal', message: 'Crystal Reflection for Subham Smaranika Angel: True elegance shines through curiosity, determination, and kindness.' },
    { id: 'ex-frame', kind: 'frame', location: 'room3', title: 'Golden Picture Frame', photoUrl: '/images/birthday-photo-4.webp', message: 'Treasured Gallery Portrait uncovered for Subham Smaranika Angel from the Golden Frame exhibit!' },
    { id: 'ex-wish', kind: 'wish', location: 'room4', title: 'Secret Scroll Wish', message: 'May this birthday mark the beginning of Subham Smaranika Angel’s boldest, happiest chapter yet!' },
  ],
};

export const DEFAULT_SITE_STATE = {
  herName: 'Subham Smaranika Angel',
  heroSubtitle:
    'Today is all about celebrating you, your beautiful smile, and all the wonderful moments waiting ahead. May your new chapter be filled with happiness, laughter and countless reasons to smile. Happy Birthday!',
  openingHeadline: 'A SPECIAL DAY FOR A SPECIAL PERSON',
  openingButtonText: 'WELCOME TO YOUR WORLD ✨',
  birthdayDate: '2027-01-01',
  unlockConfig: {
    enabled: true,
    unlockDate: '2027-01-01',
    unlockTime: '00:00:00',
    timeZone: 'Asia/Kolkata',
  },
  letterTitle: PERSONAL_BIRTHDAY_LETTER.envelopeTitle,
  letterGreeting: PERSONAL_BIRTHDAY_LETTER.greeting,
  letterBody: DEFAULT_LETTER_BODY,
  letterClosing: PERSONAL_BIRTHDAY_LETTER.closing,
  dedicatedTitle: 'A Little Something For You 🎉',
  dedicatedBody:
    'Today is a bright reminder of how inspiring, capable, and genuinely appreciated you are, Subham Smaranika Angel. May every step ahead bring you calm confidence, cheerful laughter, vibrant health, and unforgettable adventures.',
  dedicatedSignature: 'Cheers to a brilliant year ahead! ✨',
  giftNotes: [
    'Golden Keepsake: May this year bring Subham Smaranika Angel unexpected smiles, peaceful mornings, and moments worth celebrating.',
    'Birthday Blessing: Wishing Subham Smaranika Angel steady confidence, joyful adventures, and bright milestones all year long.',
    'Starlight Note: Wherever this next chapter takes you, may you always feel proud, inspired, and celebrated.',
  ],
  cheerMessage:
    'Sending bright birthday cheer and warm celebration vibes to Subham Smaranika Angel! 🎉✨',
  allExploredMessage:
    'You explored every chapter of this birthday adventure, Subham Smaranika Angel! Wishing you an unforgettable year filled with happiness, success, and adventure. ✨🎉',
  finaleMessage:
    'Some moments are worth revisiting, some wishes are worth keeping, and some days deserve to be celebrated again and again.\n\nMay your journey ahead be full of happiness, confidence, wonderful opportunities and beautiful memories.\n\nKeep smiling, keep shining and keep being yourself.\n\nHappy Birthday, Subham Smaranika Angel!',
  animationSettings: {
    particlesIntensity: 'high',
    enableConfetti: true,
    enable3DCamera: true,
  },
  islandDesign: DEFAULT_ISLAND_DESIGN,
  cinemaConfig: DEFAULT_CINEMA_CONFIG,
  timeMachineConfig: DEFAULT_TIME_MACHINE_CONFIG,
  museumConfig: DEFAULT_MUSEUM_CONFIG,
  musicTrackUrl: '/audio/dilruba-dilnasheen.mp3',
  musicTrackName: 'Dilruba Dilnasheen',
  wishes: DEFAULT_WISHES,
  finaleWish: FINALE_SURPRISE_WISH,
  quotes: DEFAULT_QUOTES,
  photos: DEFAULT_PHOTOS,
  secrets: DEFAULT_SECRETS,
};
