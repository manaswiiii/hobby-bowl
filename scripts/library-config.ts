/**
 * Hand-maintained curation applied when importing hobby-bowl-data.json.
 *
 * The source data was written for one person (a USC student in LA). For a general
 * site we rewrite persona-specific chits/guides to generic versions and keep the
 * LA originals as `variants` so M2 localization can bring them back for LA users.
 */
import type { Guide } from "../src/domain/schemas";

type HobbyConfig = {
  key: string;
  name: string;
  emoji: string;
  aliases: string[];
  includes?: string[];
  hidden?: boolean;
};

/** Keyed by the guide name used in hobby-bowl-data.json. */
export const HOBBIES: Record<string, HobbyConfig> = {
  "electric guitar": { key: "electric-guitar", name: "Electric guitar", emoji: "🎸", aliases: ["electric guitar", "elec guitar", "rock guitar", "lead guitar", "guitar solos", "riffs"] },
  "music theory": { key: "music-theory", name: "Music theory", emoji: "🎼", aliases: ["music theory", "theory", "songwriting", "writing songs", "composing", "composition"] },
  "acoustic guitar & singing": { key: "guitar-singing", name: "Guitar & singing", emoji: "🎤", aliases: ["guitar", "acoustic guitar", "singing", "guitar and singing", "singing and guitar", "vocals", "sing", "voice"] },
  "recording songs": { key: "recording-songs", name: "Recording songs", emoji: "🎙️", aliases: ["recording", "recording songs", "recording music", "home recording", "music production", "producing", "making music", "covers"] },
  karaoke: { key: "karaoke", name: "Karaoke", emoji: "🎶", aliases: ["karaoke", "noraebang"] },
  dance: { key: "dance", name: "Dance", emoji: "💃", aliases: ["dance", "dancing", "kpop dance", "k-pop dance", "choreography", "choreo", "hip hop dance", "salsa", "bachata"] },
  gym: { key: "gym", name: "Gym", emoji: "🏋️", aliases: ["gym", "working out", "workout", "weightlifting", "lifting", "fitness", "exercise", "strength training"] },
  "sticker book": { key: "stickers-journaling", name: "Stickers & journaling", emoji: "🌟", aliases: ["stickers", "sticker book", "journaling", "bullet journal", "bujo", "scrapbooking", "stationery", "planner"] },
  sketching: { key: "sketching", name: "Sketching", emoji: "✏️", aliases: ["sketching", "drawing", "sketch", "draw", "art", "doodling", "illustration", "urban sketching"] },
  puzzle: { key: "jigsaw-puzzles", name: "Jigsaw puzzles", emoji: "🧩", aliases: ["puzzle", "puzzles", "jigsaw", "jigsaw puzzles"] },
  lego: { key: "lego", name: "Lego", emoji: "🧱", aliases: ["lego", "legos", "lego building", "building lego"] },
  "reading novels": { key: "reading", name: "Reading", emoji: "📚", aliases: ["reading", "novels", "books", "reading novels", "fiction", "book", "read"] },
  languages: {
    key: "languages", name: "Learning a language", emoji: "🗣️",
    aliases: ["languages", "language", "learning a language", "language learning", "foreign languages", "spanish", "german", "italian", "portuguese", "mandarin", "chinese", "cantonese", "arabic", "hindi", "russian", "dutch", "turkish", "vietnamese", "tagalog", "swahili", "greek", "hebrew", "polish", "thai", "indonesian", "sign language", "asl"],
  },
  french: { key: "french", name: "French", emoji: "🇫🇷", aliases: ["french", "learning french", "français", "francais"], includes: ["languages"] },
  japanese: { key: "japanese", name: "Japanese", emoji: "🇯🇵", aliases: ["japanese", "learning japanese", "nihongo"], includes: ["languages"] },
  korean: { key: "korean", name: "Korean", emoji: "🇰🇷", aliases: ["korean", "learning korean", "hangul"], includes: ["languages"] },
  geography: { key: "geography", name: "Geography", emoji: "🗺️", aliases: ["geography", "geoguessr", "maps", "world geography"] },
  history: { key: "history", name: "History", emoji: "🏛️", aliases: ["history", "world history"] },
  "science & the body": { key: "science", name: "Science & the body", emoji: "🔬", aliases: ["science", "biology", "anatomy", "physiology", "human body", "general knowledge", "gk"] },
  "cs research": { key: "cs-research", name: "CS research", emoji: "🧠", aliases: ["cs research", "research", "computer science", "machine learning", "ml", "ai research", "reading papers", "papers"] },
  "english vocabulary": { key: "vocabulary", name: "Vocabulary", emoji: "📖", aliases: ["vocabulary", "vocab", "english", "words", "english vocabulary", "etymology"] },
  "speaking & articulation": { key: "public-speaking", name: "Public speaking", emoji: "🎤", aliases: ["public speaking", "speaking", "articulation", "speaking & articulation", "speech", "debate", "toastmasters", "communication"] },
  "exploring places": { key: "exploring", name: "Exploring places", emoji: "🧭", aliases: ["exploring", "exploring places", "exploring my city", "exploring the city", "exploring la", "travel", "urban exploring", "adventures", "day trips"] },
  "stargazing & astronomy": { key: "stargazing", name: "Stargazing & astronomy", emoji: "🔭", aliases: ["stargazing", "astronomy", "space", "stars", "astrophotography"] },
  mythology: { key: "mythology", name: "Mythology", emoji: "🐉", aliases: ["mythology", "myths", "greek mythology", "norse mythology", "folklore"] },
  documentaries: { key: "documentaries", name: "Documentaries", emoji: "🎬", aliases: ["documentaries", "documentary", "docs"] },
  "memory techniques": { key: "memory", name: "Memory techniques", emoji: "🧠", aliases: ["memory", "memory techniques", "memory palace", "memorization", "mnemonics"] },
  "flags & capitals": { key: "flags-capitals", name: "Flags & capitals", emoji: "🚩", aliases: ["flags", "capitals", "flags and capitals", "flags & capitals", "vexillology", "trivia"] },
  "making a small game": { key: "game-making", name: "Making games", emoji: "🎮", aliases: ["game dev", "game development", "making games", "making a game", "making a small game", "gamedev", "godot", "game design"] },
  "building apps for my hobbies": { key: "building-apps", name: "Building apps", emoji: "💻", aliases: ["coding", "programming", "building apps", "app development", "side projects", "web development", "making apps"] },
  "3d modeling & printing": { key: "3d-modeling", name: "3D modeling & printing", emoji: "🖨️", aliases: ["3d modeling", "3d printing", "3d modelling", "blender", "3d", "cad", "tinkercad"] },
  "puzzle games": { key: "puzzle-games", name: "Puzzle games", emoji: "🔤", aliases: ["puzzle games", "wordle", "sudoku", "crosswords", "crossword", "nyt games", "brain teasers", "escape rooms", "logic puzzles"] },
  "martial arts": { key: "martial-arts", name: "Martial arts", emoji: "🥋", aliases: ["martial arts", "boxing", "karate", "taekwondo", "bjj", "jiu jitsu", "jiu-jitsu", "kickboxing", "muay thai", "kendo", "judo", "mma", "self defense"] },
  "skateboarding / roller skating": { key: "skating", name: "Skating", emoji: "🛹", aliases: ["skating", "skateboarding", "skateboard", "roller skating", "rollerblading", "inline skating"] },
  volunteering: { key: "volunteering", name: "Volunteering", emoji: "🤝", aliases: ["volunteering", "volunteer", "community service", "charity"] },
  thrifting: { key: "thrifting", name: "Thrifting", emoji: "🧥", aliases: ["thrifting", "thrift", "thrift shopping", "vintage", "flea markets", "upcycling"] },
  wildcard: { key: "wildcard", name: "Wildcard", emoji: "🃏", aliases: [], hidden: true },
};

const LA = "los-angeles";

/** Chit text rewrites. `la: true` keeps the original as an LA variant. */
export const CHIT_OVERRIDES: Record<string, { text: string; la?: boolean }> = {
  // LA / USC specific → generic (original kept as LA variant)
  c33: { text: "Find a researcher whose work you like and skim one of their recent papers", la: true },
  c45: { text: "Skate or roller skate around your neighborhood for an hour", la: true },
  c51: { text: "Explore a neighborhood in your city you've never been to", la: true },
  c53: { text: "Visit a museum you've never been to and learn one story from it", la: true },
  c61: { text: "Drop in on a beginner martial arts class: taekwondo, BJJ, boxing or kendo", la: true },
  c64: { text: "Volunteer for an afternoon: animal shelter, tutoring or a local event", la: true },
  c65: { text: "Night trip to an observatory or somewhere with dark skies", la: true },
  c98: { text: "Book a private karaoke room with friends", la: true },
  c103: { text: "Film a full dance cover somewhere cool in your city", la: true },
  c109: { text: "Stationery hunt: find a new shop for stickers and washi tape", la: true },
  c116: { text: "Urban sketching: sit outside and draw a building", la: true },
  c121: { text: "Build a mini version of your room or a building you love", la: true },
  c137: { text: "Find a Japanese restaurant or market and order everything in Japanese", la: true },
  c141: { text: "Find a Korean restaurant and order your food in Korean", la: true },
  c150: { text: "Visit a historic spot in your city and learn its story", la: true },
  c160: { text: "Attend a CS seminar, meetup or research talk (many are free and open)", la: true },
  c173: { text: "Pick a random bus or train stop and explore what's there", la: true },
  c174: { text: "Catch the sunset from the best viewpoint in your city", la: true },
  c195: { text: "Find a makerspace or library 3D printer and print your first design", la: true },
  c204: { text: "Skate or roll along a beach path, boardwalk or long park trail", la: true },
  c210: { text: "Go to a big flea market or vintage fair", la: true },
  // Assumes the founder's specific life → generic
  c2: { text: "Add 5 new words from what you're reading to a word bank, each with your own sentence" },
  c3: { text: "Read one chapter of your book" },
  c6: { text: "Pick a general-knowledge topic and explain it out loud in 60 seconds" },
  c10: { text: "Write 5 sentences in the language you're learning" },
  c14: { text: "Learn 10 new words in the language you're learning" },
  c31: { text: "Learn one grammar point and fill a practice page in your language notebook" },
  c36: { text: "Learn a song in the language you're learning, for pronunciation" },
  c59: { text: "Café day: read, sketch and practice your language" },
  c127: { text: "Read a novel translated from another language" },
  c133: { text: "Write 10 kana or kanji in your notebook" },
  c168: { text: "Record yourself explaining your work or studies, listen back, then redo it better" },
  c171: { text: "Take a new route somewhere you go every day" },
  c180: { text: "Read a novel that retells a myth" },
  // Don't assume people already own gear for the hobby
  c0: { text: "Fill one page of a notebook with stickers, washi tape or doodles" },
  c4: { text: "Do 15 minutes of a free online jigsaw puzzle, or one corner of a real one" },
};

/** Chits moved out of their original pool (e.g. a wildcard that assumes two hobbies). */
export const CHIT_REASSIGN: Record<string, { category: "quick" | "medium" | "big"; guideKeys: string[]; text: string }> = {
  c73: { category: "medium", guideKeys: ["dance", "karaoke"], text: "Follow a dance tutorial, then do karaoke at home" },
};

/** Partial guide patches (by data guide name). */
export const GUIDE_OVERRIDES: Record<string, Partial<Guide>> = {
  "electric guitar": {
    why: "Electric is all about tone, muting, bends and riffs. Small daily sessions add up fast.",
  },
  "acoustic guitar & singing": {
    why: "Playing and singing together is a skill of its own. Stretch it a little every session.",
  },
  karaoke: {
    steps: [
      "Pick a song you know by heart for your first one, so you can focus on performing.",
      "Stand up, hold the mic (or a hairbrush), and look up from the lyrics sometimes.",
      "For going out, private karaoke rooms are much less scary than a stage.",
    ],
    links: [{ label: "Karaoke tracks", url: "https://www.youtube.com/results?search_query=Sing%20King%20karaoke" }],
  },
  gym: {
    why: "Variety and good form keep training fun and safe.",
    links: [{ label: "Jeff Nippard (science-based training)", url: "https://www.youtube.com/@JeffNippard" }],
  },
  languages: {
    why: "Little and often beats long and rare. Ten minutes a day keeps a language alive.",
    steps: [
      "Keep a language notebook: new words, one sentence you made, one grammar point per session.",
      "Listen more than you study. Shows, songs and podcasts in the language.",
      "Speak out loud, even alone. Talking to yourself counts.",
    ],
  },
  french: {
    steps: [
      "Start each session by listening to 5 min of easy French.",
      "Add new words to your notebook with your own example sentence.",
      "Say your sentences out loud, slowly and clearly.",
    ],
  },
  korean: {
    steps: [
      "Review Hangul until you can read any word slowly.",
      "Learn phrases from K-dramas and K-pop you already like.",
      "Practice in real life: order in Korean at a Korean restaurant.",
    ],
  },
  "cs research": {
    steps: [
      "Read papers in 3 passes: abstract and figures first, then the intro and conclusion, then details only if it's worth it.",
      "Write a 5-line summary: problem, idea, result, one weakness, one question.",
      "Find a researcher whose papers you liked and email them one specific question.",
    ],
    links: [
      { label: "How to Read a Paper (Keshav)", url: "http://ccr.sigcomm.org/online/files/p83-keshavA.pdf" },
      { label: "arXiv CS", url: "https://arxiv.org/list/cs/recent" },
      { label: "Hugging Face daily papers", url: "https://huggingface.co/papers" },
    ],
  },
  "exploring places": {
    why: "There's always somewhere new close by. You just need a reason to go.",
    steps: [
      "Pick a place from the links below, or a random stop on a bus or train line.",
      "Bring a sketchbook or camera so the outing has a mini-mission.",
      "Try one food you've never had while you're there.",
    ],
    links: [
      { label: "Atlas Obscura", url: "https://www.atlasobscura.com" },
      { label: "Hidden gems near me", url: "https://www.youtube.com/results?search_query=hidden%20gems%20in%20my%20city%20ideas" },
    ],
  },
  "stargazing & astronomy": {
    why: "Even in a city you can see the moon, planets and bright stars.",
    steps: [
      "Use a sky map app to find what's up tonight.",
      "Find the brightest objects first (the moon, planets, then constellations).",
      "For dark skies, plan a trip out of the city or visit a public observatory.",
    ],
    links: [
      { label: "Stellarium Web (sky map)", url: "https://stellarium-web.org" },
      { label: "Dark sky places", url: "https://darksky.org/places/" },
    ],
  },
  "martial arts": {
    steps: [
      "At home: practice stance, footwork and basic strikes with a video.",
      "Stretch daily if you're interested in kicking styles.",
      "Drop in on a beginner class at a local gym or club. Most offer a free first session.",
    ],
    links: [{ label: "Shadowboxing for beginners", url: "https://www.youtube.com/results?search_query=shadowboxing%20for%20beginners" }],
  },
  "skateboarding / roller skating": {
    why: "A fun way to get around and explore.",
  },
  volunteering: {
    links: [
      { label: "VolunteerMatch", url: "https://www.volunteermatch.org" },
      { label: "Idealist", url: "https://www.idealist.org" },
    ],
  },
  thrifting: {
    links: [{ label: "Thrifting tips", url: "https://www.youtube.com/results?search_query=thrifting%20tips%20how%20to%20thrift" }],
  },
};

export const LA_LOCALE = LA;

/** Human corrections on top of the AI-proposed tags in library-tags.json. */
export const TAG_FIXES: Record<string, Partial<{ level: "any" | "beginner" | "intermediate" | "advanced"; cost: "free" | "low" | "paid"; social: "solo" | "friends" | "either"; setting: "home" | "out" | "anywhere" }>> = {
  c155: { level: "beginner" }, // read one arXiv abstract
  c25: { level: "intermediate" }, // paper abstract + 5-line summary
  c137: { level: "intermediate" }, // order in Japanese
  c141: { level: "intermediate" }, // order in Korean
  c170: { level: "any" }, // Toastmasters / debate meetup welcomes beginners
  c127: { level: "any" }, // read a translated novel
  c48: { level: "intermediate" }, // flags quiz on a whole continent
  c132: { level: "advanced" }, // whole phone in French for a day
  // need your own bricks / puzzle / board → not for brand-new beginners
  c23: { level: "intermediate" },
  c120: { level: "intermediate" },
  c117: { level: "intermediate" },
  c37: { level: "intermediate" },
  c118: { level: "intermediate" },
  c202: { level: "intermediate" },
  c128: { level: "intermediate" }, // narrate everything in French
};

type Extra = { id: string; category: "quick" | "medium" | "big"; text: string; level: "beginner" | "intermediate" | "advanced" | "any" };
const mk = (level: Extra["level"]) => (id: string, category: Extra["category"], text: string): Extra => ({ id, category, text, level });
const b = mk("beginner");
const i = mk("intermediate");
const a = mk("advanced");
const any = mk("any");

/**
 * Chits added for the general site, written to be specific and playful.
 * The founder's library assumed existing skills, so most hobbies needed real
 * first steps for a "Beginner" bowl (every hobby has 5+ beginner chits), plus a
 * few creative extras at other levels. Keyed by data guide name.
 */
export const EXTRA_CHITS: Record<string, Extra[]> = {
  "electric guitar": [
    b("x1", "quick", "Make one string sound like a car engine, a cat and rain, just by how you pick it"),
    b("x2", "quick", "Invent a riff using only the open low E and the 3rd fret, and give it a dramatic name"),
    i("x3", "medium", "Write a 30-second theme song for your pet, your roommate or your houseplant"),
    a("x4", "big", "Arrange a video-game or cartoon theme for distorted guitar and record it"),
  ],
  "music theory": [
    b("x5", "quick", "Play a major chord, then a minor one, and describe each mood in a single word"),
    b("x6", "quick", "Tap out the rhythm of your full name and loop it into a 4-beat pattern"),
    b("x7", "medium", "Hum the bassline of 3 songs you love and notice which notes they lean on"),
    i("x8", "medium", "Rewrite a nursery rhyme in a minor key so it sounds like a horror movie"),
  ],
  "acoustic guitar & singing": [
    b("x9", "quick", "Learn G, C and D, then play Happy Birthday using only those three"),
    b("x10", "quick", "Sing your grocery list to the tune of a pop song you know"),
    i("x11", "medium", "Write a 4-line song about your morning over just two chords"),
  ],
  "recording songs": [
    b("x12", "quick", "Record 10 sounds around your home and loop them into a 15-second beat"),
    b("x13", "quick", "Record the same sentence 5 ways: whisper, shout, sing, robot and sportscaster"),
    b("x14", "medium", "Record a 1-minute sound postcard of one place, no talking, just what you hear"),
    i("x15", "medium", "Record a cover where every instrument is made with your mouth"),
  ],
  karaoke: [
    b("x16", "quick", "Find your signature song: try 3 that fit your voice and pick the winner"),
    any("x17", "medium", "Film your most dramatic 60-second lip-sync, costume encouraged"),
  ],
  dance: [
    b("x18", "quick", "Dance like a different animal for each song on a 3-song shuffle"),
    i("x19", "medium", "Choreograph 16 counts to an ad jingle that's stuck in your head"),
  ],
  gym: [
    b("x20", "quick", "Do a deck-of-cards workout: each suit is a move, the number is the reps, 15 minutes"),
    b("x21", "quick", "Learn one stretch for every body part you trained this week"),
    b("x22", "medium", "Follow a beginner full-body workout video and rate each move out of 5"),
    b("x23", "big", "Book a free intro session at a gym and ask the trainer your 3 biggest questions"),
    any("x24", "medium", "Build a 20-minute playlist where every song switches to a new exercise"),
  ],
  "sticker book": [
    b("x25", "quick", "Make a sticker page that tells the story of your week with no words at all"),
    i("x26", "medium", "Draw a sticker sheet of your own face in 6 different moods"),
  ],
  sketching: [
    b("x27", "quick", "Turn 5 random scribbles or coffee stains into tiny creatures"),
    i("x28", "medium", "Draw what's in your bag as museum artifacts, each with a fancy label"),
  ],
  puzzle: [
    b("x29", "medium", "Make your own 12-piece puzzle from a cereal box and one of your drawings"),
    b("x109", "quick", "Turn a photo you love into a free online jigsaw and race the clock"),
    b("x110", "medium", "Pick up a cheap secondhand puzzle at a thrift store and do just the edges"),
    i("x30", "quick", "Build any 20 pieces without ever looking at the box picture"),
  ],
  lego: [
    b("x31", "quick", "Design a tiny creature on graph paper, one square per brick, so it's ready to build"),
    b("x32", "quick", "Sketch today's breakfast as a brick build, then try it in a free online brick builder"),
    b("x33", "medium", "Get a small starter set or a free brick-building app and make your first mini build"),
    b("x107", "quick", "Watch one speed-build video and write down 3 tricks to try once you have bricks"),
    b("x108", "big", "Find a library Lego club or a toy store build table and make something there"),
    i("x34", "big", "Build a mini diorama of your room and hide a minifig in it for a friend to find"),
  ],
  "reading novels": [
    b("x35", "quick", "Read the first page of 5 books and keep going only with the one that hooks you"),
    i("x36", "medium", "Cast the movie of your current book: pick an actor for every main character"),
  ],
  languages: [
    b("x37", "quick", "Label 10 things in your room with sticky notes in the language you're learning"),
    b("x38", "quick", "Switch one app on your phone to your new language and see how much you can guess"),
    b("x39", "medium", "Learn 10 food words, then name everything on your plate at dinner"),
  ],
  french: [
    b("x40", "quick", "Find 5 French words that look like English ones and use them all in one silly sentence"),
    i("x41", "medium", "Write a tiny café menu in French, with prices, and draw each dish"),
    b("x103", "quick", "Learn 5 café phrases, then order your next drink at home in French, out loud"),
    b("x104", "medium", "Watch a cartoon you already know well, dubbed in French"),
  ],
  japanese: [
    b("x42", "quick", "Learn to write your name in katakana"),
    b("x105", "quick", "Count to 10 in Japanese on your fingers, then count everything on your desk"),
    i("x43", "medium", "Read one simple manga page and translate just the sound effects"),
  ],
  korean: [
    b("x44", "quick", "Write the names of 5 K-pop groups or K-dramas you know in Hangul"),
    b("x106", "quick", "Learn 5 Korean food words, then use them to describe your lunch"),
    i("x45", "medium", "Translate the label on a Korean snack, then taste it and review it in Korean"),
  ],
  geography: [
    b("x46", "quick", "Point blindly at a map, then learn 3 surprising things about where you landed"),
    i("x47", "medium", "Plan an imaginary road trip across one country using only tiny towns"),
  ],
  history: [
    b("x48", "quick", "Pick a random year and find out what an ordinary person ate for dinner then"),
    b("x49", "quick", "Ask an older relative about the first phone they ever owned and write it down"),
    b("x50", "medium", "Draw a timeline of your own life with 10 events, like a history textbook would"),
    i("x51", "medium", "Write a fake newspaper front page from the day your town was founded"),
  ],
  "science & the body": [
    b("x52", "quick", "Check your heart rate, do 20 jumping jacks, check again and explain the jump"),
    b("x53", "quick", "Find out why onions make you cry, then test one trick to stop it"),
    b("x54", "medium", "Make a rainbow with a glass of water and a sunny window, then explain how"),
  ],
  "cs research": [
    b("x55", "quick", "Read a famous paper's abstract out loud and explain it to a rubber duck"),
    b("x56", "quick", "Take one CS buzzword you keep hearing and find its simplest explanation in 3 places"),
    b("x57", "medium", "Watch one conference talk at 1.5x and write down the 3 things you understood"),
    b("x58", "medium", "Explain one research idea to a 10-year-old in 5 sentences, then check it against the paper"),
    a("x59", "big", "Turn a paper's main figure into a hand-drawn comic strip that explains it"),
  ],
  "english vocabulary": [
    b("x60", "quick", "Collect 3 words other languages have and English doesn't, like hygge, and use one today"),
    i("x61", "quick", "Write a 6-word story using 3 words you learned this week"),
  ],
  "speaking & articulation": [
    b("x62", "quick", "Give a 60-second retirement toast to an object in your room"),
    i("x63", "medium", "Explain your favorite hobby to an imaginary 5-year-old, then to an imaginary professor"),
  ],
  "exploring places": [
    b("x64", "medium", "Go for a walk where you flip a coin at every corner: heads left, tails right"),
    b("x65", "quick", "Photograph 10 things nearby that are all the same color"),
  ],
  "stargazing & astronomy": [
    b("x66", "quick", "Sketch the moon tonight and guess its phase before you look it up"),
    b("x67", "quick", "Find the brightest dot in the sky and use a free app to see if it's a planet"),
    i("x68", "medium", "Invent your own constellation from real stars and write the myth behind it"),
  ],
  mythology: [
    b("x69", "quick", "Find out which god or creature each day of the week is named after"),
    b("x70", "quick", "Read one myth and retell it in exactly 5 emoji"),
    b("x71", "medium", "Draw a mythical monster using only its written description, no image search"),
    i("x72", "medium", "Write a myth that explains something modern, like why Wi-Fi drops at night"),
  ],
  documentaries: [
    b("x73", "quick", "Watch the first 15 minutes of a documentary on a topic you know nothing about"),
    b("x74", "medium", "Watch a nature documentary on mute and narrate it yourself"),
    i("x75", "big", "Film a 3-minute mini-documentary about a friend's hobby"),
  ],
  "memory techniques": [
    b("x76", "quick", "Memorize a 5-item shopping list by turning it into a ridiculous story"),
    b("x77", "quick", "Learn 5 new names today by picturing a silly image for each one"),
    b("x78", "medium", "Build a memory palace in your home and store the 8 planets in it"),
    b("x79", "medium", "Memorize a short poem line by line, then recite it to someone"),
  ],
  "flags & capitals": [
    b("x80", "quick", "Learn the flags of the 5 countries closest to you"),
    b("x81", "quick", "Pick 5 flags and guess what their colors stand for before checking"),
    b("x82", "medium", "Design a flag for your household or friend group, with a meaning for every color"),
  ],
  "making a small game": [
    b("x83", "quick", "Add one new rule to a game you already know and play a round with it"),
    b("x84", "medium", "Make a clickable mini game in Scratch, no installs needed"),
    b("x85", "medium", "Design a board game on paper that only needs one die and some coins"),
  ],
  "building apps for my hobbies": [
    b("x86", "quick", "Write down one daily annoyance an app could fix, in a single sentence"),
    b("x87", "medium", "Make a web page of your top 10 hobbies with an emoji each, using only HTML"),
    b("x88", "medium", "Build a hobby tracker in a spreadsheet with checkboxes before you code anything"),
    b("x89", "big", "Follow a beginner tutorial to build a button that picks a random hobby"),
  ],
  "3d modeling & printing": [
    b("x90", "quick", "Open Tinkercad and build a tiny house from three shapes"),
    b("x91", "medium", "Model a keychain with your initials in Tinkercad"),
    b("x92", "medium", "Model your favorite mug as closely as you can, handle included"),
  ],
  "puzzle games": [
    b("x93", "quick", "Do one easy sudoku in pen, no erasing allowed"),
    b("x94", "quick", "Solve today's word puzzle starting with the strangest word you can think of"),
  ],
  "martial arts": [b("x95", "quick", "Learn a fighting stance from a beginner video and hold it through one whole song")],
  "skateboarding / roller skating": [
    b("x96", "quick", "Practice falling safely on grass: knees, then hands, then a gentle roll"),
    b("x97", "quick", "No board yet? Balance on one foot on a pillow for a whole song to train skating balance"),
    b("x98", "medium", "Watch a beginner stopping tutorial, then try it on flat ground in borrowed or rented skates"),
    b("x111", "quick", "Compare 3 beginner boards or skates online and write down which you'd pick and why"),
    b("x112", "big", "Rent skates at a rink or borrow a board and do one slow, proud lap"),
  ],
  volunteering: [
    b("x99", "quick", "Write 3 causes you care about and one tiny thing you could do for each this week"),
    b("x100", "medium", "Do a 1-hour mini cleanup of your street or a nearby park"),
  ],
  thrifting: [
    b("x101", "quick", "Look up thrift stores near you and pick one to visit this week"),
    b("x102", "big", "Find the weirdest item under $5 at a thrift store and explain why you love it"),
  ],
};
