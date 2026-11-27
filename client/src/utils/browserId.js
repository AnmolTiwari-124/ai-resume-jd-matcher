// client/src/utils/browserId.js
/**
 * Generate or retrieve a cryptographically random UUID (v4) for this browser.
 * Stored in localStorage under 'browserId'.
 * Note: This is a lightweight browser identifier for report ownership, NOT secure authentication.
 */
export function generateBrowserId() {
  let id = localStorage.getItem('browserId');
  if (!id) {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      id = crypto.randomUUID();
    } else {
      id = ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, (c) =>
        (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)
      );
    }
    localStorage.setItem('browserId', id);
  }
  return id;
}

export function getBrowserId() {
  return generateBrowserId();
}
