/**
 * Asset version hashes for cache busting.
 * Update the hash when replacing an asset to force browser/CDN cache invalidation.
 * Hash is first 8 chars of MD5 of file content.
 */
export const assetVersions: Record<string, string> = {
  "/scenes/im-cafe/s2-main.png": "877c7672",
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
