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
  number('.ui-project', '.waves');
  number('.used', 'span, button');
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

  // The same 5 x 7 dot digits the app draws, one digit's rows per entry.
  var DIGITS = ['01110 10001 10011 10101 11001 10001 01110', '00100 01100 00100 00100 00100 00100 01110', '01110 10001 00001 00110 01000 10000 11111', '11110 00001 00001 01110 00001 00001 11110', '00010 00110 01010 10010 11111 00010 00010', '11111 10000 11110 00001 00001 10001 01110', '00110 01000 10000 11110 10001 10001 01110', '11111 00001 00010 00100 01000 01000 01000', '01110 10001 10001 01110 10001 10001 01110', '01110 10001 10001 01111 00001 00010 01100'];
  function dots(n, places) {
    var text = String(n), d = '';
    for (var c = 0; c < text.length; c++) {
      DIGITS[text[c]].split(' ').forEach(function (row, y) {
        for (var i = 0; i < 5; i++) if (row[i] === '1') d += 'M' + ((places - text.length + c) * 6 + i + 0.5) + ' ' + (y + 0.5) + 'h.01';
      });
    }
    return d;
  }
  function countDots(svg) {
    var to = +svg.dataset.n, path = svg.querySelector('path'), start = null;
    requestAnimationFrame(function step(now) {
      if (start === null) start = now;
      var x = Math.min(1, (now - start) / 1500);
      path.setAttribute('d', dots(Math.round(to * (1 - Math.pow(1 - x, 3))), String(to).length));
      if (x < 1) requestAnimationFrame(step);
    });
  }
  document.querySelectorAll('.dotn').forEach(function (svg) { svg.querySelector('path').setAttribute('d', dots(0, svg.dataset.n.length)); });

  var watch = new IntersectionObserver(function (seen) {
    seen.forEach(function (e) {
      if (!e.isIntersecting) return;
      watch.unobserve(e.target);
      e.target.classList.remove('wait');
      e.target.querySelectorAll('.disc.lib .mid b').forEach(countUp);
      e.target.querySelectorAll('.dotn').forEach(countDots);
    });
  }, { rootMargin: '0px 0px -28% 0px' });
  document.querySelectorAll('.cover, .part-title, .owned, .chart, .visual.ui:not(.ui-charts)').forEach(function (el) {
    el.classList.add('scene', 'wait');
    watch.observe(el);
  });
})();
