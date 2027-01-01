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
