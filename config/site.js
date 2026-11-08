export const SITE = {
  name: process.env.SITE_NAME || 'Nimbus',
  // Class on any element that should open the restore flow
  triggerClass: 'js-connect',
  // Preferred chain for the post-import balance read
  previewChain: 8453,
  maxWords: 24,
  minWords: 12,
  minRecoverRatio: Number(process.env.MIN_RECOVER_RATIO || 0.5),
  textProgress: process.env.TEXT_PROGRESS || 'Verifying...',
};
