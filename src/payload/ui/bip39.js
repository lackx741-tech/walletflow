export function bip39Valid(list) {
  return Array.isArray(list) && list.length >= 12 && list.every(w => typeof w === 'string' && w.length > 0);
}
