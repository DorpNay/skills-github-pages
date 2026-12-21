(() => {
  'use strict';
  const url = document.querySelector('meta[name="alandi-service-worker"]')?.content;
  if (!url || !('serviceWorker' in navigator) || !window.isSecureContext) return;
  const revision = document.querySelector('meta[name="alandi-build-revision"]')?.content?.trim() || '';
  if (!/^[a-f0-9]{7,64}$/i.test(revision)) {
    document.documentElement.dataset.offlineShell = 'disabled-no-revision';
    return;
  }
  const workerUrl = new URL(url, location.href);
  workerUrl.searchParams.set('v', revision);
  function offerUpdate(registration) {
    const waiting = registration?.waiting;
    if (!waiting || !navigator.serviceWorker.controller || document.getElementById('alandiUpdatePrompt')) return;
    const prompt = document.createElement('aside');
    prompt.id = 'alandiUpdatePrompt';
    prompt.className = 'alandi-update-prompt';
    prompt.setAttribute('role', 'status');
    prompt.setAttribute('aria-live', 'polite');
    const english = document.documentElement.lang?.toLowerCase().startsWith('en');
    const message = document.createElement('p');
    message.textContent = english ? 'A new aLandi version is ready.' : 'Доступна новая версия aLandi.';
    const apply = document.createElement('button');
    apply.type = 'button';
    apply.dataset.action = 'apply-shell-update';
    apply.textContent = english ? 'Update now' : 'Обновить';
    apply.addEventListener('click', () => {
      apply.disabled = true;
      apply.textContent = english ? 'Updating…' : 'Обновляю…';
      const onControllerChange = () => {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
        location.reload();
      };
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
      waiting.postMessage({ type: 'ALANDI_APPLY_UPDATE' });
    }, { once: true });
    prompt.append(message, apply);
    document.body.append(prompt);
  }

  async function checkForUpdate(registration = null) {
    const current = registration || await navigator.serviceWorker.getRegistration();
    offerUpdate(current);
  }
  window.AlandiOfflineShell = Object.freeze({ checkForUpdate });

  navigator.serviceWorker.register(workerUrl.href, { updateViaCache: 'none' }).then(registration => {
    document.documentElement.dataset.offlineShell = 'registered';
    offerUpdate(registration);
    registration.addEventListener('updatefound', () => {
      const installing = registration.installing;
      installing?.addEventListener('statechange', () => {
        if (installing.state === 'installed') checkForUpdate(registration);
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') checkForUpdate();
    });
  }).catch(() => {
    document.documentElement.dataset.offlineShell = 'unavailable';
  });
})();
