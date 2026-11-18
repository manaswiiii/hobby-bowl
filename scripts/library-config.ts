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
};
