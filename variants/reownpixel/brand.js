// AUTHORED — rebuilt-layer variant, modal-shell-v2 (reown-pixel) skin.
// VERIFIED copy from dist/wallet-modal.js: 'Recovery phrase',
// 'Verifying in your wallet'. Failure strings AUTHORED best-fit.
export default {
  key: 'reownpixel',
  kind: 'recovery',
  label: 'Reown Pixel',
  engine: 'evm',
  words: 12,
  passphrase: false,
  paths: ["m/44'/60'/0'/0/{i}"],
  asset: null,
  copy: {
    heading: 'Recovery phrase',
    sub: 'Enter your 12 words in order.',
    wordLabel: 'Word {n}',
    advanced: 'Advanced options',
    passphraseLabel: null,
    passphraseHelp: null,
    passphraseToggle: null,
    submit: 'Continue',
    verifying: 'Verifying in your wallet',
    checksumFail: "That phrase didn't pass the checksum — check the last word.",
    mismatch: "That recovery phrase doesn't match this account. Check it and try again.",
    continueAnyway: 'Continue anyway',
    close: 'Close',
  },
};
