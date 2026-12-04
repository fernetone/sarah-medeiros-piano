'use strict';

(() => {
  const video = document.querySelector('#hero-video');
  const start = document.querySelector('#hero-motion');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (!video.canPlayType('video/mp4')) return;
  video.muted = true;

  function play(automatic) {
    video.autoplay = automatic;
    video.hidden = false;
    if (!video.hasAttribute('src')) {
      video.src = window.matchMedia('(max-width: 900px)').matches
        ? video.dataset.mobileSrc
        : video.dataset.desktopSrc;
    }
    video.play().catch(() => {
      if (!video.error && video.paused) {
        video.hidden = true;
        start.hidden = false;
      }
    });
  }

  video.addEventListener('playing', () => {
    if (document.activeElement === start) {
      document.querySelector('#open-art').focus({ preventScroll: true });
    }
    start.hidden = true;
  });

  video.addEventListener('error', () => {
    video.hidden = true;
    start.hidden = true;
  });

  start.addEventListener('click', () => play(false));
  reducedMotion.addEventListener('change', (event) => {
    if (event.matches) {
      video.autoplay = false;
      video.pause();
      video.hidden = true;
      start.hidden = Boolean(video.error);
    }
  });

  if (reducedMotion.matches) start.hidden = false;
  else play(true);
})();
