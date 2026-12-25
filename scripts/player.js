/* App pictures you can use: the charts, the LABS card, and the project.
 * The project plays its song. Pressing play on the other file switches
 * at the same spot, so you can compare the mix with the master. Nothing
 * downloads until someone presses play.
 */
(function () {
  var rows = [].map.call(document.querySelectorAll('.bounce[data-song]'), function (el) {
    var audio = new Audio();
    audio.preload = 'none';
    audio.src = el.dataset.song;
    return { el: el, audio: audio, button: el.querySelector('.play'), done: el.querySelector('.done'), time: el.querySelector('.time'), name: el.querySelector('strong').textContent };
  });

  // One speech bubble per picture, pointing at whatever it is about.
  function bubble(box) {
    var tip = document.createElement('div'), timer;
    tip.className = 'quip';
    box.append(tip);
    return {
      hide: function () { clearTimeout(timer); tip.classList.remove('on'); },
      // at: a box in page coordinates, such as getBoundingClientRect() gives
      say: function (at, text, above) {
        var b = box.getBoundingClientRect(), mid = at.left + at.width / 2 - b.left;
        tip.textContent = text;
        var half = tip.offsetWidth / 2, x = Math.max(half + 10, Math.min(b.width - half - 10, mid));
        var up = above || at.bottom - b.top + tip.offsetHeight + 20 > b.height;
        tip.style.left = x - half + 'px';
        tip.style.top = (up ? at.top - b.top - tip.offsetHeight - 11 : at.bottom - b.top + 11) + 'px';
        tip.style.setProperty('--tail', mid - x + half + 'px');
        tip.classList.toggle('up', up);
        tip.classList.add('on');
        clearTimeout(timer);
        return tip;
      },
      hideSoon: function () { timer = setTimeout(function () { tip.classList.remove('on'); }, 4500); }
    };
  }

  // The rest of the picture: a few buttons that work, and one that jokes.
  document.querySelectorAll('.ui-project').forEach(function (box) {
    var tip = bubble(box);
    function say(button, text) {
      tip.hide();
      tip.say(button.getBoundingClientRect(), text).setAttribute('role', 'status');
      tip.hideSoon();
    }
    // Step a button through [label, color] pairs, starting from the one shown.
    function cycle(button, what, list, after) {
      var i = 0;
      button.addEventListener('click', function () {
        i = (i + 1) % list.length;
        button.textContent = list[i][0];
        button.style.setProperty('--on', list[i][1]);
        button.setAttribute('aria-label', what + ': ' + list[i][0]);
        tip.hide();
        if (after) after(list[i][0]);
      });
    }
    var quips = ['Nice try. This is a website.', 'In the real app, this opens your project. Here, it opens this bubble.', 'You clearly want to make music. Go. The website will still be here.'], q = 0;
    var daw = box.querySelector('.daw'), rate = box.querySelector('.rate'), gone = box.querySelector('.gone'), more = box.querySelector('.more');
    daw.addEventListener('click', function () { say(daw, quips[q++ % quips.length]); });
    cycle(rate, 'Rating', [['A', '#60d394'], ['B', '#6ec1ff'], ['C', '#ffa552'], ['D', '#c084fc'], ['F', '#f87171']], function (r) { if (r === 'F') say(rate, 'Harsh. It’s a demo song.'); });
    // The note can be typed in. Nothing is saved or sent; a reload brings the original back.
    var note = box.querySelector('.note textarea');
    function fit() { note.style.height = 'auto'; note.style.height = note.scrollHeight + 'px'; }
    note.addEventListener('input', fit);
    new ResizeObserver(fit).observe(box);
    if (document.fonts) document.fonts.ready.then(fit);
    var stat = box.querySelector('.stat');
    cycle(stat, 'Status', [['Finished', '#60d394'], ['Released', '#ffd400'], ['Rough Concept', '#9aa0a6'], ['In Progress', '#6ec1ff'], ['Needs Mixing', '#ffa552'], ['Needs Mastering', '#c084fc']], function (v) { if (v === 'Rough Concept') say(stat, 'Ah, “one last tweak.”'); });
    gone.addEventListener('click', function () { say(gone, 'Not on this Mac. Plugr tells you before you open the project, and can look it up online for you.'); });
    more.addEventListener('click', function () {
      box.querySelectorAll('.extra').forEach(function (x) { x.hidden = false; });
      tip.hide();
      more.remove();
    });
  });

  // Charts: point at a bar, or tap it, to read its number.
  document.querySelectorAll('.ui-charts').forEach(function (box) {
    var tip = bubble(box), lit;
    function clear() { if (lit) lit.classList.remove('lit'); lit = null; tip.hide(); }
    function projects(n) { return n === 1 ? '1 project' : (n || 'No') + ' projects'; }
    function point(e) {
      var row = e.target.closest('[data-in]'), cols = e.target.closest('.cols'), el = row, text, r;
      if (cols) {
        var values = cols.dataset.v.split(','), c = cols.getBoundingClientRect();
        var i = Math.max(0, Math.min(values.length - 1, Math.floor((e.clientX - c.left) / c.width * values.length)));
        var from = +cols.dataset.bpm + i * 5;
        el = cols.children[i];
        text = (cols.dataset.year ? +cols.dataset.year + i : from + ' to ' + (from + 4) + ' BPM') + ': ' + projects(+values[i]).toLowerCase();
      } else if (row) text = 'In ' + row.dataset.in + ' of 392 projects, ' + Math.round(row.dataset.in / 3.92) + '%';
      if (el === lit) return;
      clear();
      if (!el) return;
      lit = el;
      el.classList.add('lit');
      r = el.getBoundingClientRect();
      tip.say(r, text, true);
    }
    box.addEventListener('pointermove', point);
    box.addEventListener('pointerdown', point);
    box.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') clear(); });
    document.addEventListener('pointerdown', function (e) { if (!box.contains(e.target)) clear(); });
  });

  // Activate: open the plugin, pretend to log in, and Plugr checks it again.
  document.querySelectorAll('.ui-activate').forEach(function (box) {
    var says = box.querySelector('.says'), open = box.querySelector('.found .btn1'), again = box.querySelector('.found .btn2'), win = box.querySelector('.plugwin');
    var first = says.innerHTML, icon = says.previousElementSibling, timer;
    var icons = { '': icon.innerHTML, checking: '<path d="M12 3a9 9 0 1 0 9 9"/>', fixed: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>' };
    function state(name, html) {
      says.parentNode.style.minHeight = says.parentNode.offsetHeight + 'px'; // a shorter message must not shrink the card
      box.dataset.state = name;
      says.innerHTML = html;
      icon.innerHTML = icons[name];
    }
    function check(ok) {
      state('checking', 'Checking it again…');
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (!ok) return state('', '<b>Still needs activation.</b> Open the plugin and log in first.');
        state('fixed', '<b>Fixed.</b> It looks activated now.');
        again.textContent = 'Start over';
      }, 1300);
    }
    function close(ok) { win.hidden = true; check(ok); (ok ? again : open).focus({ preventScroll: true }); }
    open.addEventListener('click', function () {
      clearTimeout(timer);
      if (box.dataset.state === 'checking') state('', first);
      win.hidden = false;
      win.classList.toggle('in-use', box.dataset.state === 'fixed');
      win.querySelector('.in span').textContent = box.dataset.state === 'fixed' ? 'You’re logged in. Go make something.' : 'Log in to your Spitfire Audio account';
      win.querySelector(box.dataset.state === 'fixed' ? '.shut' : '.login').focus({ preventScroll: true });
    });
    win.querySelector('.login').addEventListener('click', function () { close(true); });
    win.querySelector('.shut').addEventListener('click', function () { close(box.dataset.state === 'fixed'); });
    win.addEventListener('keydown', function (e) { if (e.key === 'Escape') win.querySelector('.shut').click(); });
    again.addEventListener('click', function () {
      if (box.dataset.state === 'checking') return;
      if (box.dataset.state === 'fixed') { state('', first); again.textContent = 'Check again'; } else check(false);
    });
  });

  // iPhones only show hover effects on things that can be tapped.
  document.querySelectorAll('.daw-row figure').forEach(function (f) { f.addEventListener('click', function () {}); });

  function clock(s) { return Math.floor(s / 60) + ':' + ('0' + Math.floor(s % 60)).slice(-2); }
  function total(row) { return row.time.textContent.split(' / ')[1]; }
  function draw(row) {
    var a = row.audio, on = !a.paused && !a.ended;
    row.done.style.clipPath = 'inset(0 ' + (100 - (a.duration ? a.currentTime / a.duration : 0) * 100) + '% 0 0)';
    row.time.textContent = clock(a.currentTime) + ' / ' + total(row);
    row.button.setAttribute('aria-pressed', on);
    row.button.setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + row.name);
    if (on) requestAnimationFrame(function () { draw(row); });
  }
  function play(row, at) {
    rows.forEach(function (other) {
      if (other === row || other.audio.paused) return;
      if (!at) { var t = other.audio.currentTime; at = function () { return t; }; }
      other.audio.pause();
    });
    var a = row.audio;
    function seek() { a.currentTime = at(a.duration); }
    if (at) { if (a.readyState) seek(); else a.addEventListener('loadedmetadata', seek, { once: true }); }
    a.play().catch(function () { draw(row); });
  }
  rows.forEach(function (row) {
    row.button.addEventListener('click', function () { if (row.audio.paused) play(row); else row.audio.pause(); });
    row.el.querySelector('.waves').addEventListener('click', function (e) {
      var r = this.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      play(row, function (length) { return x * length; });
    });
    ['play', 'pause', 'ended', 'seeked'].forEach(function (n) { row.audio.addEventListener(n, function () { draw(row); }); });
  });
})();
