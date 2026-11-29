import { useSyncExternalStore } from "react";

// The words of the farmer's first screens and home, in English and Telugu.
// The pilot is in Andhra Pradesh, so Telugu is the second language on
// every phone, whatever the phone itself is set to. The Telugu here
// needs a native speaker's review before farmers rely on it.

export type Lang = "en" | "te";

const te = {
  "Where is your land?": "మీ పొలం ఎక్కడ ఉంది?",
  "I am at my field now": "నేను ఇప్పుడు నా పొలంలో ఉన్నాను",
  "Type my village name": "గ్రామం పేరు టైప్ చేస్తాను",
  "Village name": "గ్రామం పేరు",
  Search: "వెతకండి",
  "Searching…": "వెతుకుతున్నాం…",
  "Finding you…": "మీ స్థలం కనుగొంటున్నాం…",
  "We could not get your location. Type your village name instead.":
    "మీ స్థలం దొరకలేదు. బదులుగా గ్రామం పేరు టైప్ చేయండి.",
  "We could not find that village. Try a nearby town or mandal.":
    "ఆ గ్రామం దొరకలేదు. దగ్గరలోని పట్టణం లేదా మండలం పేరు ప్రయత్నించండి.",
  "Could not search just now. Check your internet and try again.":
    "ఇప్పుడు వెతకలేకపోయాం. ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
  "Pick your village": "మీ గ్రామాన్ని ఎంచుకోండి",
  Back: "వెనక్కి",
  "Do you have water besides rain?": "వర్షం కాకుండా నీటి వసతి ఉందా?",
  "This changes what you can grow.": "దీన్ని బట్టి ఏ పంటలు వేయొచ్చో మారుతుంది.",
  "Only rain": "వర్షం మాత్రమే",
  Borewell: "బోరుబావి",
  "Open well": "బావి",
  Canal: "కాలువ",
  "Tank or lake": "చెరువు",
  "Farm pond": "పంట కుంట",
  "Good to sow near {place}": "{place} దగ్గర విత్తడానికి మంచివి",
  "Good to sow here": "ఇక్కడ విత్తడానికి మంచివి",
  "Nothing grows well if sown now. Plan for the next sowing time:":
    "ఇప్పుడు విత్తితే ఏదీ బాగా పండదు. తర్వాతి విత్తే సమయానికి ప్లాన్ చేయండి:",
  "Finding crops for your land…": "మీ భూమికి పంటలు వెతుకుతున్నాం…",
  "Could not load crops. Check your internet.": "పంటలు చూపలేకపోయాం. ఇంటర్నెట్ చూడండి.",
  "Try again": "మళ్లీ ప్రయత్నించండి",
  "Tap a crop to see its plan.": "ప్రణాళిక చూడటానికి పంటను నొక్కండి.",
  "We took your land as rain-fed.": "మీ భూమి వర్షాధారం అనుకున్నాం.",
  Sow: "విత్తడం",
  Now: "ఇప్పుడే",
  "Now, until {date}": "ఇప్పుడే, {date} లోపు",
  "From {date}": "{date} నుండి",
  Harvest: "కోత",
  "about {date}": "సుమారు {date}",
  "Get the plan for my field": "నా పొలానికి ప్రణాళిక చూపండి",
  "See other crops": "ఇతర పంటలు చూడండి",
  "Mark your field on the map next. Then we give you dates, what to buy and this week's work.":
    "తర్వాత మ్యాప్‌లో మీ పొలాన్ని గుర్తించండి. అప్పుడు తేదీలు, కొనాల్సినవి, ఈ వారం పనులు చూపిస్తాం.",
  "Mark your field": "మీ పొలాన్ని గుర్తించండి",
  "Trace around your field with one finger.": "ఒక వేలితో మీ పొలం చుట్టూ గీయండి.",
  "Move the map with two fingers.": "రెండు వేళ్లతో మ్యాప్ జరపండి.",
  "Your field: {size}": "మీ పొలం: {size}",
  "Checking…": "చూస్తున్నాం…",
  Undo: "వెనక్కి",
  "Start again": "మళ్లీ మొదలు",
  "Save my field": "నా పొలాన్ని సేవ్ చేయండి",
  "Saving…": "సేవ్ చేస్తున్నాం…",
  "Other ways to mark": "గుర్తించడానికి ఇతర మార్గాలు",
  "This shape does not look right. Tap Start again and trace around the edge.":
    "ఈ ఆకారం సరిగా లేదు. మళ్లీ మొదలు నొక్కి అంచు చుట్టూ గీయండి.",
  "Could not save. Check your internet and try again.": "సేవ్ కాలేదు. ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.",
  "{place} field": "{place} పొలం",
  "My field": "నా పొలం",
  Alerts: "హెచ్చరికలు",
  Ask: "అడగండి",
  Menu: "మెనూ",
  "More about this field": "ఈ పొలం గురించి మరిన్ని",
  Weather: "వాతావరణం",
  "Market prices": "మార్కెట్ ధరలు",
  "All the season's work": "సీజన్ పనులన్నీ",
  "Season plan": "సీజన్ ప్రణాళిక",
  "Map of the field": "పొలం మ్యాప్",
  "Land and layout": "భూమి, అమరిక",
  "Sun and seasons": "ఎండ, రుతువులు",
  "Other crops to try": "ప్రయత్నించదగిన ఇతర పంటలు",
  "Edit field": "పొలం మార్చండి",
  "Your crop": "మీ పంట",
  "My fields": "నా పొలాలు",
  "Add a field": "పొలం చేర్చండి",
} as const;

export type Word = keyof typeof te;

const key = "farm.lang";

function initial(): Lang {
  try {
    const saved = localStorage.getItem(key);
    if (saved === "en" || saved === "te") return saved;
  } catch {
    // no storage (a private window): fall through to the phone's language
  }
  return typeof navigator !== "undefined" && navigator.language.startsWith("te") ? "te" : "en";
}

let lang: Lang = initial();
const listeners = new Set<() => void>();

export function currentLang(): Lang {
  return lang;
}

export function setLang(l: Lang) {
  lang = l;
  try {
    localStorage.setItem(key, l);
  } catch {
    // kept for this visit only
  }
  document.documentElement.lang = l;
  listeners.forEach((f) => f());
}

function subscribe(f: () => void) {
  listeners.add(f);
  return () => listeners.delete(f);
}

/** The words in the farmer's language: t("Your field: {size}", { size }). */
export function translate(w: Word, args: Record<string, string> = {}, l: Lang = lang): string {
  const s: string = l === "te" ? te[w] : w;
  return s.replace(/\{(\w+)\}/g, (_, k: string) => args[k] ?? "");
}

/** The language, and t, re-rendering when the farmer switches. */
export function useWords() {
  const l = useSyncExternalStore(subscribe, currentLang, currentLang);
  return { lang: l, t: (w: Word, args?: Record<string, string>) => translate(w, args, l) };
}

/** A day as the farmer says it: "6 Jun", with the year only when it is not this year's. */
export function dayWords(d: string, lang: string): string {
  const day = new Date(d + "T00:00:00Z");
  if (Number.isNaN(day.getTime())) return d;
  // The year only when the day is most of a year away: "14 Mar", not "14 Mar 2027".
  const thisYear = Math.abs(day.getTime() - Date.now()) < 300 * 86_400_000;
  return day.toLocaleDateString(lang === "te" ? "te-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    ...(thisYear ? {} : { year: "numeric" }),
    timeZone: "UTC",
  });
}
