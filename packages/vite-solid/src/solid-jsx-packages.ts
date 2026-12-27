import { readdirSync, readFileSync, type Dirent } from 'node:fs';
import path from 'node:path';
import { findPackageInNodeModules } from '@nativescript/vite/framework';

const SOLID_RENDERERS = ['solid-js', '@nativescript-community/solid-js'];
const JSX_FILE_RE = /\.[jt]sx$/;

function containsJsxFile(dir: string, depth = 0): boolean {
  if (depth > 4) return false;
  let entries: Dirent[];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return false;
  }
  return entries.some((entry) =>
    entry.isFile()
      ? JSX_FILE_RE.test(entry.name)
      : entry.isDirectory() &&
        entry.name !== 'node_modules' &&
        !entry.name.startsWith('.') &&
        containsJsxFile(path.join(dir, entry.name), depth + 1),
  );
}

function dependsOnSolid(dir: string): boolean {
  try {
    const pkg = JSON.parse(
      readFileSync(path.join(dir, 'package.json'), 'utf8'),
    );
    const deps = { ...pkg.dependencies, ...pkg.peerDependencies };
    return SOLID_RENDERERS.some((renderer) => renderer in deps);
  } catch {
    return false;
  }
}

/**
 * The Solid libraries among `names` that publish `.jsx`/`.tsx` files. Vite's
 * optimizer compiles JSX as React's, so they must be served, where the Solid
 * plugin compiles them.
 */
export function getSolidJsxPackageNames(
  names: Iterable<string>,
  projectRoot: string,
): string[] {
  return [...names].filter((name) => {
    const dir = findPackageInNodeModules(name, projectRoot);
    return !!dir && dependsOnSolid(dir) && containsJsxFile(dir);
  });
}
