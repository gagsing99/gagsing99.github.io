/**
 * THE JOURNEY OF US - configuration & content.
 * Everything personal (names, final message, photos, token captions) lives here.
 */
window.JOU = window.JOU || {};

JOU.CONFIG = {
  W: 480,
  H: 854,
  SAVE_KEY: 'journey-of-us-save-v1',

  // ---- PERSONALISE ME -------------------------------------------------
  herName: 'My Love',
  hisName: 'Your Husband',
  subtitle: 'A Little Anniversary Adventure',

  // The final reveal. One string per line; use '' for a pause/blank line.
  finalMessage: [
    'The world gave us a thousand places to explore,',
    'a million things to taste,',
    'endless reasons to laugh...',
    '',
    'But my favourite destination',
    'will always be you.',
    '',
    'Happy Anniversary, my love. \u2764\uFE0F'
  ],

  // Optional memory gallery: add photo paths (e.g. 'assets/photos/us1.jpg') and optional captions.
  // Leave empty to skip the gallery. Files that fail to load are skipped silently.
  gallery: [
    // { src: 'assets/photos/us1.jpg', caption: 'Our favourite day' },
  ],

  // Captions for the four "Moments of Us" tokens (shown on level-complete screens)
  moments: [
    { title: 'Moment of Us #1', text: 'Every great story begins with a really good glass of wine.' },
    { title: 'Moment of Us #2', text: 'Ramen at midnight: proof that anywhere with you is home.' },
    { title: 'Moment of Us #3', text: 'Wherever we landed, the best part was who I landed next to.' },
    { title: 'Moment of Us #4', text: 'Pizza, music, laughter. You make ordinary days a festival.' }
  ],
  // ---------------------------------------------------------------------

  FLOW: ['WineScene', 'RamenScene', 'TravelScene', 'FestivalScene', 'FinalQuestScene', 'EndingScene'],
  WORLD_NAMES: [
    'World 1 \u00B7 The Wine Garden',
    'World 2 \u00B7 Ramen Street',
    'World 3 \u00B7 The Travel Adventure',
    'World 4 \u00B7 Food, Music & Fun',
    'World 5 \u00B7 The Final Love Quest'
  ],
  FONT_TITLE: 'Georgia, "Palatino Linotype", serif',
  FONT_UI: '"Trebuchet MS", "Segoe UI", Helvetica, Arial, sans-serif'
};

JOU.COLORS = {
  plum: 0x2a1538, night: 0x14102b, wine: 0x8c1d40, rose: 0xe85d75, blush: 0xffb3b3,
  gold: 0xf6c35b, cream: 0xfff1d6, sage: 0x7fae7a, teal: 0x2fb5a8, sky: 0xff9a76
};

/** Banter library. Use JOU.Dialogue.line('category') to get a random one. */
JOU.LINES = {
  heart: ['Warning: excessive levels of cuteness detected.', 'Collected one heart. You already owned mine.', 'Another heart! Greedy, but I allow it.', 'Heart secured. Chemistry: still undefeated.', 'Aww. That one had your name on it.'],
  star: ['A star! Fitting, since you outshine them all.', 'Star collected. Wish granted: more of you.', 'Shiny! Almost as shiny as your smile.', 'You catch stars like you catch my attention.'],
  grape: ['Grape acquired. Wine is basically fruit, right?', 'Mmm, future wine. Patience, my love.', 'Grape #%n. Pinky up, darling.', 'Hidden grape found. Detective skills: elite.'],
  stamp: ['Passport stamped! Destination unlocked: wherever you are.', 'Another stamp. Our passports have great taste.', 'Stamp collected. Frequent-flyer-in-love status.'],
  correct: ['Flawless. Do you ever get tired of being right?', 'Correct! Achievement unlocked: still putting up with each other!', 'Nailed it. Marry me again?', 'Perfect! Mama is on fire.', 'Yes! You are the brains AND the beauty.'],
  wrong: ['Plot twist: that was NOT it.', 'Bold choice. Wrong, but bold.', 'Hmm. Questionable, but I love you anyway.', 'Oops! Let us pretend that did not happen.', 'Close! In an alternate universe.', 'Your confidence is adorable. The answer is not.'],
  hit: ['Ouch! Even the obstacles are jealous of you.', 'Bonk! Shake it off, gorgeous.', 'That one was not in the romance brochure.', 'Plot twist: the floor attacked.'],
  time: ['Time is up! But we have forever.', 'Tick tock... love has no deadline, games do.'],
  start: ['Ready when you are, partner.', 'Adventure mode: activated.', 'Let us make a memory.'],
  him: ['Psst... you look amazing today.', 'Nobody does this better than you.', 'I would pick you in every universe.', 'Best co-pilot ever.']
};

/** Mutable runtime services get attached here by the system files. */
JOU.services = {};

/** Scene classes self-register here; main.js hands the list to Phaser. */
JOU.sceneClasses = [];
JOU.register = function (cls) { JOU.sceneClasses.push(cls); return cls; };
