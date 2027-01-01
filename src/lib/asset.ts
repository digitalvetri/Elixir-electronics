/** Prefix a public asset path with the deployment base path (GitHub Pages serves under a sub-folder). */
export function assetPath(path: string) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}
