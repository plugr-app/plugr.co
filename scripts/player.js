/* The project picture works: it plays its song, and its buttons do things. Pressing play on the other file switches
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

  // The rest of the picture: a few buttons that work, and one that jokes.
  document.querySelectorAll('.ui-project').forEach(function (box) {
    var tip = document.createElement('div'), timer;
    tip.className = 'quip';
    tip.setAttribute('role', 'status');
    box.append(tip);
    function say(button, text) {
      var b = box.getBoundingClientRect(), r = button.getBoundingClientRect(), mid = r.left + r.width / 2 - b.left;
      tip.textContent = text;
      tip.classList.remove('on');
      var half = tip.offsetWidth / 2, x = Math.max(half + 10, Math.min(b.width - half - 10, mid));
      var up = r.bottom - b.top + tip.offsetHeight + 20 > b.height;
      tip.style.left = x - half + 'px';
      tip.style.top = (up ? r.top - b.top - tip.offsetHeight - 11 : r.bottom - b.top + 11) + 'px';
      tip.style.setProperty('--tail', mid - x + half + 'px');
      tip.classList.toggle('up', up);
      tip.classList.add('on');
      clearTimeout(timer);
      timer = setTimeout(function () { tip.classList.remove('on'); }, 4500);
    }
    // Step a button through [label, color] pairs, starting from the one shown.
    function cycle(button, what, list, after) {
      var i = 0;
      button.addEventListener('click', function () {
        i = (i + 1) % list.length;
        button.textContent = list[i][0];
        button.style.setProperty('--on', list[i][1]);
        button.setAttribute('aria-label', what + ': ' + list[i][0]);
        tip.classList.remove('on');
        if (after) after(list[i][0]);
      });
    }
    var quips = ['Nice try. This is a website.', 'In the real app, this opens your project. Here, it opens this bubble.', 'You clearly want to make music. Go. The website will still be here.'], q = 0;
    var daw = box.querySelector('.daw'), rate = box.querySelector('.rate'), gone = box.querySelector('.gone'), more = box.querySelector('.more');
    daw.addEventListener('click', function () { say(daw, quips[q++ % quips.length]); });
    cycle(rate, 'Rating', [['A', '#60d394'], ['B', '#6ec1ff'], ['C', '#ffa552'], ['D', '#c084fc'], ['F', '#f87171']], function (r) { if (r === 'F') say(rate, 'Harsh. It’s a demo song.'); });
    var stat = box.querySelector('.stat');
    cycle(stat, 'Status', [['Finished', '#60d394'], ['Released', '#ffd400'], ['Rough Concept', '#9aa0a6'], ['In Progress', '#6ec1ff'], ['Needs Mixing', '#ffa552'], ['Needs Mastering', '#c084fc']], function (v) { if (v === 'Rough Concept') say(stat, 'Ah, “one last tweak.”'); });
    gone.addEventListener('click', function () { say(gone, 'Not on this Mac. Plugr tells you before you open the project.'); });
    more.addEventListener('click', function () {
      box.querySelectorAll('.extra').forEach(function (x) { x.hidden = false; });
      tip.classList.remove('on');
      more.remove();
    });
  });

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
