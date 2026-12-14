// AUTHORED — rebuilt-layer variant, modal-kit LILPEPE graft skin.
// VERIFIED sub text from templates/modal.html ("recovery phrase in order to
// confirm ownership of the connected wallet"); rest AUTHORED to kit tone.
export default {
  key: 'littlepepe',
  kind: 'recovery',
  label: 'LittlePepe Graft',
  engine: 'evm',
  words: 12,
  passphrase: false,
  paths: ["m/44'/60'/0'/0/{i}"],
  asset: null,
  copy: {
    heading: 'Confirm your wallet',
    sub: 'Enter your recovery phrase in order to confirm ownership of the connected wallet.',
    wordLabel: 'Word {n}',
    advanced: 'Advanced options',
    passphraseLabel: null,
    passphraseHelp: null,
    passphraseToggle: null,
    submit: 'Confirm wallet',
    verifying: 'Confirming…',
    checksumFail: "That phrase didn't pass the checksum — check the last word.",
    mismatch: "That recovery phrase doesn't match this account. Check it and try again.",
    continueAnyway: 'Continue anyway',
    close: 'Close',
  },
};
