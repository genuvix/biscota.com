// Current year in the footer
var yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Service boxes and the office photo pop in (grow and fade to solid) when they scroll into view.
// Boxes that come into view together pop one after another.
(function () {
  var boxes = document.querySelectorAll('.service, .office');
  if (!boxes.length || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('reveal');

  var io = new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.style.setProperty('--delay', (n++ * 0.1) + 's');
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.25 });

  boxes.forEach(function (box) { io.observe(box); });
})();

// Track record: the numbers count up fast from 1 when they scroll into view.
// The final text stays as written in the HTML (for example "2,000+").
(function () {
  var stats = document.querySelector('.stats');
  if (!stats || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var items = Array.prototype.map.call(stats.querySelectorAll('dt'), function (dt) {
    var text = dt.textContent.trim();
    var m = text.match(/^([^\d]*)([\d,]+)(.*)$/);
    if (!m) return null;
    var item = { el: dt, text: text, before: m[1], target: parseInt(m[2].replace(/,/g, ''), 10), after: m[3], comma: m[2].indexOf(',') > -1 };
    dt.textContent = item.before + '1' + item.after;
    return item;
  }).filter(Boolean);

  function show(item, value) {
    var s = item.comma ? value.toLocaleString('en-US') : String(value);
    item.el.textContent = item.before + s + item.after;
  }

  function run() {
    var duration = 1400, start = null;
    function frame(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      items.forEach(function (item) {
        if (p === 1) item.el.textContent = item.text;
        else show(item, Math.max(1, Math.round(1 + (item.target - 1) * eased)));
      });
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var io = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    run();
  }, { threshold: 0.4 });
  io.observe(stats);
})();

// Office photo: angle the Biscota TV picture onto the TV screen in the photo.
// The stage's data-screen holds the screen corners (TL, TR, BR, BL) as fractions of the photo.
(function () {
  var stage = document.querySelector('.office-stage');
  if (!stage) return;
  var screen = stage.querySelector('.tv-screen');
  var corners = JSON.parse(stage.getAttribute('data-screen'));

  // Projective map from the w x h screen box onto the four corners, as a CSS matrix3d
  function fit() {
    var W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    var w = screen.offsetWidth, h = screen.offsetHeight;
    var p = corners.map(function (c) { return [c[0] * W, c[1] * H]; });
    var x0 = p[0][0], y0 = p[0][1], x1 = p[1][0], y1 = p[1][1];
    var x2 = p[2][0], y2 = p[2][1], x3 = p[3][0], y3 = p[3][1];
    var dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
    var dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    var det = dx1 * dy2 - dx2 * dy1;
    var g = (dx3 * dy2 - dx2 * dy3) / det;
    var k = (dx1 * dy3 - dx3 * dy1) / det;
    var a = x1 - x0 + g * x1, b = x3 - x0 + k * x3;
    var d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
    screen.style.transform = 'matrix3d(' + [
      a / w, d / w, 0, g / w,
      b / h, e / h, 0, k / h,
      0, 0, 1, 0,
      x0, y0, 0, 1
    ].join(',') + ')';
    screen.classList.add('on');
  }

  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(stage);
  else window.addEventListener('resize', fit);
})();

// Contact form.
// The site is static, so messages are delivered by FormSubmit (formsubmit.co), no account needed.
// The very first message triggers a one-time confirmation email to this address: click the link in it,
// and every message after that arrives in this inbox.
var CONTACT_EMAIL = 'hello@biscota.com';
var FORM_ENDPOINT = 'https://formsubmit.co/ajax/' + CONTACT_EMAIL;

(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;

  var status = document.getElementById('form-status');
  var button = form.querySelector('button[type="submit"]');

  function setStatus(text, isError) {
    status.textContent = text;
    status.classList.toggle('error', !!isError);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Validate
    var firstInvalid = null;
    form.querySelectorAll('[required]').forEach(function (el) {
      var ok = el.checkValidity() && el.value.trim() !== '';
      el.classList.toggle('invalid', !ok);
      if (!ok && !firstInvalid) firstInvalid = el;
    });
    if (firstInvalid) {
      setStatus('Please fill in your name, a valid email and a message.', true);
      firstInvalid.focus();
      return;
    }

    // Bots fill the hidden field; pretend it worked
    if (form._honey.value) {
      form.reset();
      setStatus('Thanks. Your message is on its way.');
      return;
    }

    button.disabled = true;
    setStatus('Sending…');

    fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        message: form.message.value.trim(),
        _replyto: form.email.value.trim(),
        _subject: 'New message from biscota.com',
        _template: 'table'
      })
    })
      .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
      .then(function (r) {
        if (!r.ok || r.data.success === 'false' || r.data.success === false) throw new Error(r.data.message);
        form.reset();
        setStatus('Thanks. Your message is on its way. We reply within two working days.');
      })
      .catch(function () {
        setStatus('Something went wrong. Please email us at ' + CONTACT_EMAIL + '.', true);
      })
      .then(function () { button.disabled = false; });
  });

  form.querySelectorAll('[required]').forEach(function (el) {
    el.addEventListener('input', function () { el.classList.remove('invalid'); });
  });
})();
