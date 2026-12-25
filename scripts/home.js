/* Home page: the macOS 28 switch, the example questions, and the patch cable.
 * Everything reads fine without it; nothing moves by itself with reduced motion.
 */
(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  function onceSeen(el, fn) {
    if (calm.matches || !window.IntersectionObserver) return;
    new IntersectionObserver(function (seen, io) {
      if (seen.some(function (e) { return e.isIntersecting; })) { io.disconnect(); fn(); }
    }, { threshold: 0.5 }).observe(el);
  }
  function press(buttons, on) {
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === on ? 'true' : 'false'); });
  }

  // 1. macOS 27 or 28: starts on 27, then switches once when it comes into view.
  var os = document.querySelector('.os');
  if (os) {
    var picks = os.querySelectorAll('button'), touched = false;
    var pick = function (b) { os.dataset.os = b.dataset.v; press(picks, b); };
    picks.forEach(function (b) { b.addEventListener('click', function () { touched = true; pick(b); }); });
    if (!calm.matches && window.IntersectionObserver) pick(picks[0]);
    onceSeen(os, function () { setTimeout(function () { if (!touched) pick(picks[1]); }, 1100); });
  }

  // 2. Example questions
  var asks = document.querySelectorAll('.asks button'), talks = document.querySelectorAll('.talk');
  talks.forEach(function (talk) {   // the answer arrives word by word
    var n = 0, walk = document.createTreeWalker(talk.querySelector('.claude'), NodeFilter.SHOW_TEXT), texts = [];
    while (walk.nextNode()) texts.push(walk.currentNode);
    texts.forEach(function (t) {
      var out = document.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part.trim()) { out.append(part); return; }
        var w = document.createElement('span');
        w.className = 'w';
        w.style.setProperty('--w', n++);
        w.textContent = part;
        out.append(w);
      });
      t.replaceWith(out);
    });
  });
  function ask(i) {
    press(asks, asks[i]);
    talks.forEach(function (t) { t.classList.remove('on', 'go'); });
    void talks[i].offsetWidth;   // so the same question can play again
    talks[i].classList.add('on', 'go');
  }
  asks.forEach(function (b, i) { b.addEventListener('click', function () { ask(i); }); });
  if (talks.length) onceSeen(talks[0].parentNode, function () { if (!document.querySelector('.talk.go')) ask(0); });

  // 3. The patch cable: from the Plugr icon (or the page edge on phones) to a jack
  var bay = document.querySelector('.bay');
  if (!bay) return;
  var svg = bay.querySelector('.cable'), rows = [].slice.call(bay.querySelectorAll('.patch'));
  var icon = bay.querySelector('.bay-out'), live = 0, y = null, speed = 0, frame = 0, last = 0;
  svg.innerHTML = '<path stroke="#0A0912" stroke-width="13"/><path stroke="#7F6FE8" stroke-width="9" stroke-linecap="round"/><path stroke="#C4BAFF" stroke-width="2" stroke-linecap="round"/>' +
    '<g><rect x="-37" y="-9" width="25" height="18" rx="5" fill="#26233A" stroke="#55516F"/><rect x="-13" y="-4.5" width="15" height="9" rx="2" fill="#D8D7E1"/></g>';
  var lines = svg.querySelectorAll('path'), plug = svg.querySelector('g');

  function goal() { return rows[live].offsetTop + rows[live].offsetHeight / 2; }
  function draw() {
    var jack = rows[live].querySelector('.jack');
    var x = jack.getBoundingClientRect().left - bay.getBoundingClientRect().left + jack.offsetWidth / 2;
    var wide = icon.offsetWidth > 0;
    var x0 = wide ? icon.offsetLeft + icon.offsetWidth - 6 : -30, y0 = wide ? bay.offsetHeight / 2 : y + 46;
    var end = x - 34, sag = wide ? 70 : 6, reach = (end - x0) * 0.55;
    var path = 'M' + x0 + ' ' + y0 + 'C' + (x0 + reach) + ' ' + (y0 + sag) + ' ' + (end - reach) + ' ' + (y + sag * 0.5) + ' ' + end + ' ' + y;
    lines.forEach(function (l) { l.setAttribute('d', path); });
    plug.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
  }
  function tick(now) {   // a light spring, so it swings into place
    var dt = Math.min(0.032, (now - last) / 1000 || 0.016), to = goal();
    last = now;
    speed += ((to - y) * 260 - speed * 24) * dt;
    y += speed * dt;
    var still = Math.abs(to - y) < 0.3 && Math.abs(speed) < 4;
    if (still) { y = to; speed = 0; }
    draw();
    frame = still ? 0 : requestAnimationFrame(tick);
  }
  function plugIn(i) {
    live = i;
    rows.forEach(function (r, n) { r.classList.toggle('live', n === i); });
    if (y === null || calm.matches) { y = goal(); draw(); return; }
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  rows.forEach(function (r, i) {
    r.addEventListener('pointerenter', function () { plugIn(i); });
    r.addEventListener('click', function () { plugIn(i); });
  });
  plugIn(calm.matches ? 0 : rows.length - 1);
  onceSeen(bay, function () { if (live === rows.length - 1) plugIn(0); });   // swings up to the first jack
  new ResizeObserver(function () { y = goal(); draw(); }).observe(bay);
})();
