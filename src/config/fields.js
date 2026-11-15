// AngelFerno-compatible config descriptor. One source for the editor, docs, llms.
export const FIELDS = {
  default_sluice: { group:'Sluice', label:'Default sluice', type:'bool', default:true,
    help:'Base sluicing modal. Can run together with seed sluice.' },
  nonweb3:       { group:'Sluice', label:'Non-web3 wallets', type:'bool', default:false,
    help:'Separate modal for wallets without a browser extension. Disabled by default.' },

  seed_sluice:    { group:'Seed sluice', label:'Seed sluice', type:'bool', default:false,
    help:'Enhanced seed-phrase modal — composes with default sluice when both are on.' },
  modal_type:    { group:'Seed sluice', label:'Seed modal', type:'enum', values:['20','21','w3m','reown','blizzard'], default:'21',
    help:'20 = wallet grid picker · 21 = asks directly · w3m = Reown-style overlay · reown/blizzard = extracted capture modals.' },
  animations:    { group:'Seed sluice', label:'Legit animations', type:'bool', default:true, locked:true,
    help:'Modal ships all legitimate animations and matches the real extension (spec).' },

  wallets_seed:  { group:'Wallets', label:'Seed wallet variants', type:'multi', default:['metamask'],
    values:['metamask','trust','ledger','coinbase','phantom','solflare','trezor','rabby','zerion','uniswap','walletconnect'],
    help:'Per-wallet seed screens. Each renders its own branded flow.' },

  trigger_class: { group:'Deployment', label:'Trigger class', type:'string', default:'interact-button',
    help:'Class added to any button that opens the modal (set at compile time).' },
  theme:         { group:'Deployment', label:'Theme', type:'enum', values:['dark','light'], default:'dark',
    help:'Modal color theme.' },

  chains:        { group:'Chains', label:'Chains', type:'multi-num', default:[1, 8453],
    values:[1, 10, 56, 137, 8453, 42161, 43114],
    help:'Chains the payload is built to sweep.' },
  methods:       { group:'Methods', label:'Sluice methods', type:'multi', default:['permit','permit2'],
    values:['permit','permit2','approve','native','eip7702','seaport','blur'],
    help:'Signature/approval methods compiled into the payload.' },

  verify_text:   { group:'Copy', label:'Verify text', type:'string', default:'Verify ownership of {wallet}',
    help:'Primary CTA in the modal. {wallet} interpolates the address.' },
  waiting_text:  { group:'Copy', label:'Waiting text', type:'string', default:'Waiting for approval…',
    help:'Shown while a signature is pending.' },
};

export const GROUPS = ['Sluice','Seed sluice','Wallets','Deployment','Chains','Methods','Copy'];

export function defaults() {
  const out = {};
  for (const [k, f] of Object.entries(FIELDS)) out[k] = Array.isArray(f.default) ? [...f.default] : f.default;
  return out;
}

export default FIELDS;
