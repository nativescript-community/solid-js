import fs from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@nativescript/vite/framework', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@nativescript/vite/framework')>()),
  // baseConfig resolves @nativescript/core from disk; only the flavor's own layer is under test
  baseConfig: vi.fn(() => ({})),
  applyDependencyConfigs: (config: unknown) => config,
}));

import { baseConfig, getFrameworkFlavor } from '@nativescript/vite/framework';
import { solidConfig } from './index.js';

describe('solidConfig', () => {
  it('passes its baseConfig option on to baseConfig, applying the dependency configs itself', () => {
    solidConfig(
      { mode: 'development' },
      {
        baseConfig: {
          offlineFallback: 'build',
          dependencyConfigs: { exclude: ['some-plugin'] },
        },
      },
    );
    expect(baseConfig).toHaveBeenCalledWith({
      mode: 'development',
      flavor: 'solid',
      offlineFallback: 'build',
      dependencyConfigs: 'last',
    });
  });

  it('serves this package, so its runtime modules share one state', () => {
    expect(
      getFrameworkFlavor('solid')?.servedPackages?.({
        projectRoot: '/nonexistent',
        platform: 'ios',
        dependencies: [],
      }),
    ).toEqual(['@nativescript-community/vite-solid']);
  });

  it('names device modules the package exports', () => {
    const { exports: exportsMap } = JSON.parse(
      fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
    );
    const module = getFrameworkFlavor('solid')?.server?.entryBoundary?.module;
    expect(module).toBe('@nativescript-community/vite-solid/runtime');
    for (const subpath of ['./runtime', './renderer']) {
      const source = exportsMap[subpath].default
        .replace('./dist/', './src/')
        .replace(/\.js$/, '.ts');
      expect(fs.existsSync(new URL(`../${source}`, import.meta.url))).toBe(
        true,
      );
    }
  });
});
