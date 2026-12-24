// Runs before first paint. Hides what the entrance will reveal, and gives up on it
// after a few seconds so a failed script never leaves the page blank.
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement;
  root.classList.add('anim');
  window.introFallback = setTimeout(function () { root.classList.remove('anim'); }, 6000);
})();
