/**
 * Central asset paths for "Im Café" mechanics.
 * Story JSON owns glossary path, warmup words, and per-scene hints.
 * Components read asset paths from here — no hard-coded URLs in UI.
 */

import { versionedAsset } from "@/lib/asset-versions";

export const IM_CAFE_STORY_ID = "im-cafe";

/** Word ids Voice Studio may re-record later; keep paths + cache-bust hashes. */
export const pendingWordRerecords = [
  "12",
  "zehn",
  "ihr",
  "sagi",
  "muede",
  "euro",
  "sago",
  "brezel",
  "croissant",
] as const;

export const imCafeMechanics = {
  storageKey: "hoppla:warmup-seen:im-cafe",
  completedStorageKey: "hoppla:story-completed:im-cafe",
  assets: {
    sagiHintIcon: versionedAsset("/ui/sagi-hint.webp"),
    sagiPsst: versionedAsset("/audio/ui/sagi-psst.mp3"),
    wordAudioDir: "/audio/im-cafe/words",
    wordImageDir: "/scenes/im-cafe/words",
    matchCorrect: "/audio/ui/match-correct.mp3",
    matchWrong: "/audio/ui/match-wrong.mp3",
    /** Cake mini-game (5b) — swap when Designer / Voice Studio deliver finals. */
    s5bMain: "/scenes/im-cafe/s5b-main.png",
    s5bCorrect: "/scenes/im-cafe/s5b-correct.png",
    s5bWrongBrezel: "/scenes/im-cafe/s5b-wrong-brezel.png",
    s5bWrongCroissant: "/scenes/im-cafe/s5b-wrong-croissant.png",
    s5bWrongSchokoladenkuchen: "/scenes/im-cafe/s5b-wrong-schokoladenkuchen.png",
    s5bCutoutApfelkuchen: "/scenes/im-cafe/s5b-item-apfelkuchen.webp",
    s5bWaiterAudio: "/audio/im-cafe/s5b-waiter.mp3",
    s5bOrderAudio: "/audio/im-cafe/s5b-order.mp3",
    s5bReplyApfelkuchen: "/audio/im-cafe/s5b-reply-apfelkuchen.mp3",
    s5bReplyBrezel: "/audio/im-cafe/s5b-reply-brezel.mp3",
    s5bReplyCroissant: "/audio/im-cafe/s5b-reply-croissant.mp3",
    s5bReplySchokoladenkuchen: "/audio/im-cafe/s5b-reply-schokoladenkuchen.mp3",
    /** Table mini-game (2b) — placeholder main art; finals pending. */
    s2bMain: "/scenes/im-cafe/s2b-main.png",
    s2bCorrect: "/scenes/im-cafe/s2b-correct.png",
    s2bWrongBesetzt: "/scenes/im-cafe/s2b-wrong-besetzt.png",
    s2bWrongKlein: "/scenes/im-cafe/s2b-wrong-klein.png",
    /** Temporary long-table fallback until Designer delivers s2b-wrong-gross.png. */
    s2bWrongGross: "/scenes/im-cafe/s2-wrong-zehn.png",
    s2bWrongGrossFinal: "/scenes/im-cafe/s2b-wrong-gross.png",
    s2bPromptAudio: "/audio/im-cafe/s2b-prompt.mp3",
    s2bReplyFenster: "/audio/im-cafe/s2b-reply-fenster.mp3",
    s2bReplyBesetzt: "/audio/im-cafe/s2b-reply-besetzt.mp3",
    s2bReplyKlein: "/audio/im-cafe/s2b-reply-klein.mp3",
    s2bReplyGross: "/audio/im-cafe/s2b-reply-gross.mp3",
    s2bHotspots: "/scenes/im-cafe/s2b-hotspots.json",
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
    "der Tisch": "tisch",
    "der Stuhl": "stuhl",
    "das Fenster": "fenster",
    frei: "frei",
    besetzt: "besetzt",
    "der Apfelkuchen": "apfelkuchen",
    "die Brezel": "brezel",
    "das Croissant": "croissant",
    "der Schokoladenkuchen": "schokoladenkuchen",
    "Einen Apfelkuchen, bitte.": "apfelkuchen",
  } as Record<string, string>,
} as const;

export function wordAudioPath(wordId: string): string {
  return versionedAsset(`${imCafeMechanics.assets.wordAudioDir}/${wordId}.mp3`);
}

export function wordImagePath(wordId: string): string {
  return `${imCafeMechanics.assets.wordImageDir}/${wordId}.webp`;
}
