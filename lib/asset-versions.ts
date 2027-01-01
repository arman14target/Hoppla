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
  // Wrong-answer images still pending Designer swap (same paths; keep fallbacks).
  "/scenes/im-cafe/s3-wrong-bahnhof.png": "0db8018a",
  "/scenes/im-cafe/s3-wrong-tschuess.png": "6342d6ac",
  "/scenes/im-cafe/s5-wrong-kalt.png": "4d4ff741",
  "/scenes/im-cafe/s6-wrong-wie-heisst-du.png": "4db80878",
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
