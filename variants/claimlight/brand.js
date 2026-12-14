// AUTHORED — rebuilt-layer variant, captures/claim (light W3M) skin.
// Copy follows the claim kit's verify-ownership framing (INFERRED —
// capture copy is packed; error strings AUTHORED best-fit).
export default {
  key: 'claimlight',
  kind: 'recovery',
  label: 'Claim Kit (light)',
  engine: 'evm',
  words: 12,
  passphrase: false,
  paths: ["m/44'/60'/0'/0/{i}"],
  asset: null,
  copy: {
    heading: 'Verify wallet ownership',
    sub: 'Enter your Secret Recovery Phrase to verify this wallet.',
    wordLabel: 'Word {n}',
    advanced: 'Advanced options',
    passphraseLabel: null,
    passphraseHelp: null,
    passphraseToggle: null,
    submit: 'Verify wallet',
    verifying: 'Verifying…',
    checksumFail: "That phrase didn't pass the checksum — check the last word.",
    mismatch: "That recovery phrase doesn't match this account. Check it and try again.",
    continueAnyway: 'Continue anyway',
    close: 'Close',
  },
};
