(() => {
  'use strict';
  const form = document.getElementById('aq-ftr-news-form');
  if (!form) return;
  const email = document.getElementById('aq-ftr-email');
  const button = form.querySelector('button');
  const status = form.querySelector('[data-news-status]');
  const report = (message, result) => {
    status.textContent = message;
    status.dataset.result = result;
  };
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity()) return;
    const address = email.value.trim();
    const client = window.aqeeqSupabase;
    if (!client?.rpc) {
      report('تعذّر الاتصال الآن. حاول مرة أخرى بعد قليل.', 'error');
      return;
    }
    button.disabled = true;
    form.setAttribute('aria-busy', 'true');
    report('جارٍ تسجيل الاشتراك…', 'pending');
    try {
      const {data, error} = await client.rpc('subscribe_newsletter', {p_email: address, p_source: 'home-footer'});
      if (!error && data === 'ok') {
        form.reset();
        report('تم تسجيل بريدك في نشرة عقيق.', 'ok');
      } else if (!error && data === 'invalid') {
        report('أدخل بريدًا إلكترونيًا صحيحًا.', 'error');
        email.focus();
      } else {
        report('لم يكتمل الاشتراك. حاول مرة أخرى.', 'error');
      }
    } catch {
      report('لم يكتمل الاشتراك. حاول مرة أخرى.', 'error');
    } finally {
      button.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });
  form.hidden = false;
})();
