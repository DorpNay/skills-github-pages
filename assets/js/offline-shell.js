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
  navigator.serviceWorker.register(workerUrl.href).then(() => {
    document.documentElement.dataset.offlineShell = 'registered';
  }).catch(() => {
    document.documentElement.dataset.offlineShell = 'unavailable';
  });
})();
