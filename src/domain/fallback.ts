/**
 * M1 placeholder content for hobbies that aren't in the starter library.
 * Generic but still doable. M2 replaces these with AI-generated chits
 * (UserChit.origin "fallback" → "generated").
 */
import type { Guide, LibraryChit } from "./schemas";

const enc = encodeURIComponent;

export function fallbackChits(name: string): LibraryChit[] {
  const h = name.toLowerCase();
  return [
    { id: "q1", category: "quick", text: `Watch one beginner ${h} video and write down one thing to try` },
    { id: "q2", category: "quick", text: `Spend 15 minutes on the most basic ${h} skill you can think of` },
    { id: "q3", category: "quick", text: `Write down 3 things you'd love to be able to do with ${h}` },
    { id: "m1", category: "medium", text: `Follow a beginner ${h} tutorial from start to finish` },
    { id: "m2", category: "medium", text: `Find an online ${h} community and read its beginner guide or FAQ` },
    { id: "m3", category: "medium", text: `Make or do one small ${h} thing you can finish in an hour` },
    { id: "b1", category: "big", text: `Find a ${h} class, club or meetup near you and go` },
    { id: "b2", category: "big", text: `Spend an afternoon on a ${h} project, and show someone the result` },
  ];
}

export function fallbackGuide(name: string): Guide {
  const h = name.toLowerCase();
  return {
    why: `Every expert at ${h} started with a first, slightly awkward session. Today can be yours.`,
    steps: [
      `Watch one short "${h} for beginners" video and pick the very first skill it shows.`,
      "Set a timer and practice just that one thing. Ignore everything else for now.",
      "Write down one thing that went well and one question to look up next time.",
    ],
    links: [
      { label: `${name} for beginners`, url: `https://www.youtube.com/results?search_query=${enc(`${h} for beginners`)}` },
      { label: "Find a community", url: `https://www.reddit.com/search/?q=${enc(h)}&type=communities` },
    ],
  };
}

/** Guide for chits that aren't tied to any known hobby (e.g. custom chits). */
export const CUSTOM_GUIDE_TIP =
  "This is your own chit. Break it into 3 small steps and start with the first one.";
