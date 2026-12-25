/* App pictures play once as they scroll into view. The animations are in
 * main.css, section 16; without this script the pictures just stand still.
 */
(function () {
  if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // --n is an item's place in its group, so groups arrive one after another.
  function number(group, items) {
    document.querySelectorAll(group).forEach(function (g) {
      g.querySelectorAll(items).forEach(function (el, i) { el.style.setProperty('--n', i); });
    });
  }
  number('.covers', '.cover');
  number('.ui-cards', '.ui-card');
  number('.ui-mgrs', '.mgr');
  number('.ui-list', 'li');
  number('.chart', '.bar i');
  number('.cols', 'i');
  number('.ring', 'path:not(.t):not(.beam)');
  number('.ring', 'text');
  number('.facts', 'span');
  number('.ui-project', '.wave');
  number('.used', 'span');
  document.querySelectorAll('.ring path:not(.t):not(.beam)').forEach(function (p) { p.setAttribute('pathLength', 1); });

  function countUp(b) {
    var to = +b.textContent.replace(/,/g, ''), start = null;
    if (!to) return;
    requestAnimationFrame(function step(now) {
      if (start === null) start = now;
      var x = Math.min(1, (now - start) / 1700);
      b.textContent = Math.round(to * (1 - Math.pow(1 - x, 3))).toLocaleString('en-US');
      if (x < 1) requestAnimationFrame(step);
    });
  }

  var watch = new IntersectionObserver(function (seen) {
    seen.forEach(function (e) {
      if (!e.isIntersecting) return;
      watch.unobserve(e.target);
      e.target.classList.remove('wait');
      e.target.querySelectorAll('.disc.lib .mid b').forEach(countUp);
    });
  }, { rootMargin: '0px 0px -28% 0px' });
  document.querySelectorAll('.cover, .chart, .visual.ui:not(.ui-charts)').forEach(function (el) {
    el.classList.add('scene', 'wait');
    watch.observe(el);
  });
})();
