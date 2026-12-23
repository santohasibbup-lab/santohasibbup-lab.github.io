import { boot, cleanup, enter, leave, syncFlags } from './index';

let navigating = false;

export function start(setup?: () => void) {
  document.addEventListener('astro:before-preparation', (event) => {
    const e = event as Event & { loader?: () => Promise<void> };
    navigating = true;
    const load = e.loader;
    if (load) {
      e.loader = async () => {
        await Promise.all([leave(), load()]);
      };
    }
  });
  document.addEventListener('astro:before-swap', () => cleanup());
  document.addEventListener('astro:after-swap', () => syncFlags());
  document.addEventListener('astro:page-load', () => {
    if (!navigating) return void boot(setup);
    navigating = false;
    enter();
  });
  boot(setup);
}
