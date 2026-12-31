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
