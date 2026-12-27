import { describe, expect, it, vi } from 'vitest';
import { rendererWrapperPlugin } from './renderer-wrapper.js';

const specifier = '@nativescript-community/vite-solid/renderer';
const wrapper =
  '/app/node_modules/@nativescript-community/vite-solid/dist/runtime/renderer.js';

function setup() {
  const plugin = rendererWrapperPlugin(
    '@nativescript-community/solid-js',
    specifier,
  );
  (plugin.configResolved as any)({ root: '/app' });
  const resolveSpy = vi.fn(
    async (_id: string, _importer: string, _options: unknown) => ({
      id: `${wrapper}?v=1`,
    }),
  );
  const resolve = (
    id: string,
    importer: string | undefined,
    options: Record<string, unknown> = {},
    environment = 'client',
  ) =>
    (plugin.resolveId as any).call(
      { environment: { name: environment }, resolve: resolveSpy },
      id,
      importer,
      options,
    );
  return { plugin, resolve, resolveSpy };
}

describe('rendererWrapperPlugin', () => {
  it('resolves the renderer package to the wrapper, by bare specifier from the project root, serve only', async () => {
    const { plugin, resolve, resolveSpy } = setup();
    expect(plugin.apply).toBe('serve');
    await expect(
      resolve('@nativescript-community/solid-js', '/app/src/app.tsx'),
    ).resolves.toBe(wrapper);
    await expect(
      resolve(
        '@nativescript-community/solid-js',
        '/app/node_modules/solid-navigation/dist/src/route.jsx',
      ),
    ).resolves.toBe(wrapper);
    expect(resolveSpy).toHaveBeenCalledWith(
      specifier,
      '/app/index.html',
      expect.objectContaining({ skipSelf: true }),
    );
  });

  it("leaves the wrapper's own import, the dependency scan, other environments and other ids alone", async () => {
    const { resolve } = setup();
    await expect(
      resolve('@nativescript-community/solid-js', `${wrapper}?v=1`),
    ).resolves.toBeNull();
    await expect(
      resolve('@nativescript-community/solid-js', '/app/src/app.tsx', {
        scan: true,
      }),
    ).resolves.toBeNull();
    await expect(
      resolve(
        '@nativescript-community/solid-js',
        '/app/src/app.tsx',
        {},
        'ssr',
      ),
    ).resolves.toBeNull();
    await expect(resolve('solid-js', '/app/src/app.tsx')).resolves.toBeNull();
  });
});
