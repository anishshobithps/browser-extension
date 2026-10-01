/**
 * Bootstraps the `dark` class from `prefers-color-scheme` and keeps it in
 * sync as the OS theme flips. Identical code used to live in all three
 * `main.tsx` entrypoints (newtab, options, popup); this is the one copy.
 */

const media = () => window.matchMedia("(prefers-color-scheme: dark)");

/** Suspends every CSS transition for one frame so a theme flip snaps instead
 *  of smearing — color, background, and border all change on nearly every
 *  element at once, and each one's own transition firing together reads as
 *  a slow fade rather than an instant switch. */
function suppressTransitionsForOneFrame(): void {
  const style = document.createElement("style");
  style.textContent = "*,*::before,*::after{transition:none !important}";
  document.head.appendChild(style);
  // Force a synchronous style flush so the new theme resolves while the
  // override is still applied, before releasing it next frame.
  void document.body.offsetHeight;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => style.remove());
  });
}

export function syncColorScheme(): void {
  const mql = media();
  const apply = () => {
    document.documentElement.classList.toggle("dark", mql.matches);
  };
  apply();
  mql.addEventListener("change", () => {
    suppressTransitionsForOneFrame();
    apply();
  });
}
