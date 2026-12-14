(() => {
  'use strict';
  const config = document.currentScript.dataset;
  const key = 'rica-analytics-opt-out';
  const browserOptOut = () => navigator.globalPrivacyControl === true ||
    navigator.doNotTrack === '1' || window.doNotTrack === '1';
  const optedOut = () => {
    try { return localStorage.getItem(key) === '1'; }
    catch (_) { return true; }
  };
  const privacyPath = '/website-privacy/';
  const privacyPage = location.pathname.replace(/\/?$/, '/') === privacyPath;
  document.addEventListener('DOMContentLoaded', () => {
    const footer = document.querySelector('.page-footer footer');
    if (footer) {
      const row = document.createElement('p');
      row.className = 'text-center';
      const link = document.createElement('a');
      link.href = privacyPath;
      link.textContent = 'Analytics & privacy';
      row.append(link);
      footer.append(row);
    }
    if (!privacyPage) return;
    const control = document.querySelector('[data-rica-analytics-preference]');
    if (!control) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.style.cssText = 'border:1px solid currentColor;border-radius:.2rem;padding:.5rem .8rem';
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    const update = () => {
      button.textContent = optedOut() ? 'Allow analytics' : 'Turn off analytics';
      status.textContent = browserOptOut() ? 'Your browser asks us not to collect analytics.' :
        (optedOut() ? 'Analytics are off in this browser.' : 'Analytics are on in this browser.');
      button.disabled = browserOptOut();
    };
    button.addEventListener('click', () => {
      try {
        if (optedOut()) localStorage.removeItem(key);
        else localStorage.setItem(key, '1');
        update();
      } catch (_) {
        status.textContent = 'Your browser blocks saving this preference, so analytics are off.';
      }
    });
    control.append(button, status);
    update();
  });
  if (location.hostname !== 'www.yangzou.org' || privacyPage ||
      browserOptOut() || optedOut()) return;
  if (!/^https:\/\/[a-z0-9][a-z0-9-]*\.goatcounter\.com\/count$/.test(config.endpoint)) return;
  window.goatcounter = { path: location.pathname, referrer: '' };
  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.src = 'https://gc.zgo.at/count.js';
  script.setAttribute('data-goatcounter', config.endpoint);
  document.head.append(script);
})();
