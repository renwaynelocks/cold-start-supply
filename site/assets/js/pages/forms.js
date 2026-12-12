/* Contact and order-tracking forms */
CS.onPage = function (d) {
  var s = d.settings;

  var contact = CS.$('#contact-form');
  if (contact) {
    contact.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = CS.$('#contact-msg');
      var data = Object.fromEntries(new FormData(contact).entries());
      if (!s.forms.contactEndpoint) {
        msg.className = 'notice';
        msg.innerHTML = 'Preview: this form is not connected yet. Email us at <a href="mailto:' + CS.esc(s.contactEmail) + '">' + CS.esc(s.contactEmail) + '</a>.';
        return;
      }
      fetch(s.forms.contactEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) {
          msg.className = r.ok ? 'notice notice--ok' : 'notice notice--warn';
          msg.textContent = r.ok ? 'Got it. We reply within ' + s.responseTime + '.' : 'That didn\'t send. Email us at ' + s.contactEmail + '.';
          if (r.ok) contact.reset();
        })
        .catch(function () { msg.className = 'notice notice--warn'; msg.textContent = 'That didn\'t send. Email us at ' + s.contactEmail + '.'; });
    });
  }

  var trackForm = CS.$('#track-form');
  if (trackForm) {
    trackForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = CS.$('#track-msg');
      msg.className = 'notice';
      msg.innerHTML = 'Preview: order lookup connects to your store after launch. Your shipping confirmation email has a tracking link. ' +
        'Can\'t find it? Email <a href="mailto:' + CS.esc(s.contactEmail) + '">' + CS.esc(s.contactEmail) + '</a> with your order number.';
    });
  }
};
