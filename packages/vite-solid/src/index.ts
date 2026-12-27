import alias from '@rollup/plugin-alias';
import solid from '@solidjs/vite-plugin';
import { fileURLToPath } from 'node:url';
import { mergeConfig, type UserConfig } from 'vite';
import {
  applyDependencyConfigs,
  baseConfig,
  getTypeCheckPlugins,
  registerFrameworkFlavor,
  type BaseConfigOptions,
  type TypeCheckControlOptions,
} from '@nativescript/vite/framework';
import { rendererWrapperPlugin } from './renderer-wrapper.js';
import { getSolidJsxPackageNames } from './solid-jsx-packages.js';

const PACKAGE_NAME = '@nativescript-community/vite-solid';
const RENDERER = '@nativescript-community/solid-js';

registerFrameworkFlavor({
  flavor: 'solid',
  server: {
    flavor: 'solid',
    importMapSpecifiers: () => ['solid-js'],
    entryBoundary: {
      module: `${PACKAGE_NAME}/runtime`,
      dispose: 'prepareHmrReboot',
      settled: 'whenHmrRebootSettled',
    },
  },
  servedPackages: ({ dependencies, projectRoot }) => [
    // The app entry loads `./runtime` and the renderer wrapper records mounts
    // in it. Pre-bundling one of the two would give each its own list of mounts.
    PACKAGE_NAME,
    ...getSolidJsxPackageNames(dependencies, projectRoot),
  ],
});

const jsxRuntimePath = fileURLToPath(
  new URL('./runtime/jsx-runtime.js', import.meta.url),
);

export interface SolidConfigOptions extends TypeCheckControlOptions {
  /** Options every `@nativescript/vite` flavor config takes, such as `offlineFallback`. */
  baseConfig?: BaseConfigOptions;
}

/**
 * Vite config for Solid apps rendered through DOMiNATIVE by
 * `@nativescript-community/solid-js`.
 */
export const solidConfig = (
  { mode }: { mode: string },
  options: SolidConfigOptions = {},
): UserConfig => {
  const config = mergeConfig(
    baseConfig({
      ...options.baseConfig,
      mode,
      flavor: 'solid',
      dependencyConfigs: 'last',
    }),
    {
      resolve: {
        dedupe: [
          '@tanstack/solid-router',
          '@tanstack/router-core',
          '@tanstack/history',
        ],
      },
      plugins: [
        ...getTypeCheckPlugins('typescript', options.typeCheck),
        {
          // Anchored: other subpaths (e.g. `solid-js/internal`) must fall
          // through to the package's exports map.
          ...alias({
            entries: [
              {
                find: /^solid-js\/jsx-(?:dev-)?runtime$/,
                replacement: jsxRuntimePath,
              },
            ],
          }),
          enforce: 'pre' as const,
        },
        rendererWrapperPlugin(RENDERER, `${PACKAGE_NAME}/renderer`),
        solid({
          dev: mode === 'development',
          // Component refresh off: edits go through the NativeScript entry reboot.
          refresh: false,
          solid: {
            generate: 'universal',
            hydratable: false,
            moduleName: RENDERER,
          },
        }),
      ],
    },
  );
  return applyDependencyConfigs(config, {
    mode,
    flavor: 'solid',
    dependencyConfigs: options.baseConfig?.dependencyConfigs,
  });
};
