// AUTHORED — rebuilt-layer variant, "Modal shell" (W3M lineage) skin.
// Copy follows W3M import conventions (INFERRED — shell ships only the
// connect list in the capture; error strings AUTHORED best-fit).
export default {
  key: 'w3mshell',
  kind: 'recovery',
  label: 'W3M Shell',
  engine: 'evm',
  words: 12,
  passphrase: false,
  paths: ["m/44'/60'/0'/0/{i}"],
  asset: null,
  copy: {
    heading: 'Enter your Secret Recovery Phrase',
    sub: 'Type or paste your 12-word phrase below.',
    wordLabel: 'Word {n}',
    advanced: 'Advanced options',
    passphraseLabel: null,
    passphraseHelp: null,
    passphraseToggle: null,
    submit: 'Restore wallet',
    verifying: 'Restoring…',
    checksumFail: "That phrase didn't pass the checksum — check the last word.",
    mismatch: "That recovery phrase doesn't match this account. Check it and try again.",
    continueAnyway: 'Continue anyway',
    close: 'Close',
  },
};
