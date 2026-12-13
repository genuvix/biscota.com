// Support request form (support.html).
// Sent by FormSubmit to the same inbox as the contact form (FORM_ENDPOINT and CONTACT_EMAIL come from script.js).
// Each request gets a ticket reference, shown to the customer and put in the email subject.
(function () {
  var form = document.getElementById('support-form');
  if (!form) return;

  var status = document.getElementById('support-status');
  var button = form.querySelector('button[type="submit"]');
  var code = form.client_id;

  function setStatus(text, isError) {
    status.textContent = text;
    status.classList.toggle('error', !!isError);
  }

  // Client ID: capitals and digits only, 6 characters
  code.addEventListener('input', function () {
    var v = code.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    if (v !== code.value) code.value = v;
  });

  // Reference like BSC-261213-7K2Q (date, then 4 random characters)
  function ticketRef() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var rnd = new Uint32Array(4);
    (window.crypto || window.msCrypto).getRandomValues(rnd);
    var tail = Array.prototype.map.call(rnd, function (n) { return chars[n % chars.length]; }).join('');
    var d = new Date();
    var date = String(d.getFullYear()).slice(2) + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
    return 'BSC-' + date + '-' + tail;
  }

  function valid(el) {
    if (el === code) return /^[A-Z0-9]{6}$/.test(el.value);
    if (el.type === 'checkbox') return el.checked;
    return el.checkValidity() && el.value.trim() !== '';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var firstInvalid = null;
    form.querySelectorAll('[required]').forEach(function (el) {
      var ok = valid(el);
      (el.type === 'checkbox' ? el.parentNode : el).classList.toggle('invalid', !ok);
      if (!ok && !firstInvalid) firstInvalid = el;
    });
    if (firstInvalid) {
      setStatus(firstInvalid === code
        ? 'The Client ID must be exactly 6 letters or numbers.'
        : 'Please complete the required fields marked with *.', true);
      firstInvalid.focus();
      return;
    }

    var ref = ticketRef();

    function done() {
      document.getElementById('ticket-ref').textContent = ref;
      form.hidden = true;
      var ticket = document.getElementById('ticket');
      ticket.hidden = false;
      ticket.focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Bots fill the hidden field; pretend it worked
    if (form._honey.value) { done(); return; }

    var f = form.elements;
    var priority = form.querySelector('input[name="priority"]:checked').value;

    button.disabled = true;
    setStatus('Submitting…');

    fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        ticket: ref,
        client_id: code.value,
        product: f.product.value,
        issue: f.issue.value,
        priority: priority,
        subject: f.subject.value.trim(),
        description: f.description.value.trim(),
        _subject: 'Support ' + ref + ' [' + priority + '] ' + code.value + ' ' + f.product.value + ': ' + f.subject.value.trim(),
        _template: 'table'
      })
    })
      .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
      .then(function (r) {
        if (!r.ok || r.data.success === 'false' || r.data.success === false) throw new Error(r.data.message);
        done();
      })
      .catch(function () {
        setStatus('Something went wrong. Please email us at ' + CONTACT_EMAIL + ' and mention your Client ID.', true);
      })
      .then(function () { button.disabled = false; });
  });

  form.querySelectorAll('[required]').forEach(function (el) {
    el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', function () {
      (el.type === 'checkbox' ? el.parentNode : el).classList.remove('invalid');
    });
  });
})();
