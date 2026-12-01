// Keeps opening vignettes (components/Vignette.astro) in step with the actor's
// system settings. CSS swaps the video for a still under reduced motion and
// <source media> picks the scheme at load; this covers what neither can do
// afterwards: pausing the hidden video, resuming it, and reloading it when the
// scheme changes.
//
// Loaded from the layout, not from Vignette.astro: a pane's HTML is injected as
// innerHTML, so a script shipped with the component never runs there.

const darkQuery = '(prefers-color-scheme: dark)';
const reducedQuery = '(prefers-reduced-motion: reduce)';

function syncMotion(video: HTMLVideoElement, reduced: boolean): void {
  if (reduced) {
    // Playing, or about to start; a video the actor paused has played already.
    const starting = video.autoplay && video.played.length === 0;
    if (starting || !video.paused) video.dataset.heldForMotion = '';
    // Off, so a later load() does not start the video again.
    video.autoplay = false;
    video.pause();
  } else if (video.dataset.heldForMotion !== undefined) {
    // Only what reduced motion stopped; a video the actor paused stays paused.
    delete video.dataset.heldForMotion;
    video.autoplay = true;
    video.play().catch(() => {});
  }
}

function syncScheme(video: HTMLVideoElement, dark: boolean): void {
  const scheme = dark ? 'dark' : 'light';
  const previous = video.dataset.scheme;
  if (previous === scheme) return;
  video.dataset.scheme = scheme;

  const poster = dark ? video.dataset.posterDark : video.dataset.posterLight;
  if (poster) video.poster = poster;

  // A video keeps the source it first chose until it is loaded again.
  if (previous === undefined || !video.querySelector('source[media]')) return;
  if (video.dataset.heldForMotion === undefined) {
    if (!video.paused) video.autoplay = true;
    else if (video.played.length > 0) video.autoplay = false;
  }
  video.load();
}

function sync(video: HTMLVideoElement): void {
  syncScheme(video, window.matchMedia(darkQuery).matches);
  syncMotion(video, window.matchMedia(reducedQuery).matches);
}

function syncWithin(root: ParentNode): void {
  root.querySelectorAll<HTMLVideoElement>('video.vignette__video').forEach(sync);
}

if (typeof document !== 'undefined') {
  syncWithin(document);
  for (const query of [darkQuery, reducedQuery]) {
    window.matchMedia(query).addEventListener('change', () => syncWithin(document));
  }
  // The root element, because ClientRouter replaces the body on every swap.
  new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (node instanceof HTMLVideoElement && node.matches('.vignette__video')) sync(node);
        else syncWithin(node);
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
}
