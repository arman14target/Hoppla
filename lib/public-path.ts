/** GitHub Pages project sites are served under /Hoppla. Empty in local/dev. */
export const PUBLIC_BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix a public-folder path so it works on GitHub Pages. */
export function publicPath(path: string): string {
  if (!path.startsWith("/") || !PUBLIC_BASE_PATH) {
    return path;
  }
  if (path === PUBLIC_BASE_PATH || path.startsWith(`${PUBLIC_BASE_PATH}/`)) {
    return path;
  }
  return `${PUBLIC_BASE_PATH}${path}`;
}
