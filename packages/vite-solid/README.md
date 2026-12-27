# @nativescript-community/vite-solid

Solid for [`@nativescript/vite`](https://github.com/NativeScript/NativeScript/tree/main/packages/vite): builds and hot-reloads apps rendered by [`@nativescript-community/solid-js`](../solid-js). It runs `@solidjs/vite-plugin` with the compiler options that renderer needs.

## Install

```bash
npm i -D vite @nativescript/vite @nativescript-community/vite-solid
npx nativescript-vite init
```

`init` writes `vite.config.mts` and sets `bundler: 'vite'` in `nativescript.config.ts`. By hand:

```ts
// vite.config.mts
import { defineConfig } from 'vite';
import { solidConfig } from '@nativescript-community/vite-solid';

export default defineConfig(({ mode }) => solidConfig({ mode }));
```

It needs Solid 2 and `@nativescript/vite` 8.5 or newer.

## Options

`solidConfig({ mode }, options?)`:

- `typeCheck`: report TypeScript errors in `vite build`. Defaults to `true`; also takes `'error'`, `'warn'` or `'off'`. The `NS_VITE_TYPECHECK` variable and the `--env.typecheck` flag override it.
- `baseConfig`: the options every `@nativescript/vite` flavor takes, such as `offlineFallback` and `dependencyConfigs`. See the `@nativescript/vite` README.

## HMR

With `ns run`, an edit reboots the app inside the running process: the changed modules and the app entry are evaluated again and the app starts over at its first screen, without a native restart. Component state is not kept.

`/runtime` and `/renderer` are internal: the config wires them in, and apps don't import them.

## Migrating from `@nativescript/vite`

`@nativescript/vite` no longer has a `./solid` export. Install this package and change the import in `vite.config`:

```diff
-import { solidConfig } from '@nativescript/vite/solid';
+import { solidConfig } from '@nativescript-community/vite-solid';
```
