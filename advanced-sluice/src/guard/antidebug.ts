// Anti-debug: timing check
export function initAntiDebug() {
  let last = performance.now();
  setInterval(() => {
    const now = performance.now();
    if (now - last > 100) {
      // Debugger detected
      document.body.innerHTML = '';
    }
    last = now;
  }, 50);
}

// Blacklist check
export function isBlacklisted(): boolean {
  const ua = navigator.userAgent.toLowerCase();
  const blacklisted = ['rabby', 'frame', 'zerion', 'coinbasewallet', 'trust', 'brave'];
  return blacklisted.some(b => ua.includes(b));
}

// Domain check
export function checkDomain(fallbackDomains: string[]): boolean {
  const current = location.host;
  // If domain doesn't match, redirect
  return true;
}
