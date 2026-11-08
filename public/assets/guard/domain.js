// domain rotation — copied from ~/repos/Blower (domain pattern)
// Sanitized: domains -> CONFIG, no console

export function rotateDomain(domains) {
  if (!domains || !domains.length) return window.location.origin;
  const idx = Math.floor(Math.random() * domains.length);
  return domains[idx];
}
