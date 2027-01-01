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
  // Designer wrong-answer images for café v3 dialogue.
  "/scenes/im-cafe/s3-wrong-bahnhof.png": "375e8d5a",
  "/scenes/im-cafe/s3-wrong-tschuess.png": "c9b91456",
  "/scenes/im-cafe/s5-wrong-kalt.png": "6f75aa0d",
  "/scenes/im-cafe/s6-wrong-wie-heisst-du.png": "a407fb7c",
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
  // Word clips that Voice Studio may re-record later (same filenames).
  "/audio/im-cafe/words/12.mp3": "57380a6b",
  "/audio/im-cafe/words/zehn.mp3": "71042bb5",
  "/audio/im-cafe/words/ihr.mp3": "1d5411d6",
  "/audio/im-cafe/words/sagi.mp3": "c5af0202",
  "/audio/im-cafe/words/muede.mp3": "f3b3025c",
  "/audio/im-cafe/words/euro.mp3": "05f9d42d",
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
