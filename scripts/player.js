/* The project picture plays its song. Pressing play on the other file switches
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
