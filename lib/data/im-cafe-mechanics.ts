/**
 * Central asset paths for "Im Café" mechanics.
 * Story JSON owns glossary path, warmup words, and per-scene hints.
 * Components read asset paths from here — no hard-coded URLs in UI.
 */

export const IM_CAFE_STORY_ID = "im-cafe";

export const imCafeMechanics = {
  storageKey: "hoppla:warmup-seen:im-cafe",
  assets: {
    sagiHintIcon: "/ui/sagi-hint.webp",
    sagiPsst: "/audio/ui/sagi-psst.mp3",
    wordAudioDir: "/audio/im-cafe/words",
    wordImageDir: "/scenes/im-cafe/words",
    matchCorrect: "/audio/ui/match-correct.mp3",
    matchWrong: "/audio/ui/match-wrong.mp3",
  },
  /** Map ending "New words" labels → glossary ids. */
  recapWordIds: {
    Hallo: "hallo",
    "Guten Tag": "guten-tag",
    Tschüss: "tschuess",
    bitte: "bitte",
    danke: "danke",
    "für zwei": "fuer-zwei",
    "Ich hätte gern…": "ich-haette-gern",
    "einen Kaffee / Tee / Kuchen": "kaffee",
    "Ja, gern!": "ja-gern",
    "Die Rechnung, bitte.": "die-rechnung-bitte",
  } as Record<string, string>,
} as const;

export function wordAudioPath(wordId: string): string {
  return `${imCafeMechanics.assets.wordAudioDir}/${wordId}.mp3`;
}

export function wordImagePath(wordId: string): string {
  return `${imCafeMechanics.assets.wordImageDir}/${wordId}.webp`;
}
