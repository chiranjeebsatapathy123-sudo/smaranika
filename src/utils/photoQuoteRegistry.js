/**
 * Central Structured Photo Identity & Quote Registry
 * --------------------------------------------------
 * Gives every uploaded photograph:
 *  - Unique photo ID (validated for global uniqueness)
 *  - Individual title, birthdayCaption, objectPos, aspect, & presentationStyle
 *  - Distinct section-specific quote variations across all 9 showcase wings
 *    (gallery, timeline, journey, museum, worldOfMoments, timeMachine,
 *     island, surprise, finale) tailored to each photograph's setting & warmth
 *  - Zero duplicate quotes or captions across photos OR sections
 *  - Friendly, cheerful, non-romantic wording tailored for Subham Smaranika Angel
 */

export const REGISTRY_SECTIONS = [
  'gallery',
  'timeline',
  'journey',
  'museum',
  'worldOfMoments',
  'timeMachine',
  'island',
  'surprise',
  'finale',
  'secretGarden',
  'keepsake',
];

export const SECTION_TITLES = {
  gallery: 'Photo Memories Gallery',
  timeline: 'Memory Timeline',
  journey: 'Through the Moments',
  museum: 'Museum Exhibition Hall',
  worldOfMoments: 'World of Wonderful Moments',
  timeMachine: 'Time-Capsule Hologram',
  island: 'Memory Island Terrace',
  surprise: 'Pick a Surprise',
  finale: 'Birthday Film Finale',
  secretGarden: 'The Secret Garden',
  keepsake: 'Digital Birthday Keepsake',
};

export const PHOTO_METADATA = {
  eye: {
    aspect: 'landscape',
    objectPos: 'object-center',
    presentationStyle: 'golden-reveal',
    birthdayCaption: 'Bright eyes framed with a gentle spark—ready to welcome a joyful new birthday year.',
  },
  photo1: {
    aspect: 'square',
    objectPos: 'object-top',
    presentationStyle: 'portrait-frame',
    birthdayCaption: 'Royal blue silk beside warm sunlit walls—classic grace glowing on your special day.',
  },
  photo2: {
    aspect: 'square',
    objectPos: 'object-top',
    presentationStyle: 'polaroid',
    birthdayCaption: 'An easy, sunlit smile that brings instant cheer to every birthday celebration.',
  },
  photo3: {
    aspect: 'square',
    objectPos: 'object-top',
    presentationStyle: 'golden-reveal',
    birthdayCaption: 'Standing tall in golden courtyard light with quiet pride and festive elegance.',
  },
  photo4: {
    aspect: 'portrait',
    objectPos: 'object-top',
    presentationStyle: 'minimal',
    birthdayCaption: 'Ivory embroidery and golden warmth—wishing you peace and bright confidence all year.',
  },
  photo5: {
    aspect: 'portrait',
    objectPos: 'object-center',
    presentationStyle: 'polaroid',
    birthdayCaption: 'Intricate henna patterns and golden bangles celebrating joyful festive craftsmanship.',
  },
  photo6: {
    aspect: 'portrait',
    objectPos: 'object-top',
    presentationStyle: 'portrait-frame',
    birthdayCaption: 'Open balcony breezes and crisp white grace—step lightly into wonderful new chapters.',
  },
  photo7: {
    aspect: 'portrait',
    objectPos: 'object-top',
    presentationStyle: 'timeline-badge',
    birthdayCaption: 'Playful terrace sunshine and rosy blooms catching a carefree celebratory laugh.',
  },
  photo8: {
    aspect: 'portrait',
    objectPos: 'object-top',
    presentationStyle: 'golden-reveal',
    birthdayCaption: 'Golden-hour staircase glow framed between clear skies and peaceful confidence.',
  },
  photo9: {
    aspect: 'portrait',
    objectPos: 'object-top',
    presentationStyle: 'minimal',
    birthdayCaption: 'Wind-swept rooftop energy celebrating the freedom and spark of a fresh birthday orbit.',
  },
  'photo-c4c08a51': {
    aspect: 'portrait',
    objectPos: 'object-top',
    presentationStyle: 'portrait-frame',
    birthdayCaption: 'Soft floral motifs against crisp geometric lines—poised for bright milestones ahead.',
  },
  'photo-c5cbcab3': {
    aspect: 'wide',
    objectPos: 'object-center',
    presentationStyle: 'cinematic-wide',
    birthdayCaption: 'Expressive dark eyes lit with calm curiosity—looking forward to wonderful surprises.',
  },
  'photo-0c20390e': {
    aspect: 'square',
    objectPos: 'object-top',
    presentationStyle: 'polaroid',
    birthdayCaption: 'Blue skies above and cobalt cheer below—wishing you bright horizons on every adventure.',
  },
  'photo-4ea63e0f': {
    aspect: 'landscape',
    objectPos: 'object-top',
    presentationStyle: 'cinematic-wide',
    birthdayCaption: 'A thoughtful pause in forest emerald—holding steady optimism for everything coming next.',
  },
  'photo-d8f1dd38': {
    aspect: 'portrait',
    objectPos: 'object-top',
    presentationStyle: 'portrait-frame',
    birthdayCaption: 'Deep teal shimmer, silver earrings, and a radiant birthday smile full of quiet warmth.',
  },
  'photo-d500aa99': {
    aspect: 'wide',
    objectPos: 'object-[70%_20%]',
    presentationStyle: 'cinematic-wide',
    birthdayCaption: 'Fresh garden leaves framing golden yellow cheer and vibrant emerald bangles.',
  },
  'photo-4d3dd042': {
    aspect: 'portrait',
    objectPos: 'object-top',
    presentationStyle: 'minimal',
    birthdayCaption: 'Sunlit lounge calm in tailored stripes—ready for proud achievements and rewarding days.',
  },
  'photo-42f60768': {
    aspect: 'square',
    objectPos: 'object-top',
    presentationStyle: 'timeline-badge',
    birthdayCaption: 'Glancing gracefully beneath an open pastel sky with henna artistry in gentle motion.',
  },
  'photo-1cfe5bb3': {
    aspect: 'landscape',
    objectPos: 'object-top',
    presentationStyle: 'cinematic-wide',
    birthdayCaption: 'Warm table-side cheerfulness glowing in emerald green with an effortless smile.',
  },
  'photo-458295bd': {
    aspect: 'landscape',
    objectPos: 'object-[45%_18%]',
    presentationStyle: 'polaroid',
    birthdayCaption: 'Rooftop sunlight and smiling eyes peeking brightly past intricate henna details.',
  },
  'photo-883957a5': {
    aspect: 'wide',
    objectPos: 'object-center',
    presentationStyle: 'golden-reveal',
    birthdayCaption: 'Sunlit lime yellow and stacked green bangles celebrating vibrant color and spirit.',
  },
};

export const PHOTO_QUOTE_REGISTRY = {
  eye: {
    gallery: {
      title: 'The Quiet Spark',
      quote: 'A calm gaze carries more quiet strength than a thousand spoken introductions.',
    },
    timeline: {
      title: 'First Light Portal',
      quote: 'Every meaningful chapter begins with a clear outlook and steady wonder.',
    },
    journey: {
      title: 'Gateway Frame',
      quote: 'Seeing beauty in small details turns an ordinary year into something rare.',
    },
    museum: {
      title: 'Hallmark Focus',
      quote: 'True presence needs no spotlight; clarity and poise create their own glow.',
    },
    worldOfMoments: {
      title: 'Horizon Look',
      quote: 'Eyes lifted toward tomorrow discover possibilities waiting quietly in plain sight.',
    },
    timeMachine: {
      title: 'Timeless Vision',
      quote: 'A hopeful perspective stays vibrant across every season of life.',
    },
    island: {
      title: 'Beacon Terrace',
      quote: 'May your curiosity always guide you toward brighter shores and clear horizons.',
    },
    surprise: {
      title: 'Golden Glimpse',
      quote: 'One thoughtful glance holds enough warmth to brighten an entire celebration.',
    },
    finale: {
      title: 'Closing Spark',
      quote: 'Keep looking ahead with quiet confidence—your brightest scenes are yet to come.',
    },
  },

  photo1: {
    gallery: {
      title: 'Cobalt Courtyard',
      quote: 'Poise shows itself effortlessly when tradition meets genuine self-assurance.',
    },
    timeline: {
      title: 'First Chapter Glow',
      quote: 'Royal blue drapes against sunlit walls capture an atmosphere of timeless peace.',
    },
    journey: {
      title: 'Golden Stillness',
      quote: 'Calm confidence gives every courtyard a warmer welcome simply by arriving.',
    },
    museum: {
      title: 'Pedestal One',
      quote: 'Composed elegance turns afternoon light into a memory worth framing forever.',
    },
    worldOfMoments: {
      title: 'Quiet Crown',
      quote: 'Stand tall in your own rhythm and let indigo and gold speak without hurry.',
    },
    timeMachine: {
      title: 'Amber Capsule',
      quote: 'Classic serenity never fades; it deepens with every joyful birthday milestone.',
    },
    island: {
      title: 'Serenity Overlook',
      quote: 'Sunlit shutters and rich sapphire tones reflect best in a grounded spirit.',
    },
    surprise: {
      title: 'Silk Ribbon Reveal',
      quote: 'Here is a birthday wish for calm afternoons and proud, unhurried victories.',
    },
    finale: {
      title: 'Starlight Poise',
      quote: 'May dignity, warmth, and easy laughter stay close in every new chapter.',
    },
  },

  photo2: {
    gallery: {
      title: 'Bright Spirit',
      quote: 'A genuine smile brings sudden daylight to everyone lucky enough to cross its path.',
    },
    timeline: {
      title: 'Dawn of Laughter',
      quote: 'Joy grows twice as bright whenever it shines straight from an open heart.',
    },
    journey: {
      title: 'Sunlit Pause',
      quote: 'May cheerful mornings greet you before the day even learns your name.',
    },
    museum: {
      title: 'Gallery Radiance',
      quote: 'Bold contrasts fade behind a warm laugh worn with effortless lightness.',
    },
    worldOfMoments: {
      title: 'Sparkling Orbit',
      quote: 'Genuine friendliness leaves every gathering warmer than it was before.',
    },
    timeMachine: {
      title: 'Sunshine Archive',
      quote: 'Even years from now, this bright expression will echo pure celebration.',
    },
    island: {
      title: 'Daylight Breeze',
      quote: 'Let sunny optimism turn every challenge into a confident stepping stone.',
    },
    surprise: {
      title: 'Golden Sparkler',
      quote: 'Open this frame to find a thousand reasons for your year to keep glowing.',
    },
    finale: {
      title: 'Bright Encore',
      quote: 'Never dim that spontaneous joy—everything looks lighter when you smile.',
    },
  },

  photo3: {
    gallery: {
      title: 'Golden Hour Saree',
      quote: 'Warm courtyard sunshine suits a spirit that brings steady comfort to every hour.',
    },
    timeline: {
      title: 'Honeyed Courtyard',
      quote: 'Golden moments arrive naturally when you walk with patience and heart.',
    },
    journey: {
      title: 'Warm Horizon',
      quote: 'Filtered leaf shadows and gold borders honor how rewarding earnest steps can be.',
    },
    museum: {
      title: 'Champagne Wing',
      quote: 'Natural luminosity needs little embellishment to command gentle admiration.',
    },
    worldOfMoments: {
      title: 'Saffron Halo',
      quote: 'Carry your own sunshine and every stone courtyard softens into welcoming gold.',
    },
    timeMachine: {
      title: 'Solaris Frame',
      quote: 'Captured in clear amber light, ready to inspire bright days all year round.',
    },
    island: {
      title: 'Amber Cove',
      quote: 'May rewarding opportunities meet you smoothly right at the water edge.',
    },
    surprise: {
      title: 'Sunbeam Box',
      quote: 'A pocketful of warm afternoon magic wrapped especially for your birthday.',
    },
    finale: {
      title: 'Evening Glory',
      quote: 'May every sunset bring gratitude and every sunrise bring fresh excitement.',
    },
  },

  photo4: {
    gallery: {
      title: 'Ivory Serenity',
      quote: 'Soft chikankari textures mirror a gentle spirit anchored in steady strength.',
    },
    timeline: {
      title: 'Graceful Anchor',
      quote: 'True strength wears kindness softly and moves toward its goals calmly.',
    },
    journey: {
      title: 'Velvet Moment',
      quote: 'Measured grace balances ambitious plans with quiet inner peace.',
    },
    museum: {
      title: 'Classic Alcove',
      quote: 'Under gallery lamps, quiet composure becomes the finest artwork in the hall.',
    },
    worldOfMoments: {
      title: 'Marble Balance',
      quote: 'Hold your center steady while life swirls happily with new adventures.',
    },
    timeMachine: {
      title: 'Heirloom Portrait',
      quote: 'Character rooted in kindness grows richer with every passing birthday.',
    },
    island: {
      title: 'Pearl Pavilion',
      quote: 'Peaceful focus turns distant wishes into well-crafted realities.',
    },
    surprise: {
      title: 'Ivory Knot',
      quote: 'Unwrap calm courage for every rewarding milestone waiting on your calendar.',
    },
    finale: {
      title: 'Noble Finale',
      quote: 'Stand proud of how far you have traveled and welcome everything ahead.',
    },
  },

  photo5: {
    gallery: {
      title: 'Artistry in Mehndi',
      quote: 'Fine henna swirls and bangles celebrate patient craft and festive joy.',
    },
    timeline: {
      title: 'Crafted Harmony',
      quote: 'Thoughtful traditions blossom anew whenever honored with care and delight.',
    },
    journey: {
      title: 'Ivory & Gold',
      quote: 'Beauty lives inside small, deliberate touches woven gently through a celebration.',
    },
    museum: {
      title: 'Porcelain Vitrine',
      quote: 'Delicate craft and crisp golden shimmer unite inside a joyful signature study.',
    },
    worldOfMoments: {
      title: 'Luminous Thread',
      quote: 'Intricate patterns shine clearest when paired with celebratory spirit.',
    },
    timeMachine: {
      title: 'Silver & Gold Relic',
      quote: 'Timeless artistry keeps its quiet wonder across every changing season.',
    },
    island: {
      title: 'Craftsmanship Arch',
      quote: 'Celebrate the thoughtful detail you bring to everything you choose to create.',
    },
    surprise: {
      title: 'Festive Casket',
      quote: 'A tribute to creative poise and warm festive brightness all twelve months.',
    },
    finale: {
      title: 'White Silk Encore',
      quote: 'May crisp elegance and heartfelt cheers follow your proudest endeavors.',
    },
  },

  photo6: {
    gallery: {
      title: 'Sunny Balcony Grace',
      quote: 'Open air and pure white elegance reflect a mind ready for wonderful journeys.',
    },
    timeline: {
      title: 'Midday Ease',
      quote: 'Effortless cheer reminds everyone how comfortably happiness fits simple daylight.',
    },
    journey: {
      title: 'Breezy Passage',
      quote: 'Step onto open terraces with lightness, curiosity, and joyful confidence.',
    },
    museum: {
      title: 'Daylight Atrium',
      quote: 'Fresh greenery and sheer white folds frame a natural warmth that lifts the room.',
    },
    worldOfMoments: {
      title: 'Clear Zenith',
      quote: 'Beneath wide morning skies, every worthwhile dream feels within clean reach.',
    },
    timeMachine: {
      title: 'Solstice Lens',
      quote: 'Crisp balcony light preserved cleanly so its cheerful spark stays vivid forever.',
    },
    island: {
      title: 'Sunlit Veranda',
      quote: 'Wishing you breezy weekends, clear paths, and happy discoveries.',
    },
    surprise: {
      title: 'Daylight Parcel',
      quote: 'May open skies and bright timing accompany your plans throughout the year.',
    },
    finale: {
      title: 'Radiant Closing',
      quote: 'Keep facing the light—bright opportunities recognize cheerful determination.',
    },
  },

  photo7: {
    gallery: {
      title: 'Rosy Terrace Cheer',
      quote: 'Vibrant pink prints and candid laughter bring playful joy to the rooftop.',
    },
    timeline: {
      title: 'Festival Beat',
      quote: 'Spontaneous energy turns sunny afternoons into stories worth retelling.',
    },
    journey: {
      title: 'Prism Frame',
      quote: 'Warm rose patterns reflect another lighthearted facet of your spirited year.',
    },
    museum: {
      title: 'Chroma Hall',
      quote: 'Joyful vivacity adds unforgettable color along the main exhibition corridor.',
    },
    worldOfMoments: {
      title: 'Carnival Star',
      quote: 'Laugh freely, dream brightly, and savor every playful milestone ahead.',
    },
    timeMachine: {
      title: 'Kaleidoscope',
      quote: 'A spirited burst of celebration frozen gently at peak happiness.',
    },
    island: {
      title: 'Coral Promontory',
      quote: 'Lighthearted joy keeps the mood lifted even across busy seasons.',
    },
    surprise: {
      title: 'Confetti Chest',
      quote: 'Unbox vivid adventures, sunny conversations, and well-earned applause.',
    },
    finale: {
      title: 'Coloratura Wish',
      quote: 'May life paint your next year in bold strokes of cheer and achievement.',
    },
  },

  photo8: {
    gallery: {
      title: 'Sunset Staircase',
      quote: 'Warm golden light follows every steady climb toward clear, wide horizons.',
    },
    timeline: {
      title: 'Dusk Ascent',
      quote: 'Each higher step opens fresher breezes and calmer pride in how far you have come.',
    },
    journey: {
      title: 'Rosewood Light',
      quote: 'Evening sun honors both earnest effort and peaceful celebration.',
    },
    museum: {
      title: 'Twilight Niche',
      quote: 'Cream embroidery against warm terracotta lines composes a striking portrait study.',
    },
    worldOfMoments: {
      title: 'Horizon Crest',
      quote: 'Pause at the top of the stairs to enjoy how bright the skyline feels today.',
    },
    timeMachine: {
      title: 'Dusk Horizon',
      quote: 'Golden terrace shadows hold steady promise for luminous tomorrows ahead.',
    },
    island: {
      title: 'Lantern Point',
      quote: 'As soft twilight arrives, calm confidence lights up every step ahead.',
    },
    surprise: {
      title: 'Twilight Gift',
      quote: 'Wishing you peaceful evenings crowned with genuine pride in your progress.',
    },
    finale: {
      title: 'Afterglow Wish',
      quote: 'May quiet contentment meet you at the close of every fulfilling day.',
    },
  },

  photo9: {
    gallery: {
      title: 'Skyline Breeze',
      quote: 'Rooftop motion sparkles brightest when you move fearlessly toward fresh dreams.',
    },
    timeline: {
      title: 'Dynamic Stride',
      quote: 'Carefree enthusiasm keeps exciting goals moving swiftly toward reality.',
    },
    journey: {
      title: 'Windborne Scene',
      quote: 'Movement and color share one vibrant rooftop frame full of freedom.',
    },
    museum: {
      title: 'Kinetic Studio',
      quote: 'Unposed vitality brings lively movement to this architectural exhibition frame.',
    },
    worldOfMoments: {
      title: 'Skyward Current',
      quote: 'Catch uplifting tailwinds into rewarding journeys and memorable milestones.',
    },
    timeMachine: {
      title: 'Velocity Pulse',
      quote: 'Unfiltered rooftop joy preserves a bright sense of wonder and drive.',
    },
    island: {
      title: 'Zephyr Ridge',
      quote: 'Turn bold ideas into real wins beneath an open evening sky.',
    },
    surprise: {
      title: 'Rose Spark Ribbon',
      quote: 'Here is to dynamic mornings overflowing with clarity, energy, and cheer.',
    },
    finale: {
      title: 'Ascending Wish',
      quote: 'Keep climbing cleanly toward heights that match your wonderful spirit.',
    },
  },

  'photo-c4c08a51': {
    gallery: {
      title: 'Noir Blossom Poise',
      quote: 'Crisp black tones and delicate blooms celebrate quiet poise with unmistakable style.',
    },
    timeline: {
      title: 'Opening Verse',
      quote: 'Fresh milestones shine clearest when greeted with composed enthusiasm.',
    },
    journey: {
      title: 'Starlit Prelude',
      quote: 'Step smoothly into a birthday chapter crafted for growth and bright moments.',
    },
    museum: {
      title: 'East Wing One',
      quote: 'Monochrome bricks contrast cleanly with rose-patterned sleeves and warm grace.',
    },
    worldOfMoments: {
      title: 'Contrast Crest',
      quote: 'Bright character stands out vividly against any backdrop life paints.',
    },
    timeMachine: {
      title: 'Genesis Seal',
      quote: 'A crisp signature portrait welcoming an inspiring new birthday orbit.',
    },
    island: {
      title: 'Courtyard Arch',
      quote: 'May focused mornings bring rewarding news and peaceful confidence.',
    },
    surprise: {
      title: 'Champagne Knot',
      quote: 'Unseal a heartfelt cheer for bright endeavors and encouraging support.',
    },
    finale: {
      title: 'Rising Anthem',
      quote: 'Let this bright year outshine every hopeful goal you set before.',
    },
  },

  'photo-c5cbcab3': {
    gallery: {
      title: 'Expressive Clarity',
      quote: 'Thoughtful eyes speak gently of warmth, quiet resilience, and bright imagination.',
    },
    timeline: {
      title: 'Calm Perspective',
      quote: 'Clear focus shapes wonderful ideas long before a single word is spoken.',
    },
    journey: {
      title: 'Studio Gaze',
      quote: 'Pause inside the quiet strength behind every purposeful dream you pursue.',
    },
    museum: {
      title: 'Portrait Study II',
      quote: 'Unflinching natural tone captures subtle character across one intimate widescreen frame.',
    },
    worldOfMoments: {
      title: 'Daybreak Lens',
      quote: 'New horizons brighten naturally around a perceptive and kind heart.',
    },
    timeMachine: {
      title: 'Chrono Focus',
      quote: 'Warm determination reflects calmly inside eyes watching future chapters unfold.',
    },
    island: {
      title: 'Lighthouse View',
      quote: 'Start every endeavor clear-eyed, steady, and genuinely appreciated.',
    },
    surprise: {
      title: 'Vision Box',
      quote: 'Tucked inside is a wish for sharp clarity and rewarding wins all year.',
    },
    finale: {
      title: 'Dawn Crown',
      quote: 'May every morning feel like a crisp invitation to confidence and happiness.',
    },
  },

  'photo-0c20390e': {
    gallery: {
      title: 'Cerulean Rooftop',
      quote: 'Beneath wide blue skies, simple happiness turns an afternoon into a keepsake.',
    },
    timeline: {
      title: 'Blue Sky Greeting',
      quote: 'Open daylight illuminates a relaxed, upbeat smile full of bright warmth.',
    },
    journey: {
      title: 'Azure Frame',
      quote: 'Walk forward beneath clear horizons—your natural brightness needs no filter.',
    },
    museum: {
      title: 'Skyline Exhibit',
      quote: 'Cobalt hues blend smoothly with open afternoon sunlight across the upper terrace.',
    },
    worldOfMoments: {
      title: 'Cloud Nine Orbit',
      quote: 'Keep nurturing the breezy optimism that lifts everyone around you.',
    },
    timeMachine: {
      title: 'Azure Vault',
      quote: 'Bright afternoon sky tones preserve carefree joy across any season.',
    },
    island: {
      title: 'Breeze Lookout',
      quote: 'May clear sunny weather follow both your ambitions and your weekends.',
    },
    surprise: {
      title: 'Skyward Parcel',
      quote: 'A cheerful celebration of the openness and lightness you bring daily.',
    },
    finale: {
      title: 'Halo Encore',
      quote: 'Keep shining brightly in your own sky—boundless good days belong to you.',
    },
  },

  'photo-4ea63e0f': {
    gallery: {
      title: 'Emerald Reflection',
      quote: 'Thoughtful calm in forest emerald turns quiet afternoons into restorative joy.',
    },
    timeline: {
      title: 'Peaceful Tempo',
      quote: 'Curious minds find bright inspiration even during relaxed conversations at home.',
    },
    journey: {
      title: 'Cozy Study',
      quote: 'Rich emerald green pairs softly with an unhurried, reassuring smile.',
    },
    museum: {
      title: 'South Atrium',
      quote: 'Warm timber tones and leafy green prints balance warmth with calm focus.',
    },
    worldOfMoments: {
      title: 'Garden Table',
      quote: 'Steady contentment turns cozy ordinary moments into treasured chapters.',
    },
    timeMachine: {
      title: 'Spark Prism',
      quote: 'A peaceful afternoon pause preserved cleanly in rich natural colors.',
    },
    island: {
      title: 'Fern Terrace',
      quote: 'May calm clarity accompany every thoughtful plan you map out this year.',
    },
    surprise: {
      title: 'Emerald Ribbon',
      quote: 'Wrapped with good fortune for peaceful evenings and bright personal wins.',
    },
    finale: {
      title: 'Emerald Ovation',
      quote: 'May genuine delight greet you softly around every corner ahead.',
    },
  },

  'photo-d8f1dd38': {
    gallery: {
      title: 'Teal Radiance',
      quote: 'Silver accents and peacock teal bring out an unmistakable, reassuring warmth.',
    },
    timeline: {
      title: 'Festive Shimmer',
      quote: 'Intricate embroidery frames a calm, luminous expression built for celebration.',
    },
    journey: {
      title: 'Jewel-Tone Reel',
      quote: 'See how smoothly composure and warmth sit together in jewel-toned grace.',
    },
    museum: {
      title: 'Peacock Gallery',
      quote: 'Deep teal textures glow warmly beside silver jhumkas and stacked green bangles.',
    },
    worldOfMoments: {
      title: 'Jewel Crown',
      quote: 'Radiate kindness steadily and watch blessings return in abundance.',
    },
    timeMachine: {
      title: 'Teal Capsule',
      quote: 'This radiant jewel-tone portrait serves as a joyful landmark for bright tomorrows.',
    },
    island: {
      title: 'Turquoise Lagoon',
      quote: 'Let self-assurance illuminate every new opportunity stepping into your life.',
    },
    surprise: {
      title: 'Emerald Jewelry Box',
      quote: 'Open a sparkling wish for steady happiness and proud celebrations.',
    },
    finale: {
      title: 'Grand Jewel Wish',
      quote: 'Hold onto that gentle glow—it makes every special occasion shine twice as rich.',
    },
  },

  'photo-d500aa99': {
    gallery: {
      title: 'Among Green Leaves',
      quote: 'Sunlight peeking through vibrant foliage matches a fresh, optimistic heart.',
    },
    timeline: {
      title: 'Botanical Bloom',
      quote: 'Fresh greenery surrounds warm saffron tones in a joyful outdoor portrait.',
    },
    journey: {
      title: 'Garden Canopy',
      quote: 'Grow steadily toward the sun just like vibrant leaves welcoming morning light.',
    },
    museum: {
      title: 'Conservatory Wing',
      quote: 'Natural garden greens contrast cleanly with saffron sleeves and delicate mehndi.',
    },
    worldOfMoments: {
      title: 'Sunlit Compass',
      quote: 'Stay rooted in warmth while branching boldly toward everything inspiring.',
    },
    timeMachine: {
      title: 'Garden Echo',
      quote: 'A blooming outdoor frame glowing softly with heartfelt birthday wishes.',
    },
    island: {
      title: 'Botanical Haven',
      quote: 'May encouraging growth uplift every earnest effort throughout your year.',
    },
    surprise: {
      title: 'Meadow Ribbon',
      quote: 'Receive a warm birthday cheer for fresh starts and flourishing projects.',
    },
    finale: {
      title: 'Evergreen Cheer',
      quote: 'May flourishing joy and vibrant health stay close in every season.',
    },
  },

  'photo-4d3dd042': {
    gallery: {
      title: 'Crisp Afternoon',
      quote: 'Tailored simplicity and sunlit greenery create a portrait of quiet confidence.',
    },
    timeline: {
      title: 'Upward Stride',
      quote: 'Seated calmly beside wide sunny windows—ready for smart wins and bold ideas.',
    },
    journey: {
      title: 'Lounge Horizon',
      quote: 'Everyday poise feels effortless when bright purpose guides your pace.',
    },
    museum: {
      title: 'Modern Salon',
      quote: 'Clean tailored lines and gentle sunlight highlight grounded, approachable grace.',
    },
    worldOfMoments: {
      title: 'Bright Compass',
      quote: 'Keep taking thoughtful, confident steps toward everything that excites you.',
    },
    timeMachine: {
      title: 'Forward Portal',
      quote: 'Crafted for steady focus and rewarding milestones in the months ahead.',
    },
    island: {
      title: 'Glass Pavilion',
      quote: 'Every calm afternoon brainstorm prepares the way for proud tomorrow triumphs.',
    },
    surprise: {
      title: 'Stride Gift',
      quote: 'Wishing smart breakthroughs, happy journeys, and effortless clarity.',
    },
    finale: {
      title: 'Onward Applause',
      quote: 'Step into the coming year knowing bright achievements already bear your name.',
    },
  },

  'photo-42f60768': {
    gallery: {
      title: 'Pastel Sky Horizon',
      quote: 'Soft evening clouds behind cobalt patterns evoke peaceful wonder and ambition.',
    },
    timeline: {
      title: 'Vista Peak',
      quote: 'Over-the-shoulder serenity captures calm readiness for wide adventures ahead.',
    },
    journey: {
      title: 'Skyline Gaze',
      quote: 'Beyond every milestone stretches an even clearer horizon welcoming your talent.',
    },
    museum: {
      title: 'Vista Alcove',
      quote: 'Breezy sunset pastels harmonize softly with henna details and calm poise.',
    },
    worldOfMoments: {
      title: 'Skyward Crest',
      quote: 'Carry bright curiosity wherever fresh skies invite you to explore.',
    },
    timeMachine: {
      title: 'Horizon Beam',
      quote: 'Looking gently ahead toward seasons brimming with cheerful discovery.',
    },
    island: {
      title: 'Cliffside Vista',
      quote: 'May your highest hopes stretch smoothly across limitless clear skies.',
    },
    surprise: {
      title: 'Compass Box',
      quote: 'An invitation to travel joyfully, learn deeply, and thrive everywhere.',
    },
    finale: {
      title: 'Limitless Sky',
      quote: 'The widest sky opens cheerfully for someone as balanced and thoughtful as you.',
    },
  },

  'photo-1cfe5bb3': {
    gallery: {
      title: 'Emerald & Smile',
      quote: 'Relaxed happiness glows unmistakably through a bright, unhurried smile.',
    },
    timeline: {
      title: 'Tranquil Interlude',
      quote: 'Easy laughter beside warm wooden grain turns everyday hours into gold.',
    },
    journey: {
      title: 'Warm Sanctuary',
      quote: 'Authentic cheer needs no stage—one sunny expression warms an entire room.',
    },
    museum: {
      title: 'Stillness Salon',
      quote: 'Natural table-side ease brings refreshing honesty right into the exhibition.',
    },
    worldOfMoments: {
      title: 'Clover Ring',
      quote: 'Let light spirits anchor every joyful gathering across your birthday year.',
    },
    timeMachine: {
      title: 'Peace Capsule',
      quote: 'Preserving genuine contentment for every exciting milestone ahead.',
    },
    island: {
      title: 'Tranquil Veranda',
      quote: 'Wishing sunny table conversations, calm evenings, and bright morning inspiration.',
    },
    surprise: {
      title: 'Clover Casket',
      quote: 'Unbox serene strength and cheerful happiness across all twelve months.',
    },
    finale: {
      title: 'Peaceful Encore',
      quote: 'May easy joy stay beside your proudest ambitions forever.',
    },
  },

  'photo-458295bd': {
    gallery: {
      title: 'Rooftop Sparkle',
      quote: 'Playful henna poise and sparkling eyes turn golden rooftop hours pure magic.',
    },
    timeline: {
      title: 'Gala Spark',
      quote: 'Lighthearted joy makes every celebration sparkle brighter than confetti.',
    },
    journey: {
      title: 'Celebration Frame',
      quote: 'Bright eyes behind graceful mehndi capture pure celebratory happiness.',
    },
    museum: {
      title: 'Royal Conservatory',
      quote: 'Rich twilight rooftops frame spontaneous cheer with unmistakable charm.',
    },
    worldOfMoments: {
      title: 'Confetti Ring',
      quote: 'Celebrate every sweet highlight today—joy fuels tomorrow’s best chapters.',
    },
    timeMachine: {
      title: 'Jubilee Vault',
      quote: 'Sealed in cheerful spirit so this birthday brightness lingers all year long.',
    },
    island: {
      title: 'Sky Terrace',
      quote: 'Gather sunny wishes, light laughter, and joyful celebrations right here.',
    },
    surprise: {
      title: 'Jubilee Box',
      quote: 'Inside awaits a toast to happy evenings and cheerful company.',
    },
    finale: {
      title: 'Festival Finale',
      quote: 'May life hand you endless reasons to smile behind sparkling eyes.',
    },
  },

  'photo-883957a5': {
    gallery: {
      title: 'Marigold & Jade',
      quote: 'Sunny yellow paired with stacked emerald bangles shines like festival mornings.',
    },
    timeline: {
      title: 'Sunlit Crest',
      quote: 'Bold sunshine tones celebrate vibrant warmth, artistry, and uplifting spirit.',
    },
    journey: {
      title: 'Marigold Finale Frame',
      quote: 'Vibrant marigold and jade bring cheerful celebratory energy into every season.',
    },
    museum: {
      title: 'Crown Exhibit',
      quote: 'Radiant yellow fabric and mehndi detail crown the collection with lively pride.',
    },
    worldOfMoments: {
      title: 'Solar Crown',
      quote: 'Walk brightly in sunshine shades as wonderful chapters unfold seamlessly.',
    },
    timeMachine: {
      title: 'Sunbeam Crest',
      quote: 'Vibrant yellow clarity sparkles unmistakably across past, present, and future.',
    },
    island: {
      title: 'Sunburst Terrace',
      quote: 'Celebrate the bright energy you bring—may warmth return tenfold all year.',
    },
    surprise: {
      title: 'Marigold Mystery',
      quote: 'A sunlit surprise wishing brilliant success and joyous colorful days.',
    },
    finale: {
      title: 'Golden Ovation',
      quote: 'Subham Smaranika Angel, shine brightly—every sunlit chapter belongs to you.',
    },
  },
};

const SECRET_GARDEN_ENTRIES = {
  eye: {
    title: 'Twilight Iris Glade',
    quote: 'Quiet wonder notices beauty tucked softly beneath lantern-lit garden branches.',
  },
  photo1: {
    title: 'Sapphire Arbor',
    quote: 'Deep royal tones bloom timelessly beside sun-warmed stone walls and calm leaves.',
  },
  photo2: {
    title: 'Morning Blossom Smile',
    quote: 'A cheerful laugh wakes a sleeping courtyard faster than dawn sunlight.',
  },
  photo3: {
    title: 'Honeyed Sanctuary',
    quote: 'Warm foliage shadows weave golden lace around quiet afternoon grace.',
  },
  photo4: {
    title: 'Ivory Petal Bench',
    quote: 'Soft chikankari hues rest like cool moonbeams over tranquil garden paths.',
  },
  photo5: {
    title: 'Henna Vine Arbour',
    quote: 'Delicate botanical flourishes bloom cleanly in patient artistic symmetry.',
  },
  photo6: {
    title: 'Breezy Veranda Bloom',
    quote: 'Fresh wind and white cotton turn an open terrace into peaceful retreat.',
  },
  photo7: {
    title: 'Rosepetal Path',
    quote: 'Playful pink florals bounce cheerfully beside bright rooftop sunshine.',
  },
  photo8: {
    title: 'Dusk Conservatory',
    quote: 'Evening steps lead upward into clearer skies and gentle quiet pride.',
  },
  photo9: {
    title: 'Breeze-Touched Meadow',
    quote: 'Free-spirited energy flutters cleanly like satin ribbons through twilight air.',
  },
  'photo-c4c08a51': {
    title: 'Midnight Rose Arch',
    quote: 'Botanical embroidery blossoms vividly under starry evening stillness.',
  },
  'photo-c5cbcab3': {
    title: 'Lantern Reflection',
    quote: 'Calm observant eyes discover quiet poetry sleeping inside every bloom.',
  },
  'photo-0c20390e': {
    title: 'Bluebell Clearing',
    quote: 'Open cobalt skies stretch gently above a smiling rooftop daydreamer.',
  },
  'photo-4ea63e0f': {
    title: 'Moss & Fern Table',
    quote: 'Forest greens bring quiet renewal to thoughtful afternoon reflection.',
  },
  'photo-d8f1dd38': {
    title: 'Peacock Pond Glow',
    quote: 'Deep jewel tones shimmer peacefully among silver filigree and jade.',
  },
  'photo-d500aa99': {
    title: 'Botanical Canopy',
    quote: 'Saffron light peers happily through lush green garden leaves.',
  },
  'photo-4d3dd042': {
    title: 'Sunlit Atrium Bench',
    quote: 'Tailored focus settles comfortably beside indoor palms and bright panes.',
  },
  'photo-42f60768': {
    title: 'Cloud Garden Terrace',
    quote: 'Pastel dusk clouds drift past hopeful eyes tuned toward new horizons.',
  },
  'photo-1cfe5bb3': {
    title: 'Emerald Glade',
    quote: 'Easy laughter echoes warmly across quiet emerald greenery.',
  },
  'photo-458295bd': {
    title: 'Butterfly Pavilion',
    quote: 'Bright eyes and delicate henna dance together in golden sunset light.',
  },
  'photo-883957a5': {
    title: 'Marigold Parterre',
    quote: 'Vibrant marigold and stacked jade bangles celebrate blooming festivity.',
  },
};

for (const [pid, entry] of Object.entries(SECRET_GARDEN_ENTRIES)) {
  if (PHOTO_QUOTE_REGISTRY[pid]) {
    PHOTO_QUOTE_REGISTRY[pid].secretGarden = entry;
  }
}

const KEEPSAKE_ENTRIES = {
  eye: {
    title: 'Keepsake Prelude',
    quote: 'Every bright chapter stays worth revisiting whenever an ordinary day asks for extra warmth.',
  },
  photo1: {
    title: 'Sapphire Keepsake',
    quote: 'Calm poise worn lightly becomes the most timeless page in any birthday album.',
  },
  photo2: {
    title: 'Pocket of Laughter',
    quote: 'Hold close every cheerful laugh—even small bright hours grow sweeter over time.',
  },
  photo3: {
    title: 'Amber Scrapbook',
    quote: 'Sunlit patience and cheerful confidence keep brightening every season you welcome.',
  },
  photo4: {
    title: 'Cream Silk Note',
    quote: 'Quiet dignity and kindness leave footprints that years can never softly fade.',
  },
  photo5: {
    title: 'Ivory Ribbon Study',
    quote: 'Patient artistry weaves joyful little traditions right into your brightest celebrations.',
  },
  photo6: {
    title: 'Terrace Bookmark',
    quote: 'Keep stepping out toward wide daylight with peaceful clarity and gentle curiosity.',
  },
  photo7: {
    title: 'Blossom Scrapbook',
    quote: 'Save every playful afternoon so lighthearted joy always stays within easy reach.',
  },
  photo8: {
    title: 'Stairway Keepsake',
    quote: 'Remember how steadily patience turns quiet daily steps into proud higher views.',
  },
  photo9: {
    title: 'Windward Polaroid',
    quote: 'Free-spirited enthusiasm turns even brief breaks into vivid, unforgettable pages.',
  },
  'photo-c4c08a51': {
    title: 'Monochrome Stamp',
    quote: 'Balanced composure and warm smiles age cleanly into treasured lifelong keepsakes.',
  },
  'photo-c5cbcab3': {
    title: 'Reflective Folio',
    quote: 'Clear, observant grace transforms thoughtful pauses into gentle sources of strength.',
  },
  'photo-0c20390e': {
    title: 'Clear Sky Folio',
    quote: 'May bright skies meet your cheerful outlook wherever new plans choose to travel.',
  },
  'photo-4ea63e0f': {
    title: 'Forest Leaf Margin',
    quote: 'Calm afternoon reflections gently recharge bright ambition for every tomorrow.',
  },
  'photo-d8f1dd38': {
    title: 'Peacock Album Leaf',
    quote: 'Vibrant jewel tones capture a spirit rich in warmth, creativity, and poise.',
  },
  'photo-d500aa99': {
    title: 'Saffron Scrapbook',
    quote: 'Natural sunshine looks happiest paired with your open, encouraging cheerfulness.',
  },
  'photo-4d3dd042': {
    title: 'Sunlit Desk Card',
    quote: 'Steady effort carried with quiet humor brings deeply rewarding seasons ahead.',
  },
  'photo-42f60768': {
    title: 'Skyward Stamp',
    quote: 'Dream openly beneath wide dusk pastels—there is always room to soar higher.',
  },
  'photo-1cfe5bb3': {
    title: 'Emerald Keepsake',
    quote: 'Sincere warmth makes welcoming company feel anchored right beside peaceful smiles.',
  },
  'photo-458295bd': {
    title: 'Golden Dusk Stamp',
    quote: 'Pocket this bright rooftop sparkle for every new celebration still waiting ahead.',
  },
  'photo-883957a5': {
    title: 'Sunlit Finale Leaf',
    quote: 'Warm marigold and jade close this keepsake album with Subham Smaranika Angel’s unmistakable glow.',
  },
};

for (const [pid, entry] of Object.entries(KEEPSAKE_ENTRIES)) {
  if (PHOTO_QUOTE_REGISTRY[pid]) {
    PHOTO_QUOTE_REGISTRY[pid].keepsake = entry;
  }
}

const OVERFLOW_QUOTES = [
  'Bright days belong to hearts that meet each morning with curiosity and kindness.',
  'May steady growth and rewarding breakthroughs define this wonderful birthday chapter.',
  'Quiet persistence turns heartfelt hopes into proud, lasting milestones.',
  'Keep choosing joy, courage, and authenticity in every new adventure ahead.',
  'Every earnest step forward adds bright value to the story only you can write.',
  'Warm applause awaits the goals you nurture with patience and determination.',
  'Celebrate every distance traveled and welcome the vibrant horizons opening now.',
  'May calm wisdom and cheerful energy light up each room you step into.',
  'Fresh opportunities align naturally with a prepared, optimistic spirit.',
  'Here is to bright inspiration, fulfilling friendships, and proud memories ahead.',
  'True brilliance shines softly through thoughtful actions and generous smiles.',
  'Let this birthday mark twelve sunlit months of courage, balance, and joy.',
];

const PRESENTATION_CYCLE = [
  'portrait-frame',
  'polaroid',
  'minimal',
  'golden-reveal',
  'cinematic-wide',
  'timeline-badge',
];

function deterministicHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Returns deterministic, non-repeating presentation metadata for `(photo, sectionId)`.
 * Preserves individual `objectPos`, `aspect`, `presentationStyle`, `birthdayCaption`,
 * and section-specific `title` + `quote`.
 */
export function getPhotoPresentation(photo, sectionId = 'gallery') {
  if (!photo) {
    return {
      title: '',
      birthdayCaption: '',
      quote: '',
      objectPos: 'object-top',
      aspect: 'portrait',
      presentationStyle: 'portrait-frame',
    };
  }

  const meta = PHOTO_METADATA[photo.id] || {};
  const section = PHOTO_QUOTE_REGISTRY[photo.id]?.[sectionId];
  const ownerOverride = photo.sectionQuotes?.[sectionId];
  const objectPos = meta.objectPos || photo.objectPos || 'object-top';
  const aspect = meta.aspect || photo.aspect || (photo.isEntrance ? 'landscape' : 'portrait');
  const hash = deterministicHash(`${photo.id || photo.url}:${sectionId}`);
  const presentationStyle =
    meta.presentationStyle ||
    photo.presentationStyle ||
    PRESENTATION_CYCLE[deterministicHash(photo.id || photo.url) % PRESENTATION_CYCLE.length];

  const birthdayCaption =
    meta.birthdayCaption ||
    photo.birthdayCaption ||
    OVERFLOW_QUOTES[(hash + 3) % OVERFLOW_QUOTES.length];

  if (ownerOverride?.quote && ownerOverride.quote.trim()) {
    return {
      title: ownerOverride.title?.trim() || section?.title || photo.subtitle || 'Featured Moment',
      birthdayCaption,
      quote: ownerOverride.quote.trim(),
      objectPos,
      aspect,
      presentationStyle,
    };
  }

  if (section) {
    return {
      title: section.title,
      birthdayCaption,
      quote: section.quote,
      objectPos,
      aspect,
      presentationStyle,
    };
  }

  const sectionTag = SECTION_TITLES[sectionId] || 'Signature Frame';
  const baseQuote = OVERFLOW_QUOTES[hash % OVERFLOW_QUOTES.length];
  return {
    title: `${photo.subtitle || 'Portrait'} · ${sectionTag.split(' ')[0]}`,
    birthdayCaption,
    quote: `${baseQuote} (${sectionTag})`,
    objectPos,
    aspect,
    presentationStyle,
  };
}

/**
 * Returns deterministic copies of `photos` enriched with individual photo identity
 * plus section-specific `title`, `birthdayCaption`, `quote` (`caption`),
 * `objectPos`, `aspect`, and `presentationStyle`.
 */
export function enrichPhotosForSection(photos = [], sectionId = 'gallery') {
  return photos.map((photo) => {
    const pres = getPhotoPresentation(photo, sectionId);
    return {
      ...photo,
      title: pres.title,
      subtitle: pres.title,
      birthdayCaption: pres.birthdayCaption,
      caption: pres.quote,
      objectPos: pres.objectPos,
      aspect: pres.aspect,
      presentationStyle: pres.presentationStyle,
    };
  });
}

/**
 * Validates every `(photo, sectionId)` pair and per-photo identity across all supplied photos:
 *  - Unique photo IDs
 *  - Valid non-empty URLs
 *  - Non-empty title & unique birthdayCaption per photo
 *  - Non-empty unique quote per `(photoId, sectionId)` with zero collisions globally
 */
export function validatePhotoQuoteRegistry(photos = [], sections = REGISTRY_SECTIONS) {
  const seenIds = new Set();
  const duplicateIds = [];
  const seenCaptions = new Map();
  const duplicateCaptions = [];
  const seenQuotes = new Map();
  const duplicateQuotes = [];
  const missingEntries = [];
  const invalidUrls = [];
  let checkedPairs = 0;

  for (const photo of photos) {
    const id = (photo?.id || '').trim();
    if (!id) {
      duplicateIds.push('(missing id)');
    } else if (seenIds.has(id)) {
      duplicateIds.push(id);
    } else {
      seenIds.add(id);
    }

    const url = (photo?.url || '').trim();
    if (!url || (!url.startsWith('/') && !url.startsWith('http') && !url.startsWith('data:'))) {
      invalidUrls.push({ photoId: id || 'unknown', url });
    }

    const basePres = getPhotoPresentation(photo, sections[0] || 'gallery');
    const normCap = (basePres.birthdayCaption || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!normCap) {
      missingEntries.push({ photoId: id || 'unknown', sectionId: 'birthdayCaption' });
    } else if (seenCaptions.has(normCap) || seenQuotes.has(normCap)) {
      duplicateCaptions.push({ photoId: id, birthdayCaption: basePres.birthdayCaption });
    } else {
      seenCaptions.set(normCap, id);
    }

    for (const sectionId of sections) {
      checkedPairs += 1;
      const pres = getPhotoPresentation(photo, sectionId);
      const normQuote = (pres.quote || '').trim().toLowerCase().replace(/\s+/g, ' ');

      if (!pres.title || !normQuote) {
        missingEntries.push({ photoId: id || 'unknown', sectionId });
        continue;
      }

      if (seenQuotes.has(normQuote) || seenCaptions.has(normQuote)) {
        duplicateQuotes.push({
          quote: pres.quote,
          first: seenQuotes.get(normQuote) || seenCaptions.get(normQuote),
          duplicate: { photoId: id, sectionId },
        });
      } else {
        seenQuotes.set(normQuote, { photoId: id, sectionId });
      }
    }
  }

  const valid =
    duplicateIds.length === 0 &&
    invalidUrls.length === 0 &&
    missingEntries.length === 0 &&
    duplicateCaptions.length === 0 &&
    duplicateQuotes.length === 0;

  return {
    valid,
    photoCount: photos.length,
    sectionCount: sections.length,
    checkedPairs,
    uniqueQuotesCount: seenQuotes.size,
    uniqueCaptionsCount: seenCaptions.size,
    duplicateIds,
    invalidUrls,
    missingEntries,
    duplicateCaptions,
    duplicateQuotes,
    summary: valid
      ? `Validated ${photos.length} unique photo IDs, ${seenCaptions.size} unique birthday captions, and ${checkedPairs} unique section quotes (0 duplicates, 0 errors).`
      : `Issues: dupIDs=${duplicateIds.length}, invalidUrls=${invalidUrls.length}, missing=${missingEntries.length}, dupCaptions=${duplicateCaptions.length}, dupQuotes=${duplicateQuotes.length}.`,
  };
}
