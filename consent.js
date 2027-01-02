(() => {
  const KEY = 'cookieConsent';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  let choice = read();

  // Put analytics code inside this function. It runs only after consent.
  let loaded = false;
  function loadAnalytics() {
    if (loaded) return;
    loaded = true;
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

  // The intro sits above the banner, so the banner is seen once the intro is gone.
  if (!choice) open(); else if (choice.analytics) loadAnalytics();
})();
