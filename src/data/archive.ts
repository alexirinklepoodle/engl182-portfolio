export type DrinkId = "resentment" | "exorcism" | "general";

export type Drink = {
  id: DrinkId;
  index: string;
  zh: string;
  en: string;
  gloss: string;
  liquid: string;
  foam: string | null;
  pearls: boolean;
  /** How full the cup looks, from 0 to 1. */
  level: number;
  opacity: number;
};

export const drinks: Drink[] = [
  {
    id: "resentment",
    index: "01",
    zh: "怨念紅茶",
    en: "Resentment Black Tea",
    gloss: "Carries the grievance as a bitter base.",
    liquid: "#2A1612",
    foam: null,
    pearls: false,
    level: 0.9,
    opacity: 0.94,
  },
  {
    id: "exorcism",
    index: "02",
    zh: "鎮煞奶蓋",
    en: "Exorcism Cheese-Foam Tea",
    gloss: "Represents the community’s attempt to contain the monster.",
    liquid: "#C4893A",
    foam: "#F3E2BC",
    pearls: false,
    level: 0.74,
    opacity: 0.82,
  },
  {
    id: "general",
    index: "03",
    zh: "將軍黑糖珍珠",
    en: "General's Brown Sugar Boba",
    gloss: "Marks the transformation into a guardian deity.",
    liquid: "#7A3B22",
    foam: null,
    pearls: true,
    level: 0.86,
    opacity: 0.62,
  },
];

export type ArchiveDoc = {
  code: string;
  anchor: string;
  title: string;
  assignment: string;
  pages: number;
  note: string;
  file: string;
  sourceName: string;
  downloadName: string;
};

export const documents: ArchiveDoc[] = [
  {
    code: "SA2",
    anchor: "sa2",
    title: "The Woman Behind the Wallpaper Isn’t the Monster",
    assignment: "Rhetorical analysis",
    pages: 4,
    note: "Submitted as the rhetorical analysis.",
    file: "sa2-rhetorical-analysis.pdf",
    sourceName: "SA 2_ Rhetorical Analysis-2.pdf",
    downloadName: "SA2-Rhetorical-Analysis.pdf",
  },
  {
    code: "MP1",
    anchor: "mp1",
    title: "Free, Free, Free: Why the Only Way Out Is Still a Trap",
    assignment: "Adaptation analysis",
    pages: 5,
    note: "Submitted as MP1.",
    file: "mp1-adaptation-analysis.pdf",
    sourceName: "MP1_ Adaptation Analysis.pdf",
    downloadName: "MP1-Adaptation-Analysis.pdf",
  },
  {
    code: "SA3",
    anchor: "sa3",
    title: "SA3",
    assignment: "Multimodal submission",
    pages: 5,
    note: "Page 3 is the uncolored cup-sleeve drawing.",
    file: "sa3.pdf",
    sourceName: "MP2 and SA3-2.pdf",
    downloadName: "SA3.pdf",
  },
  {
    code: "MP2",
    anchor: "mp2",
    title: "Original MP2 pitch",
    assignment: "Pitch",
    pages: 4,
    note: "The drawing is on page 3.",
    file: "mp2-original.pdf",
    sourceName: "MP2 and SA3.pdf",
    downloadName: "MP2-Original.pdf",
  },
];

export function getDocument(code: string): ArchiveDoc {
  const doc = documents.find((item) => item.code === code);
  if (!doc) throw new Error(`Missing archive document: ${code}`);
  return doc;
}

export type ComicPanel = {
  number: number;
  text: string;
};

/** Readings of the handwriting, in the order the panels are numbered on the sheet. */
export const comicPanels: ComicPanel[] = [
  {
    number: 1,
    text: "Toucheng, c. 1875. A coastal village in Yilan, where life is simple and peaceful… (or so it seems.)",
  },
  {
    number: 2,
    text: "A villager is wronged by the local authority and dies with his grievance unresolved.",
  },
  {
    number: 3,
    text: "His spirit returns as a cat demon. Livestock fall ill, villagers are frightened, and strange, cat-like behavior spreads through the village.",
  },
  {
    number: 4,
    text: "The villagers realize his grievance can’t be ignored. They gather, bow in apology, and build a shrine with offerings to placate his spirit.",
  },
  {
    number: 5,
    text: "The spirit is enshrined and transformed into a guardian deity—the Cat General (貓將軍), who protects Toucheng and its people to this day.",
  },
  {
    number: 6,
    text: "Today, we remember the Cat General in everyday life—like enjoying a cup of boba from Chi Cha San Chen.",
  },
];

export const contents = [
  { id: "introduction", numeral: "I", label: "Introduction" },
  { id: "showcase", numeral: "II", label: "Revised pitch" },
  { id: "prototype", numeral: "III", label: "Cup prototype" },
  { id: "original", numeral: "IV", label: "Original MP2" },
  { id: "showcase-reflection", numeral: "V", label: "Showcase reflection" },
  { id: "final-reflection", numeral: "VI", label: "Final reflection" },
  { id: "compendium", numeral: "VII", label: "Compendium" },
  { id: "letter", numeral: "VIII", label: "Letter to Rory" },
  { id: "release", numeral: "IX", label: "Release" },
] as const;
