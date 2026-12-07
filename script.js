// Current year in the footer
var yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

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
