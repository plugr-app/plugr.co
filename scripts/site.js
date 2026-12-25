/* Plugr site script: shared by every page. Loaded with `defer`.
 *
 *  1. Checkout: any element with data-buy="monthly|annual|lifetime" opens
 *     Polar's hosted checkout in a new tab (same links the app uses).
 *  2. Download: links with data-download go to /download.html?start=1,
 *     where the download begins right away. On phones and tablets (which
 *     can't install a Mac app) they go to the "email me the link" form.
 *  3. Email forms: [data-email-form="link|trial"] post to Brevo. Until a
 *     form address is set below, those forms stay hidden.
 *  Analytics: buttons carry data-umami-event attributes; Umami counts
 *  those clicks on its own. Form submits are tracked here.
 */
(function () {
  var CHECKOUT = {
    monthly:  'https://buy.polar.sh/polar_cl_f7Dw6P1XP8xeH6w07Fa1MhOIHTLtolNOfNt8q2D3KbR',
    annual:   'https://buy.polar.sh/polar_cl_KQ668QOy67oZ2S5vB6LamhhaeOJm7QylpOJTe2FMJIv',
    lifetime: 'https://buy.polar.sh/polar_cl_eFikUcYB344SGqjF95S6qu7PomVmOCWc8wP7d4YOzDr'
  };

  // Brevo signup-form addresses (the form's "action" URL). Empty = form hidden.
  var EMAIL_FORMS = {
    link:  'https://a54b401a.sibforms.com/serve/MUIFAGa9fsJhB4B5M9yMaZMlRdSnDMuP2Or55kpG1quCss6FaVc2naGdx10D6gHiRVcc_ycS0OVqNGg8s7d9bbpb7SSY7rwjdnM7_kAStIWYk7SUg_fynyymO97sLgVCAU9ZKgbQsMq_ljalvpSrXZSbBz1x5HMgnXHGgsSdBKZIycq83NC4FQ_bH_giH0Gvqht3vZB--ivkWPvUVw==',  // phone visitors: "Email me the download link"
    trial: 'https://a54b401a.sibforms.com/serve/MUIFAMFZtVR7xsV_VyMxHtI8crckpvGRRjsfmOG-Dmolf2sM1IzTW_SDhchw1V12sJcnclYE0hWxgy8h0RhSWjC324yIHFXNFvkgmeLZxFsyHD9Vu0pHJVvr0FG2m8weIR9cNYZrByTldh7pLtXvu68xOilBSII3ToiLgj5xQlLsHaZqPH-uTftrk-e8yU7TkAV7CuZ5jVoCcs3l_A=='   // optional: setup tips during the 14-day trial
  };

  function track(name, data) { try { if (window.umami) window.umami.track(name, data); } catch (e) {} }

  // A Mac can install Plugr; phones and tablets can't. iPads report as Mac,
  // so touch support separates them.
  var ua = navigator.userAgent || '';
  var isMobile = /iPhone|iPad|iPod|Android|Mobile/i.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  document.documentElement.classList.toggle('is-mobile', isMobile);
  window.plugrIsMobile = isMobile;

  // 1. Checkout buttons
  document.querySelectorAll('[data-buy]').forEach(function (a) {
    var url = CHECKOUT[a.getAttribute('data-buy')];
    if (!url) return;
    a.setAttribute('href', url);
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener');
  });

  // 2. Download links
  var linkFormOn = !!EMAIL_FORMS.link;
  document.querySelectorAll('[data-download]').forEach(function (a) {
    if (isMobile && linkFormOn) {
      a.setAttribute('href', '/download.html#email-link');
      var label = a.querySelector('.label') || a;
      if (a.hasAttribute('data-mobile-label')) label.textContent = a.getAttribute('data-mobile-label');
      a.setAttribute('data-umami-event', 'Email link CTA');
    } else {
      // Phones without the email form just see the download page; only a
      // Mac starts the download automatically.
      a.setAttribute('href', isMobile ? '/download.html' : '/download.html?start=1');
    }
  });

  // 3. Email forms (Brevo)
  document.querySelectorAll('[data-email-form]').forEach(function (form) {
    var kind = form.getAttribute('data-email-form');
    var action = EMAIL_FORMS[kind];
    var wrap = form.closest('[data-email-wrap]') || form;
    if (!action) { wrap.hidden = true; return; }
    wrap.hidden = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input[type=email]');
      var status = form.querySelector('[data-status]');
      var btn = form.querySelector('button');
      var email = (input.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (status) status.textContent = 'That email address doesn\u2019t look right.';
        input.focus(); return;
      }
      btn.disabled = true;
      if (status) status.textContent = 'Sending\u2026';
      var body = new URLSearchParams();
      body.append('EMAIL', email);
      body.append('email_address_check', '');
      body.append('locale', 'en');
      body.append('html_type', 'simple');
      fetch(action, { method: 'POST', mode: 'no-cors', body: body })
        .then(function () {
          form.classList.add('is-done');
          if (status) status.textContent = form.getAttribute('data-done') || 'Done. Check your inbox.';
          track(kind === 'link' ? 'Email link signup' : 'Trial tips signup');
        })
        .catch(function () {
          btn.disabled = false;
          if (status) status.textContent = 'Couldn\u2019t send that. Please try again in a moment.';
        });
    });
  });

  // Demo video: a click anywhere on the cover plays it. Safari only listens to its own small button.
  document.querySelectorAll('.demo-play').forEach(function (btn) {
    var video = btn.parentNode.querySelector('video');
    video.controls = false;
    btn.hidden = false;
    btn.addEventListener('click', function () {
      btn.hidden = true;
      video.controls = true;
      video.focus();
      var started = video.play();
      if (started) started.catch(function () {}); // the controls are showing, so they can try again
    });
  });

  window.plugrEmailForms = EMAIL_FORMS;
})();
