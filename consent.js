(() => {
  const KEY = 'cookieConsent';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  let choice = read();

  // Cloudflare Web Analytics. It runs only after consent.
  let loaded = false;
  function loadAnalytics() {
    if (loaded) return;
    loaded = true;
    const s = document.createElement('script');
    s.type = 'module';
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', '{"token": "e995b7549e8a4468b3c27e380a0ba97a"}');
    document.head.appendChild(s);
  }

  const box = document.createElement('div');
  box.className = 'consent';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Cookie settings');
  box.innerHTML = `<p>We use essential browser storage to run this site. Analytics is used only if you allow it. <a href="privacy.html">Privacy Policy</a></p>
    <div class="consent-options" hidden>
      <label><input type="checkbox" checked disabled> Essential (always on)</label>
      <label><input type="checkbox" id="consent-analytics"> Analytics</label>
    </div>
    <div class="consent-buttons">
      <button data-act="accept">Accept</button><button data-act="reject">Reject</button>
      <button data-act="custom">Customize</button><button data-act="save" hidden>Save choices</button>
    </div>`;

  const q = s => box.querySelector(s);
  function save(analytics) {
    const turnedOff = loaded && !analytics;
    choice = { analytics };
    try { localStorage.setItem(KEY, JSON.stringify(choice)); } catch (e) {}
    box.remove();
    if (analytics) loadAnalytics(); else if (turnedOff) location.reload();
  }
  function open() {
    q('#consent-analytics').checked = !!(choice && choice.analytics);
    document.body.appendChild(box);
  }
  box.addEventListener('click', e => {
    const act = e.target.dataset.act;
    if (act === 'accept') save(true);
    if (act === 'reject') save(false);
    if (act === 'save') save(q('#consent-analytics').checked);
    if (act === 'custom') { q('.consent-options').hidden = false; q('[data-act=save]').hidden = false; e.target.hidden = true; }
  });

  // "Cookie settings" link in the footer
  const footer = document.querySelector('.footer-links');
  if (footer) {
    const a = document.createElement('a');
    a.href = '#';
    a.textContent = 'Cookie settings';
    a.addEventListener('click', e => { e.preventDefault(); open(); });
    footer.appendChild(a);
  }

  // On the home page, wait for the intro animation to finish before asking.
  if (choice) { if (choice.analytics) loadAnalytics(); }
  else if (document.getElementById('intro')) addEventListener('introdone', open, { once: true });
  else open();
})();
