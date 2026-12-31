/**
 * Prefix a public asset path with the Next.js basePath (GitHub Pages uses /Hoppla).
 * next/image and Link already do this; raw Image() preloads need it explicitly.
 */
export function withBasePath(path: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  if (!path.startsWith("/") || !base) return path;
  if (path === base || path.startsWith(`${base}/`)) return path;
  return `${base}${path}`;
}
