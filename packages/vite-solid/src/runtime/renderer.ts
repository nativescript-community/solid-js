import { render as renderTree } from '@nativescript-community/solid-js';
import { trackHmrMount } from './reboot.js';

// Under HMR, app imports of `@nativescript-community/solid-js` resolve here.
export * from '@nativescript-community/solid-js';

export function render(code: () => unknown, element: unknown): () => void {
  return trackHmrMount(renderTree(code, element));
}
