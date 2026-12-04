/**
 * Ensure image/asset paths work seamlessly on both http(s):// and file:/// protocols.
 */
export function resolveAssetUrl(path?: string): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  if (path.startsWith('./')) return path;
  if (path.startsWith('/')) return `.${path}`;
  return `./${path}`;
}
