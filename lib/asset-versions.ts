/**
 * Asset version hashes for cache busting.
 * Update the hash when replacing an asset to force browser/CDN cache invalidation.
 * Hash is first 8 chars of MD5 of file content.
 */
export const assetVersions: Record<string, string> = {
  "/scenes/im-cafe/s1-main.png": "012687e1",
  "/scenes/im-cafe/s1-correct.png": "abc3ba26",
  "/scenes/im-cafe/s2-main.png": "c0cfd485",
  "/scenes/im-cafe/s2-correct.png": "55ac7ffc",
  // Designer art fixes (eye corrections + scene 5 waiter walk-away).
  "/scenes/im-cafe/s3-correct.png": "1ce10d0a",
  "/scenes/im-cafe/s4-correct.png": "ee7ecfa4",
  "/scenes/im-cafe/s5-correct.png": "95b11211",
  "/scenes/im-cafe/s3-wrong-bahnhof.png": "c3418829",
  "/scenes/im-cafe/s3-wrong-tschuess.png": "d0df9fec",
  "/scenes/im-cafe/s5-wrong-kalt.png": "06f35eee",
  "/scenes/im-cafe/s6-wrong-wie-heisst-du.png": "220bb1fa",
  "/scenes/im-cafe/words/hallo.webp": "cf0220fe",
  "/ui/sagi-hint.webp": "184d0ad1",
  // Table mini-game 2b final art (Designer handoff).
  "/scenes/im-cafe/s2b-main.png": "90f56600",
  "/scenes/im-cafe/s2b-correct.png": "8f8dc697",
  "/scenes/im-cafe/s2b-wrong-besetzt.png": "283c04f0",
  "/scenes/im-cafe/s2b-wrong-klein.png": "1a7ad8b0",
  "/scenes/im-cafe/s2b-wrong-gross.png": "428cb54d",
  // Scene 2 giant-table wrong image (still used by choice scene 2).
  "/scenes/im-cafe/s2-wrong-zehn.png": "3dfdec40",
  // Cake mini-game final art (Designer s5b handoff).
  "/scenes/im-cafe/s5b-main.png": "251252bf",
  "/scenes/im-cafe/s5b-correct.png": "b12ee618",
  "/scenes/im-cafe/s5b-wrong-brezel.png": "2fbeeb38",
  "/scenes/im-cafe/s5b-wrong-croissant.png": "32eb5217",
  "/scenes/im-cafe/s5b-wrong-schokoladenkuchen.png": "4e80327e",
  "/scenes/im-cafe/s5b-item-apfelkuchen.webp": "0921d128",
  // Re-recorded café v3 clips (cafe-s3-s6 voices handoff).
  "/audio/im-cafe/s3-opt1.mp3": "dbe2c4de",
  "/audio/im-cafe/s3-opt3.mp3": "badec25d",
  "/audio/im-cafe/s3-opt4.mp3": "b05e6af9",
  "/audio/im-cafe/s3-reply-opt3.mp3": "f1829552",
  "/audio/im-cafe/s3-reply-opt4.mp3": "8c7ebf74",
  "/audio/im-cafe/s5-opt4.mp3": "546b15c2",
  "/audio/im-cafe/s5-reply-opt4.mp3": "347acd7f",
  "/audio/im-cafe/s6-opt4.mp3": "667c2a5b",
  "/audio/im-cafe/s6-reply-opt4.mp3": "5c125f77",
  "/audio/im-cafe/s6-waiter.mp3": "b74f29c3",
  // Cake mini-game 5b voice clips.
  "/audio/im-cafe/s5b-waiter.mp3": "c74d1fb7",
  "/audio/im-cafe/s5b-order.mp3": "efc79fac",
  "/audio/im-cafe/s5b-reply-apfelkuchen.mp3": "12934902",
  "/audio/im-cafe/s5b-reply-brezel.mp3": "6e538b1d",
  "/audio/im-cafe/s5b-reply-croissant.mp3": "5dbbe176",
  "/audio/im-cafe/s5b-reply-schokoladenkuchen.mp3": "85344c04",
  // Word clips that Voice Studio may re-record later (same filenames).
  "/audio/im-cafe/words/12.mp3": "57380a6b",
  "/audio/im-cafe/words/zehn.mp3": "71042bb5",
  "/audio/im-cafe/words/ihr.mp3": "1d5411d6",
  "/audio/im-cafe/words/sagi.mp3": "c5af0202",
  "/audio/im-cafe/words/muede.mp3": "f3b3025c",
  "/audio/im-cafe/words/euro.mp3": "05f9d42d",
  "/audio/im-cafe/words/sago.mp3": "4b01e05d",
  "/audio/im-cafe/words/brezel.mp3": "98f42cd5",
  "/audio/im-cafe/words/croissant.mp3": "a41f9f52",
  "/audio/ui/sagi-psst.mp3": "23b69ded",
};

/**
 * Returns asset path with cache-busting query param if version exists.
 */
export function versionedAsset(path: string): string {
  const version = assetVersions[path];
  if (version) {
    return `${path}?v=${version}`;
  }
  return path;
}
