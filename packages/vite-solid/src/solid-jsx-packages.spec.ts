import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { getSolidJsxPackageNames } from './solid-jsx-packages.js';

let root: string | undefined;
afterEach(() => {
  if (root) fs.rmSync(root, { recursive: true, force: true });
  root = undefined;
});

const write = (file: string, content = '') => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
};

it('finds the Solid libraries that publish JSX', () => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'vite-solid-jsx-'));
  const nm = path.join(root, 'node_modules');
  const pkg = (name: string, json: object) =>
    write(path.join(nm, name, 'package.json'), JSON.stringify(json));

  pkg('solid-nav', {
    peerDependencies: { '@nativescript-community/solid-js': '*' },
  });
  write(path.join(nm, 'solid-nav/dist/src/router.jsx'));
  pkg('solid-plain', { dependencies: { 'solid-js': '*' } });
  write(path.join(nm, 'solid-plain/index.js'));
  pkg('jsx-other', {});
  write(path.join(nm, 'jsx-other/view.jsx'));

  expect(
    getSolidJsxPackageNames(
      ['solid-nav', 'solid-plain', 'jsx-other', 'not-installed'],
      root,
    ),
  ).toEqual(['solid-nav']);
});
