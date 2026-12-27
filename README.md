# NativeScript SolidJS

SolidJS for [NativeScript](https://nativescript.org).

| Package                                                     | Description                                |
| ----------------------------------------------------------- | ------------------------------------------ |
| [`@nativescript-community/solid-js`](packages/solid-js)     | The Solid renderer.                        |
| [`@nativescript-community/vite-solid`](packages/vite-solid) | The Solid flavor for `@nativescript/vite`. |

## Development

```bash
npm install
npx nx run-many -t build typecheck test
```

`release.yml` releases both packages, each with its own version, tag (`{version}-{project}`) and changelog: run it from the Actions tab with the project to release.

## License

MIT
