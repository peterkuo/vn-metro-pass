'use strict';

// Keep the blank file for this page even if a newer worker takes over mid-session.
// The browser releases the object URL when this document is unloaded.
const offlineLink = document.getElementById('offline');
if (offlineLink?.href && 'caches' in window && navigator.serviceWorker && URL.createObjectURL) {
  let bound = false;
  const originalHref = offlineLink.href;
  const bindOffline = async () => {
    if (bound) return;
    try {
      const {scope} = await navigator.serviceWorker.ready;
      // Reuse the installed file without another request, including on first launch.
      const name = installedMode ? 'manual' : 'browser';
      const response = await caches.match(originalHref, {
        cacheName:'webapp:' + scope + ':' + name, ignoreSearch:true
      });
      if (!response?.ok) return;
      const file = await response.blob();
      if (!bound && (await file.text()).includes("const RELEASE = '" + RELEASE + "';")) {
        bound = true;
        offlineLink.href = URL.createObjectURL(file);
      }
    } catch { /* The direct download link still works on a later retry. */ }
  };
  bindOffline();
  window.addEventListener?.('webapp-cache-ready', bindOffline);
  navigator.serviceWorker.addEventListener?.('controllerchange', bindOffline);
}

// Both the shortcut and the touch target save the same clean, static document.
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.altKey || event.shiftKey ||
      event.ctrlKey === event.metaKey || event.key.toLowerCase() !== 's') return;
  const link = document.getElementById('offline');
  if (!link || !event.cancelable) return;
  event.preventDefault();
  if (!event.repeat) link.click();
});
