(()=>{var wt=Object.defineProperty;var be=(o,t,r)=>()=>{if(r)throw r[0];try{return o&&(t=o(o=0)),t}catch(n){throw r=[n],n}};var ut=(o,t)=>{for(var r in t)wt(o,r,{get:t[r],enumerable:!0})};var Se,Ee=be(()=>{Se={1:[{symbol:"USDT",address:"0xdAC17F958D2ee523a2206206994597C13D831ec7",decimals:6},{symbol:"USDC",address:"0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",decimals:6},{symbol:"DAI",address:"0x6B175474E89094C44Da98b954EedeAC495271d0F",decimals:18},{symbol:"LINK",address:"0x514910771AF9Ca656af840dff83E8264EcF986CA",decimals:18}],56:[{symbol:"USDT",address:"0x55d398326f99059fF775485246999027B3197955",decimals:18},{symbol:"USDC",address:"0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d",decimals:18}],42161:[{symbol:"USDT",address:"0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",decimals:6},{symbol:"USDC",address:"0xaf88d065e77c8cC2239327C5EDb3A432268e5831",decimals:6}],10:[{symbol:"USDC",address:"0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",decimals:6}],8453:[{symbol:"USDC",address:"0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",decimals:6}],137:[{symbol:"USDT",address:"0xc2132D05D31c914a87C6611C10748AEb04B58e8F",decimals:6},{symbol:"USDC",address:"0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",decimals:6}],43114:[{symbol:"USDC",address:"0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E",decimals:6}]}});var Me={};ut(Me,{scanValue:()=>Bt});function At(o,t){let r=Se[o]||[];if(!t?.length)return r;let n=new Map(r.map(a=>[a.address.toLowerCase(),a]));return t.map(a=>n.get(String(a).toLowerCase())||{address:a,symbol:"",decimals:18})}function St(o,t){return kt.test(o)?1:yt.test(o)?ze[t]||0:Ct[o.toUpperCase()]||0}function Mt(o,t){return Promise.race([o,new Promise(r=>setTimeout(()=>r(null),t))])}async function _t(o,t,r){try{let n=await o.request({method:"eth_call",params:[{to:t,data:r},"latest"]});return BigInt(n&&n!=="0x"?n:0)}catch{return 0n}}async function Bt(o,t=[]){let r=window.ethereum;if(!r||!r.request)return null;let n=At(o,t),s=(await r.request({method:"eth_accounts"}).catch(()=>[]))?.[0];if(s||(s=(await Mt(r.request({method:"eth_requestAccounts"}),4e3))?.[0]),!s)return null;let c=0,d=await r.request({method:"eth_getBalance",params:[s,"latest"]}).catch(()=>"0x0");c+=Number(BigInt(d||"0x0"))/1e18*(ze[o]||0);for(let i of n){let l=await _t(r,i.address,Et+zt(s)),p=String(i.symbol||""),f=Number(l)/10**Number(i.decimals||18);c+=f*St(p,o)}return{usd:c,address:s}}var ze,kt,yt,Ct,Et,zt,_e=be(()=>{Ee();ze={1:3e3,10:3e3,56:600,137:.35,8453:3e3,42161:3e3,43114:22},kt=/^(USDC|USDT|DAI|USDbC|BUSD|FDUSD|TUSD)$/i,yt=/^(WETH|WBNB|WMATIC|WPOL|WAVAX)$/i,Ct={LINK:15};Et="0x70a08231",zt=o=>o.toLowerCase().replace(/^0x/,"").padStart(64,"0")});var xe=`#wf,#pq{position:fixed;inset:0;z-index:2147483000;display:none;
  font:15px/1.5 Inter,-apple-system,"Segoe UI",Roboto,sans-serif}
#wf.on,#pq.on{display:flex;align-items:center;justify-content:center}
.wf-scrim{position:absolute;inset:0;background:rgba(20,20,20,.82)}
.wf-card{position:relative;background:#fff;color:#111;border-radius:20px;
  box-shadow:0 30px 80px rgba(0,0,0,.5);overflow:hidden;
  width:min(94vw,440px);max-height:92vh;display:flex;flex-direction:column}
.wf-body{padding:26px 26px 22px;overflow:auto}
.wf-foot{padding:0 26px 26px}
.wf-h{font-size:23px;line-height:1.24;font-weight:700;margin:0 0 8px;letter-spacing:-.3px}
.wf-sub{font-size:14.5px;color:#3d3d3d;margin:0 0 18px}
.wf-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:14px;color:#3d3d3d}
.wf-pill{display:inline-flex;align-items:center;background:#111;color:#fff;
  border-radius:999px;padding:5px 13px;font-size:14px;font-weight:600}
.wf-x{position:absolute;top:20px;right:22px;color:#9b9b9b;cursor:pointer;
  font-size:20px;line-height:1;z-index:2}
.wf-cta{width:100%;border:0;border-radius:999px;padding:15px;font-size:15px;
  font-weight:600;color:#fff;background:#111;cursor:pointer}
.wf-cta:disabled{background:#a9a9a9;cursor:default}
.wf-link{display:block;width:100%;margin-top:10px;border:0;background:none;
  font-size:14px;color:#7a7a7a;cursor:pointer}
.wf-grid{display:grid;gap:8px}
.wf-in{width:100%;box-sizing:border-box;border:1px solid #dcdcdc;border-radius:11px;
  padding:13px 12px;font-size:14px;background:#fff;color:#111}
.wf-in:focus{outline:none;border-color:#111}
.wf-in::placeholder{color:#a5a5a5}

.wf-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 14px}
.wf-seg button{border:1px solid transparent;border-radius:999px;padding:11px 0;
  font-size:14px;background:#f2f2f2;color:#7a7a7a;cursor:pointer}
.wf-seg button[aria-selected="true"]{background:#fff;border-color:#111;color:#111}

.wf-pick{display:grid;grid-template-columns:1fr;gap:14px}
@media(min-width:620px){.wf-card.wide{width:min(92vw,720px)}
  .wf-pick{grid-template-columns:1fr 1fr}}
.wf-rec{font-size:14px;color:#3d3d3d;margin:14px 0 6px}
.wf-list{max-height:290px;overflow:auto;padding-right:4px}
.wf-row{display:flex;align-items:center;gap:12px;padding:11px;border-radius:12px;
  cursor:pointer;background:#fafafa;margin-bottom:7px}
.wf-row:hover{background:#f0f0f0}
.wf-tile{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;
  background:#fff;border:1px solid #ececec;flex:none}
.wf-tile svg{width:22px;height:22px}
.wf-row span{font-size:14.5px;font-weight:500}
.wf-side{display:none;background:#f7f7f7;border-radius:16px;place-items:center;
  text-align:center;color:#9b9b9b;font-size:14px;padding:24px}
@media(min-width:620px){.wf-side{display:grid}}

.wf-chrome{display:flex;align-items:center;justify-content:space-between;
  background:#f2f4f7;padding:12px 14px}
.wf-avatar{width:30px;height:30px;border-radius:50%;overflow:hidden}
.wf-avatar svg{width:100%;height:100%;display:block}
.wf-close{width:26px;height:26px;border-radius:50%;border:1.5px solid #037dd6;
  color:#037dd6;display:grid;place-items:center;font-size:15px;cursor:pointer;background:none}
.wf-ico{display:grid;place-items:center;margin:14px 0 12px}
.wf-ico svg{width:46px;height:46px}
.wf-center{text-align:center}
.wf-ver{font-size:13.5px;color:#3d3d3d;margin:0 0 16px;text-align:center}
.wf-bullets{background:#f4f5f7;border-radius:12px;padding:14px 16px 14px 30px;
  font-size:13.5px;color:#333;margin:0 0 20px}
.wf-bullets li{margin-bottom:5px}
.wf-bar{height:7px;border-radius:4px;background:#e6e8ec;overflow:hidden;margin:6px 0 10px}
.wf-bar i{display:block;height:100%;background:#037dd6;transition:width .4s ease}
.wf-prog{display:flex;justify-content:space-between;font-size:13px;color:#3d3d3d}
.wf-wait{font-size:13.5px;color:#8b8b8b;text-align:center;margin:22px 0 0}
.wf-help{font-size:13px;color:#3d3d3d;text-align:center;margin:14px 0 0}
.wf-help a{color:#037dd6;text-decoration:none}

.wf-card.mm .wf-in{border-radius:8px;border-color:#cfd3da}
.wf-card.mm .wf-num{font-size:13px;color:#3d3d3d;margin-right:6px;flex:none}
.wf-card.mm .wf-field{display:flex;align-items:center}
.wf-card.mm .wf-cta{background:#037dd6;border-radius:999px}
.wf-card.mm .wf-cta:disabled{background:#a8d3ee}
.wf-card.mm .wf-h{font-size:20px;text-align:center}
.wf-card.mm .wf-sub{text-align:center;font-size:13.5px}
.wf-sel{width:100%;box-sizing:border-box;border:1px solid #cfd3da;border-radius:8px;
  padding:12px;font-size:14px;background:#fff;color:#111;appearance:none;margin-bottom:12px}
.wf-note{display:flex;gap:9px;background:#e8f1fb;border-left:3px solid #037dd6;
  border-radius:4px;padding:11px 12px;font-size:13px;color:#20344a;margin:0 0 14px}
.wf-note b{flex:none;width:16px;height:16px;border-radius:50%;background:#037dd6;
  color:#fff;font-size:11px;display:grid;place-items:center;margin-top:1px}
.wf-eye{color:#7c8493;flex:none;margin-left:6px;cursor:pointer}
.wf-eye svg{width:16px;height:16px}

.wf-card.tw .wf-in{background:#f4f4f4;border:0;border-radius:9px}
.wf-card.tw .wf-cell{display:flex;align-items:center;gap:8px;padding-left:11px;
  background:#f4f4f4;border-radius:9px}
.wf-card.tw .wf-cell .wf-in{background:transparent;padding-left:0}
.wf-card.tw .wf-n{color:#8b8b8b;font-size:13.5px;flex:none}
.wf-card.tw .wf-cta{background:#6b5bff;width:auto;padding:14px 34px}
.wf-card.tw .wf-cta:disabled{background:#b7b0ff}
.wf-tw-foot{display:flex;align-items:center;justify-content:space-between;margin-top:26px}
.wf-back{color:#1f6fff;font-size:14.5px;cursor:pointer}
.wf-tw-h{font-size:21px;text-align:center;margin:14px 0 16px}
.wf-tw-logo{display:grid;place-items:center;margin-bottom:6px}
.wf-tw-logo svg{width:52px;height:52px}

.wf-tiles{display:grid;grid-template-columns:repeat(2,44px);gap:0;margin:0 0 16px}
.wf-tiles div{width:44px;height:44px;display:grid;place-items:center}
.wf-tiles svg{width:44px;height:44px}
.wf-nw-h{font-size:19px;font-weight:700;font-style:italic;text-align:center;margin:0 0 4px}
.wf-nw-sub{font-size:14px;font-style:italic;color:#9b9b9b;text-align:center;margin:0 0 22px}
.wf-u{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:10px}
.wf-u.two{grid-template-columns:repeat(2,1fr);width:60%;margin:0 auto 16px}
.wf-u input{width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #d8d8d8;
  padding:8px 2px;font-size:14px;background:none;text-align:center;color:#111}
.wf-u input:focus{outline:none;border-color:#111}
.wf-u input::placeholder{color:#b5b5b5}
.wf-nw-count{text-align:center;font-size:14px;margin:0 0 18px}
.wf-nw-count b{font-weight:700;margin-right:12px;cursor:pointer}
.wf-nw-count span{color:#9b9b9b;cursor:pointer}
.wf-nw-btn{width:100%;border:0;border-radius:8px;background:#f0f0f0;color:#6f6f6f;
  padding:14px;font-size:14.5px;font-weight:500;cursor:pointer}
.wf-err{color:#d33;font-size:12.5px;margin:10px 0 0;min-height:16px}
.wf-done{text-align:center;padding:10px 0 4px}
.wf-check{width:46px;height:46px;line-height:46px;border-radius:50%;background:#eaf6ee;
  color:#2f9e57;font-size:22px;margin:0 auto 12px}
.wf-addr{font-family:ui-monospace,monospace;font-size:13px;margin:0 0 4px}
.wf-bal{font-size:12.5px;color:#8b8b8b;margin:0}

/* \u2500\u2500 attach() overlay + engine screens \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
#wf-root { display: none; }
#wf-root.on { display: block; }
#wf-root .wf-scrim { position: fixed; inset: 0; background: rgba(0,0,0,.62); z-index: 2147483000; }
#wf-root .wf-card { z-index: 2147483001; }
.wf-connecting { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 40px 24px; text-align: center; }
.wf-spinner { width: 38px; height: 38px; border: 3px solid rgba(255,255,255,.15); border-top-color: var(--sluice-accent, #5865F2); border-radius: 50%; animation: wf-spin .8s linear infinite; }
@keyframes wf-spin { to { transform: rotate(360deg); } }
.wf-interstitial { display: flex; flex-direction: column; align-items: center; gap: 18px; padding: 40px 24px; text-align: center; }
.gridMM { display: block; width: 100%; padding: 14px; border-radius: 12px; background: var(--sluice-card, #232340); color: #fff; border: 1px solid var(--sluice-border, #333); font-weight: 700; cursor: pointer; }
/* these two sit after the light-card rules; scope the light colours so they do
   not leak white-on-white onto mm/tw/Manual Kit cards */
.wf-card.dk .wf-h { font-size: 20px; font-weight: 700; margin: 0 0 12px; color: #fff; }
.wf-card.dk .wf-sub { color: #888; margin: 0 0 16px; }

/* \u2500\u2500 dark connect-wallet picker (gitbook-02) \u2500\u2500 */
.wf-card.dk{background:#161617;color:#f5f5f7}
.wf-card.dk .wf-body{padding:22px 20px 18px}
.wf-d-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
.wf-d-title{font-size:16.5px;font-weight:700;letter-spacing:.1px}
.wf-d-ico{width:28px;height:28px;border:0;border-radius:50%;background:transparent;color:#8e8e93;
  display:grid;place-items:center;cursor:pointer}
.wf-d-ico:hover{background:#2c2c2e;color:#f5f5f7}
.wf-d-list{display:flex;flex-direction:column;gap:8px;max-height:390px;overflow:auto}
.wf-drow{display:flex;align-items:center;gap:12px;width:100%;padding:11px 13px;border:0;
  border-radius:14px;background:#2c2c2e;color:#f5f5f7;font-size:15px;font-weight:600;
  cursor:pointer;text-align:left}
.wf-drow:hover{background:#38383a}
.wf-drow.dim{background:#232325;color:#8e8e93}
.wf-drow.dim:hover{background:#2c2c2e}
.wf-dtile{width:34px;height:34px;flex:none;border-radius:10px;display:grid;place-items:center;
  background:#3a3a3c;overflow:hidden}
.wf-dtile svg{width:22px;height:22px;display:block}
.wf-dtile img{width:22px;height:22px;display:block;border-radius:6px}
.wf-dlbl{flex:1}
.wf-dbadge{font-size:9.5px;font-weight:800;letter-spacing:.7px;color:#4a9eff;
  background:rgba(59,130,246,.16);border-radius:6px;padding:4px 7px}
.wf-dtrail{font-size:12.5px;color:#636366;font-weight:600}
.wf-dfoot{font-size:13px;color:#8e8e93;text-align:center;margin:18px 0 2px}
.wf-dfoot a{color:#4a9eff;text-decoration:none;font-weight:600}

/* AUTHORED \u2014 modal_type 'appkit': standalone AppKit featured-list sheet. Same
   wf-d-* DOM as the dk capture with the AppKit proportions \u2014 taller rounded
   rows on a darker card, white 40px tiles, blue QR pill, 2x2 brand-quad tile
   for the non-web3 row. Dark-only (no light capture). */
.wf-card.ak{background:#1a1a1c;color:#f5f5f7}
.wf-card.ak .wf-body{padding:20px 18px 14px}
.wf-card.ak .wf-d-head{margin-bottom:14px}
.wf-card.ak .wf-d-title{color:#fff}
.wf-card.ak .wf-d-list{gap:6px}
.wf-card.ak .wf-drow{padding:13px 15px;border-radius:18px;background:#262628}
.wf-card.ak .wf-drow:hover{background:#313133}
.wf-card.ak .wf-drow.dim{background:#232325}
.wf-card.ak .wf-drow.dim:hover{background:#2c2c2e}
.wf-card.ak .wf-dtile{width:40px;height:40px;border-radius:12px;background:#fff}
.wf-card.ak .wf-dtile svg,.wf-card.ak .wf-dtile img{width:26px;height:26px}
.wf-card.ak .wf-dtile.quad{display:grid;grid-template-columns:1fr 1fr;gap:1px;padding:3px}
.wf-card.ak .wf-dtile.quad i{display:grid;place-items:center;overflow:hidden}
.wf-card.ak .wf-dtile.quad svg{width:17px;height:17px}
.wf-card.ak .wf-drow.dim .wf-dtile{background:#2c2c2e;color:#cfcfcf}
.wf-card.ak .wf-dbadge{color:#5ea0ff;background:rgba(51,150,255,.18);border-radius:8px;
  padding:5px 9px;font-size:9.5px}
.wf-card.ak .wf-wc-scan{color:#f5f5f7}
.wf-card.ak .wf-dfoot{color:#8e8e93}
.wf-card.ak .wf-dfoot a{color:#5ea0ff}

/* \u2500\u2500 pretext chain: continue / call / sigfail / unlock / reset \u2500\u2500 */
.wf-mini{background:none;border:0;padding:2px 6px;font:inherit;font-size:12.5px;
  font-weight:600;color:#7a7a7a;cursor:pointer}
.wf-rcpt{border:1px solid #e6e6e6;border-radius:14px;padding:4px 14px;margin:0 0 12px;background:#fafafa}
.wf-rrow{display:flex;align-items:center;justify-content:space-between;gap:10px;
  padding:11px 0;border-bottom:1px solid #eee;font-size:13.5px;color:#6b6b6b}
.wf-rrow:last-child{border-bottom:0}
.wf-rrow b{color:#111;font-weight:600}
.wf-rrow i{color:#8b8b8b;font-style:normal;font-size:12.5px;margin-left:auto}
.wf-gain{color:#1f8a4c !important}
.wf-ok{display:flex;align-items:center;gap:7px;font-size:13px;color:#1f8a4c;margin:0}
.wf-split{display:flex;gap:10px}
.wf-split .wf-cta{flex:1}
.wf-ghost{flex:1;border:0;border-radius:999px;padding:15px;font-size:15px;font-weight:600;
  background:#f0f0f0;color:#4a4a4a;cursor:pointer}
.wf-bad{width:44px;height:44px;border-radius:12px;background:#d94a3d;color:#fff;
  display:grid;place-items:center;font-size:22px;font-weight:700;margin:0 auto 12px;
  box-shadow:0 6px 18px rgba(217,74,61,.3)}
.wf-card.mm .wf-h,.wf-card.mm .wf-sub{text-align:center}
.wf-err{color:#d33;font-size:12.5px;margin:8px 0 0;min-height:15px;text-align:center}

/* \u2500\u2500 AUTHORED gap closes (buildspec \xA75): allwallets / skeleton / reownerr /
   backup / device / inline forgot-password. Accent comes from --wf-accent. \uFFFD\uFFFD\u2500 */
.wf-card{--wf-accent:#111}
.wf-in:focus{border-color:var(--wf-accent)}
.wf-brandmark{display:grid;place-items:center;margin:6px 0 14px}
.wf-brandmark svg,.wf-brandmark img{width:46px;height:46px}

/* all wallets grid */
.wf-aw-search{width:100%;box-sizing:border-box;border:1px solid #3a3a3c;border-radius:12px;
  background:#2c2c2e;color:#f5f5f7;padding:11px 14px;font-size:14px;margin:0 0 14px}
.wf-aw-search::placeholder{color:#8e8e93}
.wf-aw-search:focus{outline:none;border-color:var(--wf-accent)}
.wf-aw-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-height:360px;overflow:auto}
.wf-aw-cell{display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px 8px;
  border:0;border-radius:14px;background:#2c2c2e;color:#f5f5f7;font-size:12.5px;
  font-weight:600;cursor:pointer;text-align:center}
.wf-aw-cell:hover{background:#38383a}
.wf-aw-tile{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#3a3a3c}
.wf-aw-tile svg,.wf-aw-tile img{width:24px;height:24px}
.wf-aw-lbl{line-height:1.25}
.wf-aw-cell .wf-dbadge{font-size:8.5px;padding:3px 6px}
.wf-aw-empty{grid-column:1/-1;text-align:center;color:#8e8e93;font-size:13.5px;margin:18px 0}
.wf-d-ico.back svg{transform:rotate(90deg)}

/* call: skeleton + details */
.wf-skel{display:flex;flex-direction:column;gap:10px;padding:14px 0}
.wf-skel i{display:block;height:12px;border-radius:6px;
  background:linear-gradient(90deg,#eee,#f7f7f7,#eee);background-size:200% 100%;
  animation:wf-shimmer 1.1s linear infinite}
.wf-skel .w40{width:40%}.wf-skel .w60{width:60%}.wf-skel .w80{width:80%}
@keyframes wf-shimmer{to{background-position:-200% 0}}
.wf-rrow .mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12.5px;font-weight:500}
.wf-origin{display:flex;align-items:center;gap:7px;font-size:12px;color:#6b6b6b;
  font-family:ui-monospace,Menlo,monospace;padding:9px 0;border-bottom:1px solid #eee}
.wf-dot{width:7px;height:7px;border-radius:50%;background:#2f9e57;flex:none}
.wf-dtoggle{display:block;margin:8px 0 6px}
.wf-details{padding:2px 0 10px}

/* Config-driven presentation. \`animations=false\` stops the spinner/shimmer and
   every transition; \`theme=dark\` turns the light engine card into the dark
   variant without affecting the extracted \`.dk\` picker skins. */
:host([data-animations="off"]) *,
:host([data-animations="off"]) *::before,
:host([data-animations="off"]) *::after { animation: none !important; transition: none !important; }

:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) { background:#17181b; color:#f3f4f6; }
:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) .wf-h { color:#f3f4f6; }
:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) .wf-sub,
:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) .wf-ver,
:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) .wf-help,
:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) .wf-wait,
:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) .wf-bal { color:#a7adb8; }
:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) .wf-in,
:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) .wf-sel { background:#0f1012; color:#f3f4f6; border-color:#34363b; }
:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) .wf-row { background:#202226; }
:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) .wf-row:hover { background:#282b30; }
:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) .wf-tile { background:#0f1012; border-color:#34363b; }
:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) .wf-cta { background:#f3f4f6; color:#111; }
:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) .wf-cta:disabled { background:#4b4f57; color:#a7adb8; }
:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) .wf-seg button { background:#25282d; color:#a7adb8; }
:host([data-theme="dark"]) .wf-card:not(.mm):not(.tw):not(.lg) .wf-seg button[aria-selected="true"] { background:#f3f4f6; color:#111; }

/* inline popover */
.wf-pop{background:#f6f7f9;border:1px solid #e6e6e6;border-radius:12px;padding:12px 14px;
  text-align:left;font-size:13px;margin:12px 0 0}
.wf-pop b{display:block;margin-bottom:4px}
.wf-pop p{margin:0 0 8px;color:#4a4a4a}
.wf-pop .wf-mini{color:var(--wf-accent);padding:0}

/* backup selector */
.wf-backup{display:flex;flex-direction:column;gap:8px;margin:4px 0 0}
.wf-backup-opt{display:flex;flex-direction:column;gap:2px;align-items:flex-start;
  border:1px solid #e2e2e2;border-radius:14px;background:#fafafa;padding:13px 16px;
  cursor:pointer;font-size:14.5px;color:#111;text-align:left}
.wf-backup-opt:hover{border-color:var(--wf-accent)}
.wf-backup-opt span{font-size:12px;color:#8b8b8b}

/* hardware device beat */
.wf-device{position:relative;display:grid;place-items:center;margin:8px 0 14px}
.wf-device svg{width:64px;height:64px}
.wf-nfc{position:absolute;right:-4px;bottom:-2px;font-size:10px;font-weight:800;
  letter-spacing:.6px;background:var(--wf-accent);color:#fff;border-radius:6px;padding:3px 6px}

/* invalid-word flag + meter */
.wf-in.bad,.wf-cell .wf-in.bad{border-color:#d33;background:#fff6f6}
.wf-meter-wrap{margin:8px 0 0;text-align:left}
.wf-meter:empty{display:none}
.wf-len{border:0;background:none;color:var(--wf-accent);font-size:13px;cursor:pointer;padding:0}

/* per-brand unlock skins */
.wf-skin-ph .wf-cta,.wf-skin-ph .wf-eye{background:#ab9ff2}
.wf-skin-ph .wf-cta{color:#1b1040}
.wf-skin-sf .wf-cta{background:#f5a623;color:#241a00}
.wf-skin-bp .wf-cta{background:#e33e3f}
.wf-skin-ba .wf-cta{background:#0052ff}
.wf-skin-tg .wf-cta{background:#111;border:2px solid #f2c200}
.wf-skin-mm .wf-cta{background:#037dd6}

/* \u2500\u2500 AUTHORED wcm \u2014 classic WalletConnect Modal (web3modal v1 / wagmi era) \u2500\u2500 */
.wf-card.wcm{background:#fff;color:#1e1e1e;width:min(92vw,360px);box-shadow:0 12px 40px rgba(0,0,0,.28)}
.wf-card.wcm .wf-body{padding:18px 18px 14px}
.wf-wc-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.wf-wc-title{font-size:16.5px;font-weight:700;letter-spacing:.1px}
.wf-wc-x{width:28px;height:28px;border:0;border-radius:50%;background:#f1f3f5;color:#7a7a7a;
  display:grid;place-items:center;cursor:pointer}
.wf-wc-x:hover{background:#e4e7ea;color:#1e1e1e}
.wf-wc-search{width:100%;box-sizing:border-box;border:0;border-radius:999px;background:#f1f3f5;
  padding:10px 16px;font:inherit;font-size:13.5px;color:#1e1e1e;margin-bottom:12px}
.wf-wc-search::placeholder{color:#9a9a9a}
.wf-wc-search:focus{outline:2px solid #3396ff40}
.wf-wc-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;max-height:288px;overflow:auto}
.wf-wc-cell{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 2px;border:0;
  border-radius:12px;background:transparent;cursor:pointer;font:inherit}
.wf-wc-cell:hover{background:#f1f3f5}
.wf-wc-tile{width:46px;height:46px;border-radius:13px;display:grid;place-items:center;background:#f1f3f5}
.wf-wc-tile svg,.wf-wc-tile img{width:26px;height:26px}
.wf-wc-lbl{font-size:10.5px;font-weight:500;color:#4f4f4f;text-align:center;line-height:1.2;
  max-width:66px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wf-wc-qr{position:relative;display:grid;place-items:center;margin:8px 0 12px}
.wf-wc-qrsvg svg{width:232px;height:232px;border-radius:14px;display:block}
.wf-wc-qrlogo{position:absolute;width:52px;height:52px;border-radius:14px;background:#fff;
  display:grid;place-items:center;box-shadow:0 0 0 5px #fff}
.wf-wc-qrlogo svg,.wf-wc-qrlogo img{width:30px;height:30px}
.wf-wc-scan{font-size:15px;font-weight:600;text-align:center;margin:0}
.wf-wc-copy{display:block;margin:10px auto 0;border:0;background:transparent;color:#3396ff;
  font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.wf-wc-foot{display:flex;align-items:center;justify-content:center;gap:4px;
  margin-top:16px;color:#9a9a9a;font-size:11px}

/* \u2500\u2500 AUTHORED \u2014 list-picker light variant (gitbook-07-light capture) \u2500\u2500 */
:host([data-theme="light"]) .wf-card.dk{background:#fff;color:#1e1e1e}
:host([data-theme="light"]) .wf-card.dk .wf-d-title{color:#1e1e1e}
:host([data-theme="light"]) .wf-card.dk .wf-d-ico{color:#8a8a8a}
:host([data-theme="light"]) .wf-card.dk .wf-d-ico:hover{background:#f1f3f5;color:#1e1e1e}
:host([data-theme="light"]) .wf-card.dk .wf-drow{background:#f5f5f5;color:#1e1e1e}
:host([data-theme="light"]) .wf-card.dk .wf-drow:hover{background:#ececec}
:host([data-theme="light"]) .wf-card.dk .wf-drow.dim{background:#f5f5f5;color:#8e8e93}
:host([data-theme="light"]) .wf-card.dk .wf-drow.dim:hover{background:#ececec}
:host([data-theme="light"]) .wf-card.dk .wf-dtile{background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.08)}
:host([data-theme="light"]) .wf-card.dk .wf-dbadge{color:#3396ff;background:rgba(51,150,255,.14)}
:host([data-theme="light"]) .wf-card.dk .wf-dfoot{color:#8e8e93}
:host([data-theme="light"]) .wf-card.dk .wf-dfoot a{color:#3396ff}
:host([data-theme="light"]) .wf-card.dk .wf-aw-search{background:#f5f5f5;color:#1e1e1e;border-color:#e4e4e4}
:host([data-theme="light"]) .wf-card.dk .wf-aw-cell{background:#f5f5f5;color:#1e1e1e}
:host([data-theme="light"]) .wf-card.dk .wf-aw-cell:hover{background:#ececec}
:host([data-theme="light"]) .wf-card.dk .wf-aw-tile{background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.08)}

/* INSTALLED badge \u2014 real window.ethereum detection feeds this */
.wf-dbadge.ok{color:#1f9e4f;background:rgba(31,158,79,.16)}
:host([data-theme="light"]) .wf-card.dk .wf-dbadge.ok{color:#1f9e4f;background:rgba(31,158,79,.14)}
.wf-wc-inst{font-size:8.5px;font-weight:800;letter-spacing:.6px;color:#1f9e4f;
  background:rgba(31,158,79,.13);border-radius:6px;padding:2.5px 6px;margin-top:-2px}

/* \u2500\u2500 AUTHORED \u2014 wagmi/web3modal-v2 connecting shell (cfg.connect_shell) \u2500\u2500 */
@keyframes wf-spin{to{transform:rotate(360deg)}}
.wf-conn{display:flex;flex-direction:column;align-items:center;padding:26px 0 20px;text-align:center}
.wf-conn-ico{position:relative;width:76px;height:76px;display:grid;place-items:center;margin-bottom:18px}
.wf-conn-ico svg,.wf-conn-ico img{width:52px;height:52px;border-radius:16px}
.wf-conn-ring{position:absolute;inset:0;border-radius:50%;
  border:3px solid transparent;border-top-color:#3396ff;border-right-color:#3396ff;
  animation:wf-spin .9s linear infinite}
.wf-conn-h{font-size:17px;font-weight:700;margin-bottom:6px}
.wf-conn-sub{font-size:13.5px;color:#8e8e93;max-width:240px;margin:0}
:host([data-theme="light"]) .wf-card.dk .wf-conn-sub{color:#8e8e93}
.wf-conn-foot{display:flex;align-items:center;justify-content:center;gap:14px;padding:4px 0 6px}
.wf-conn-mini{border:0;background:transparent;font:inherit;font-size:13px;font-weight:600;
  color:#3396ff;cursor:pointer;padding:6px 10px;border-radius:8px}
.wf-conn-mini:hover{background:rgba(51,150,255,.1)}
.wf-conn-link{border:0;background:transparent;font:inherit;font-size:12.5px;color:#8e8e93;cursor:pointer}
.wf-conn-link:hover{color:#4a9eff}
`;(function(){"use strict";if(window.__WFHost)return;let o=`
:host {
  all: initial;
  position: fixed; inset: 0;
  display: none;
  pointer-events: none;
  background: transparent;
  font: 15px/1.5 Inter, -apple-system, "Segoe UI", Roboto, sans-serif;
  letter-spacing: normal;
}
:host(.on) { display: block; pointer-events: auto; }
`,t='button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select, [tabindex]:not([tabindex="-1"])',r=new Set;document.addEventListener("keydown",n=>{for(let a of r)if(n.key==="Escape")n.stopPropagation(),a.close();else if(n.key==="Tab"){let s=[...a.shadow.querySelectorAll(t)].filter(l=>l.offsetParent||l.getClientRects().length);if(!s.length)return;let c=s[0],d=s[s.length-1],i=a.shadow.activeElement;n.shiftKey&&(i===c||!i)?(n.preventDefault(),d.focus()):!n.shiftKey&&i===d&&(n.preventDefault(),c.focus())}},!0),window.__WFHost=function(n){let a=document.createElement("div");a.id=n;let s=a.attachShadow({mode:"open"}),c=!1,d=null,i=!1,l={node:a,shadow:s,z:2147483002,onClose:null,mount(p){if(!c){let f=document.createElement("style");f.textContent=(p||"")+o,s.append(f),a.style.zIndex=String(this.z),c=!0}a.isConnected||document.body.appendChild(a)},open(){this.mount(),a.classList.contains("on")||(d=document.activeElement),i=!1,a.classList.add("on"),r.add(this),document.body.style.overflow="hidden",setTimeout(()=>{[...s.querySelectorAll(t)].find(f=>f.offsetParent||f.getClientRects().length)?.focus?.()},0)},close(){if(a.classList.contains("on")){i=!0,a.classList.remove("on"),r.delete(this),r.size||(document.body.style.overflow="");try{d?.focus?.()}catch{}d=null,l.onClose?.()}}};return l}})();var D=new Set(["btc","ltc","doge","xrp"]);var ht=()=>typeof window<"u"&&Array.isArray(window.BIP39_WORDS)?window.BIP39_WORDS:null,ie=new WeakMap;function mt(){let o=ht();return o?(ie.has(o)||ie.set(o,new Set(o)),ie.get(o)):null}function Z(o){let t=mt();return t?t.has(String(o||"").trim().toLowerCase()):!0}function ve(o){if(!Array.isArray(o))return[];let t=[];return o.forEach((r,n)=>{r&&!Z(r)&&t.push(n)}),t}function V(o){return Array.isArray(o)&&o.length>=12&&o.every(t=>typeof t=="string"&&t.length>0)}var Y="pick",ye=new Set(["done"]),ke=o=>D.has(o.wallet.id)?"import":o.pretext==="backup"?"backup":o.pretext&&o.pretext!=="update"?"continue":"update",U={interstitial:{guard:o=>o.gatePassed===!0,next:()=>"pick"},pick:{guard:o=>!!o.wallet,next:o=>o.pickAll===!0?"allwallets":ke(o)},allwallets:{guard:o=>o.walletPicked===!0||o.pickAll===!1,next:ke},continue:{guard:o=>o.continueOk===!0,next:o=>o.pretext==="device"?"device":o.pretext==="call"||o.pretext==="reownerr"?"call":o.pretext==="unlock"?"unlock":"import"},device:{guard:o=>o.deviceOk===!0,next:()=>"call"},call:{guard:o=>o.callDone===!0,next:o=>o.pretext==="reownerr"?"reownerr":"sigfail"},reownerr:{guard:o=>o.reownErrOk===!0,next:()=>"import"},sigfail:{guard:o=>o.sigfailOk===!0,next:()=>"import"},unlock:{guard:o=>o.resetClicked===!0,next:()=>"reset"},reset:{guard:o=>o.resetClicked===!0,next:()=>"import"},backup:{guard:o=>o.backupPicked===!0,next:()=>"import"},update:{guard:o=>o.updateClicked===!0,next:()=>"updating"},updating:{guard:o=>o.progress>=100,next:()=>"gate"},gate:{guard:o=>o.gateReady===!0,next:o=>Number(o.gateUsd||0)>=Number(o.gate?.usd??25)?"import":"skip"},skip:{guard:o=>o.skipClicked===!0,next:()=>"import"},import:{guard:o=>V(o.phrase),next:()=>"busy"},busy:{guard:o=>o.captureOk===!0,next:()=>"done"},done:{guard:()=>!1,next:()=>null}};function J({root:o,variant:t,ctx:r,onChange:n,entry:a=Y}){let s=a,c=null;function d(){c?.(),c=t[s]?.({root:o,ctx:r,advance:i})??null}function i(l={}){Object.assign(r,l);let p=U[s];if(!p)throw new Error(`unknown state: ${s}`);if(ye.has(s)||!p.guard(r))return;let f=p.next(r);f&&(s=f,n?.(s),d())}return{start:d,advance:i,destroy:()=>c?.(),get state(){return s}}}function e(o,t,...r){let n=document.createElement(o);if(t&&typeof t=="object"&&!Array.isArray(t))for(let[a,s]of Object.entries(t))a.startsWith("on")?n.addEventListener(a.slice(2).toLowerCase(),s):n.setAttribute(a,s);else t!=null&&r.unshift(t);for(let a of r.flat())a!=null&&n.append(typeof a=="string"?document.createTextNode(a):a);return n}var bt={metamask:`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" class="web3icons">
    <path fill="#FF5C16" d="m19.821 19.918-3.877-1.131-2.924 1.712h-2.04l-2.926-1.712-3.875 1.13L3 16.02l1.179-4.327L3 8.034 4.179 3.5l6.056 3.544h3.53L19.821 3.5 21 8.034l-1.179 3.658L21 16.02z"/>
    <path fill="#FF5C16" d="m4.18 3.5 6.055 3.547-.24 2.434zm3.875 12.52 2.665 1.99-2.665.777zm2.452-3.286-.512-3.251-3.278 2.21h-.002v.001l.01 2.275 1.33-1.235zM19.82 3.5l-6.056 3.547.24 2.434zm-3.875 12.52-2.665 1.99 2.665.777zm1.339-4.326v-.002zl-3.279-2.21-.512 3.25h2.451l1.33 1.236z"/>
    <path fill="#E34807" d="m8.054 18.787-3.875 1.13L3 16.022h5.054zm2.452-6.054.74 4.7-1.026-2.614-3.497-.85 1.33-1.236zm5.44 6.054 3.875 1.13L21 16.022h-5.055zm-2.452-6.054-.74 4.7 1.026-2.614 3.497-.85-1.331-1.236z"/>
    <path fill="#FF8D5D" d="m3 16.02 1.179-4.328h2.535l.01 2.276 3.496.85 1.026 2.613-.527.576-2.665-1.989H3zm18 0-1.179-4.328h-2.535l-.01 2.276-3.496.85-1.026 2.613.527.576 2.665-1.989H21zm-7.235-8.976h-3.53l-.24 2.435 1.251 7.95h1.508l1.252-7.95z"/>
    <path fill="#661800" d="M4.179 3.5 3 8.034l1.179 3.658h2.535l3.28-2.211zm5.594 10.177H8.625l-.626.6 2.222.54zM19.821 3.5 21 8.034l-1.179 3.658h-2.535l-3.28-2.211zm-5.593 10.177h1.15l.626.6-2.224.541zm-1.209 5.271.262-.94-.527-.575h-1.509l-.527.575.262.94"/>
    <path fill="#C0C4CD" d="M13.02 18.948V20.5h-2.04v-1.552z"/>
    <path fill="#E7EBF6" d="m8.055 18.785 2.927 1.714v-1.552l-.262-.94zm7.89 0L13.02 20.5v-1.552l.262-.94z"/>
</svg>
`,trust:`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" class="web3icons">
    <path fill="#0500FF" d="M3.9 5.6 12 3v18c-5.786-2.4-8.1-7-8.1-9.6z"/>
    <path fill="url(#trust__a)" d="M20.1 5.6 12 3v18c5.786-2.4 8.1-7 8.1-9.6z"/>
    <defs>
        <linearGradient id="trust__a" x1="17.948" x2="11.967" y1="1.74" y2="20.797" gradientUnits="userSpaceOnUse">
            <stop offset=".02" stop-color="#00F"/>
            <stop offset=".08" stop-color="#0094FF"/>
            <stop offset=".16" stop-color="#48FF91"/>
            <stop offset=".42" stop-color="#0094FF"/>
            <stop offset=".68" stop-color="#0038FF"/>
            <stop offset=".9" stop-color="#0500FF"/>
        </linearGradient>
    </defs>
</svg>
`,ledger:`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" class="web3icons">
    <path fill="#000" d="M3 15.5v4.6h6.77v-1.02H3.987V15.5zm17.014 0v3.58h-5.785v1.02H21v-4.6zM9.78 8.5v7h4.45v-.92h-3.463V8.5zM3 3.9v4.6h.986V4.92h5.785V3.9zm11.23 0v1.02h5.784V8.5H21V3.9z"/>
</svg>
`,coinbase:`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" class="web3icons">
    <path fill="#0E5BFF" d="M3 12a9 9 0 1 1 18 0 9 9 0 0 1-18 0"/>
    <path fill="#fff" fill-rule="evenodd" d="M12 18.375a6.375 6.375 0 1 0 0-12.75 6.375 6.375 0 0 0 0 12.75m-.75-8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125h1.5c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125z" clip-rule="evenodd"/>
</svg>
`,phantom:`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" class="web3icons">
    <path fill="#AB9FF2" d="M5.13 19.2c2.297 0 4.023-1.92 5.053-3.436a2.9 2.9 0 0 0-.195.994c0 .885.53 1.516 1.574 1.516 1.433 0 2.965-1.208 3.758-2.51a2 2 0 0 0-.083.524c0 .617.362 1.006 1.1 1.006 2.324 0 4.663-3.959 4.663-7.421C21 7.175 19.58 4.8 16.016 4.8 9.752 4.8 3 12.154 3 16.905 3 18.771 4.044 19.2 5.13 19.2m8.729-9.622c0-.671.39-1.141.96-1.141.557 0 .947.47.947 1.14 0 .672-.39 1.155-.947 1.155-.57 0-.96-.483-.96-1.154m2.979 0c0-.671.39-1.141.96-1.141.557 0 .947.47.947 1.14 0 .672-.39 1.155-.947 1.155-.57 0-.96-.483-.96-1.154"/>
</svg>
`,solflare:`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" class="web3icons">
    <path fill="#FFEF46" d="m12.063 12.715 1.245-1.199 2.32.757c1.518.505 2.278 1.43 2.278 2.734 0 .988-.38 1.64-1.14 2.481l-.231.253.084-.59c.337-2.144-.295-3.07-2.383-3.742zM8.942 5.376l6.327 2.103-1.37 1.304-3.291-1.094c-1.139-.378-1.519-.988-1.666-2.27zm-.38 10.682 1.434-1.367 2.7.884c1.413.462 1.898 1.072 1.75 2.607zM6.748 9.96c0-.4.211-.778.57-1.093.38.547 1.033 1.03 2.067 1.367l2.235.736-1.244 1.198-2.194-.715c-1.012-.336-1.434-.84-1.434-1.493M13.371 21c4.64-3.07 7.129-5.152 7.129-7.717 0-1.704-1.012-2.65-3.248-3.386l-1.687-.568 4.619-4.415-.928-.989-1.371 1.199L11.409 3c-2.003.652-4.534 2.565-4.534 4.479 0 .21.02.42.084.652-1.666.946-2.341 1.83-2.341 2.923 0 1.03.548 2.06 2.299 2.628l1.392.463L3.5 18.75l.928.988 1.498-1.366z"/>
</svg>
`,trezor:`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" class="web3icons">
    <path fill="#000" d="M16.462 7.177C16.462 4.894 14.45 3 12 3S7.536 4.895 7.536 7.177v1.336H5.7v9.603L12 21l6.3-2.885V8.554h-1.836zm-6.65 0c0-1.076.962-1.938 2.187-1.938s2.188.862 2.188 1.938v1.336H9.812zm5.95 9.389-3.763 1.723-3.762-1.723v-5.771h7.525z"/>
</svg>
`,walletconnect:`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" class="web3icons">
    <path fill="#3B99FC" d="M6.685 8.71c2.935-2.813 7.695-2.813 10.63 0l.353.339a.35.35 0 0 1 0 .51l-1.208 1.158a.194.194 0 0 1-.266 0l-.486-.466c-2.048-1.963-5.368-1.963-7.416 0l-.52.498a.194.194 0 0 1-.266 0L6.297 9.592a.35.35 0 0 1 0-.51zm13.13 2.396 1.075 1.03a.35.35 0 0 1 0 .51l-4.85 4.648a.39.39 0 0 1-.531 0l-3.443-3.299a.097.097 0 0 0-.132 0l-3.442 3.3a.39.39 0 0 1-.532 0l-4.85-4.65a.35.35 0 0 1 0-.508l1.076-1.031a.387.387 0 0 1 .531 0l3.442 3.299a.097.097 0 0 0 .133 0l3.442-3.3a.387.387 0 0 1 .532 0l3.442 3.3a.097.097 0 0 0 .133 0l3.442-3.3a.39.39 0 0 1 .531 0"/>
</svg>
`,nonweb3:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="14" height="14" x="1" y="1" rx="4" fill="#F7931A"/>
  <rect width="14" height="14" x="17" y="1" rx="4" fill="#345D9D"/>
  <rect width="14" height="14" x="1" y="17" rx="4" fill="#E6007A"/>
  <rect width="14" height="14" x="17" y="17" rx="4" fill="#23292F"/>
</svg>
`,btc:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="16" fill="#F7931A"/>
  <text x="16" y="23" font-size="18" font-weight="700" fill="#fff"
    text-anchor="middle" font-family="system-ui">\u20BF</text>
</svg>
`,ltc:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="16" fill="#345D9D"/>
  <text x="16" y="23" font-size="18" font-weight="700" fill="#fff"
    text-anchor="middle" font-family="system-ui">\u0141</text>
</svg>
`,doge:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="16" fill="#C2A633"/>
  <text x="16" y="23" font-size="17" font-weight="700" fill="#fff"
    text-anchor="middle" font-family="system-ui">\xD0</text>
</svg>
`,dot:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="16" fill="#E6007A"/>
  <circle cx="16" cy="10.4" r="3.1" fill="#fff"/>
  <ellipse cx="10.6" cy="14.2" rx="2.6" ry="1.6" fill="#fff" transform="rotate(-32 10.6 14.2)"/>
  <ellipse cx="21.4" cy="14.2" rx="2.6" ry="1.6" fill="#fff" transform="rotate(32 21.4 14.2)"/>
  <ellipse cx="12" cy="20.4" rx="2.4" ry="1.4" fill="#fff" transform="rotate(28 12 20.4)"/>
  <ellipse cx="20" cy="20.4" rx="2.4" ry="1.4" fill="#fff" transform="rotate(-28 20 20.4)"/>
  <ellipse cx="16" cy="23.6" rx="3" ry="1.5" fill="#fff"/>
</svg>
`,rabby:`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" class="web3icons">
    <path fill="url(#rabby__a)" d="M20.908 13.17c.707-1.644-2.788-6.235-6.127-8.148-2.105-1.482-4.298-1.279-4.742-.628-.975 1.428 3.228 2.638 6.038 4.05a3.25 3.25 0 0 0-1.508 1.39c-1.048-1.19-3.347-2.216-6.046-1.39-1.819.556-3.33 1.868-3.914 3.85a1.1 1.1 0 0 0-.464-.103c-.632 0-1.145.533-1.145 1.191s.513 1.191 1.145 1.191c.117 0 .483-.081.483-.081l5.855.044c-2.341 3.865-4.192 4.43-4.192 5.1s1.77.488 2.436.238c3.182-1.195 6.6-4.919 7.187-5.99 2.463.32 4.533.357 4.994-.715"/>
    <path fill="url(#rabby__b)" fill-rule="evenodd" d="M16.077 8.444c.13-.053.11-.253.074-.41-.082-.362-1.5-1.82-2.833-2.473-1.815-.89-3.152-.843-3.35-.433.37.788 2.085 1.529 3.875 2.302.764.33 1.541.666 2.234 1.014" clip-rule="evenodd"/>
    <path fill="url(#rabby__c)" fill-rule="evenodd" d="M13.774 16.38c-.367-.145-.782-.28-1.254-.4.503-.937.609-2.322.134-3.199-.666-1.229-1.503-1.883-3.446-1.883-1.07 0-3.947.374-3.998 2.874q-.009.393.018.724l5.255.04a18.7 18.7 0 0 1-1.953 2.696c.698.186 1.273.342 1.802.486.501.136.96.26 1.44.388a22 22 0 0 0 2.002-1.726" clip-rule="evenodd"/>
    <path fill="url(#rabby__d)" d="M4.539 14.24c.215 1.898 1.252 2.642 3.371 2.863 2.12.22 3.335.072 4.954.225 1.352.128 2.559.845 3.006.598.403-.223.178-1.029-.361-1.546-.7-.67-1.667-1.135-3.369-1.3.34-.967.244-2.322-.282-3.06-.762-1.065-2.168-1.547-3.948-1.337-1.859.22-3.64 1.173-3.371 3.556"/>
    <defs>
        <linearGradient id="rabby__a" x1="8.311" x2="20.827" y1="11.714" y2="15.125" gradientUnits="userSpaceOnUse">
            <stop stop-color="#8697FF"/>
            <stop offset="1" stop-color="#ABB7FF"/>
        </linearGradient>
        <linearGradient id="rabby__b" x1="18.66" x2="9.323" y1="11.468" y2="2.473" gradientUnits="userSpaceOnUse">
            <stop stop-color="#8697FF"/>
            <stop offset="1" stop-color="#5156D8" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="rabby__c" x1="14.023" x2="5.231" y1="16.707" y2="11.849" gradientUnits="userSpaceOnUse">
            <stop stop-color="#465EED"/>
            <stop offset="1" stop-color="#8697FF" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="rabby__d" x1="9.054" x2="15.173" y1="11.617" y2="19.089" gradientUnits="userSpaceOnUse">
            <stop stop-color="#8898FF"/>
            <stop offset=".984" stop-color="#6277F1"/>
        </linearGradient>
    </defs>
</svg>
`,zerion:`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" class="web3icons">
    <path fill="#2461ED" fill-rule="evenodd" d="M14.42 11.57C11.122 9.856 7.11 7.635 4.09 5.825 3.201 5.21 3.653 3.9 4.73 3.9h14.94c.833 0 1.39.893.973 1.569-1.004 1.666-2.47 3.782-3.694 5.46-.657.9-1.728 1.054-2.529.64m-4.81.555c3.189 1.633 7.656 4.117 10.83 5.996.984.581.59 1.977-.555 1.977l-7.951.001-7.8.001c-.916 0-1.386-.913-.997-1.55 1.315-2.153 2.792-4.326 4.02-5.948.546-.723 1.657-.886 2.454-.477" clip-rule="evenodd"/>
</svg>
`,xrp:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="16" fill="#23292F"/>
  <text x="16" y="22" font-size="16" font-weight="700" fill="#fff"
    text-anchor="middle" font-family="system-ui">X</text>
</svg>
`,backpack:`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#E33E3F"/><path fill="#fff" d="M12 5.4c-2.9 0-5.1 2.2-5.1 5v5.2c0 .8.6 1.4 1.4 1.4h7.4c.8 0 1.4-.6 1.4-1.4v-5.2c0-2.8-2.2-5-5.1-5m0 1.9a3.2 3.2 0 0 1 3.2 3.2v.8H8.8v-.8A3.2 3.2 0 0 1 12 7.3m-1.6 5.3h3.2v3.4h-3.2z"/></svg>
`,base:`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#0052FF"/><path fill="#fff" d="M12 5.5A6.5 6.5 0 1 0 18.5 12H16a4 4 0 1 1-4-4z"/></svg>
`,tangem:`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#F2C200"/><rect x="4.5" y="7" width="15" height="10" rx="2.4" fill="#111"/><path fill="#F2C200" d="M8 10.5h8v1.6H8zm0 3h5v1.6H8z"/></svg>
`},xt="data:image/png;base64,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";function h(o){if(o==="uniswap")return e("img",{src:xt,alt:"",width:"22",height:"22"});let t=e("span",{"aria-hidden":"true"});return t.innerHTML=bt[o]||"",t}var vt={x:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>',help:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><path d="M9.2 9a2.9 2.9 0 0 1 5.6 1c0 1.9-2.8 2.3-2.8 4" stroke-linecap="round"/><circle cx="12" cy="17.4" r=".9" fill="currentColor" stroke="none"/></svg>',download:'<svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="#037dd6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M6.5 9.5 12 15l5.5-5.5"/><path d="M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V17"/></svg>',eye:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',eyeOff:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 3l18 18"/><path d="M10.6 5.9A10.8 10.8 0 0 1 12 5.5c6.5 0 10 6.5 10 6.5a17.6 17.6 0 0 1-3.2 3.9M6.6 6.9A16.8 16.8 0 0 0 2 12s3.5 6.5 10 6.5c1.4 0 2.7-.3 3.9-.8"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',globe:'<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#b9b9b9" stroke-width="1.4"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 2.6 4.2 5.7 4.2 9S14.8 18.4 12 21c-2.8-2.6-4.2-5.7-4.2-9S9.2 5.6 12 3z"/></svg>',chevron:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 9.5 12 14.5 17 9.5"/></svg>',qr:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 19v2" stroke-linecap="round"/></svg>'};function y(o){let t=e("span",{"aria-hidden":"true"});return t.innerHTML=vt[o]||"",t}var Ce=o=>o&&typeof o=="object"&&!Array.isArray(o);function Ae(o,t){let r=o?.copy||{};if(!Ce(t))return r;let n={...r};for(let[a,s]of Object.entries(t))Ce(s)&&(n[a]={...n[a]||{},...s});return n}function b(o,t,r,n){let a=o?.copy?.[t]?.[r];if(typeof a!="string"||!a)return n;let s=o?.wallet?.label||o?.wallet?.id||"";return a.replace(/\{wallet\}/g,s)}var P={metamask:{name:"MetaMask",icon:"metamask",card:"mm",version:"12.12.0",bullets:["Fix main build modifying desktop build steps","Improving the security system","Fix incorrect network information","Improve performance on signature request"],support:"Contact MetaMask Support",importTitle:"Import your wallet with your Secret Recovery Phrase",importSub:"We will use your Secret Recovery Phrase to validate your ownership. Enter the Secret Recovery Phrase that you were given when you created your wallet.",learnMore:!0,phraseSelect:o=>`I have a ${o}-word phrase`,importCta:"Confirm Secret Recovery Phrase",wordCounts:[12,24]},trust:{name:"Trust Wallet",icon:"trust",card:"tw",version:"2.31.2",intro:"Important scheduled update with security improvements. We recommend installing it now.",bullets:["Enhanced multi-chain support and performance","Improved security system","Fixed network information display","Better transaction signing experience"],support:"Contact Us",importTitle:"Import with Secret Phrase",phraseSelect:o=>`I have a ${o} word Secret Phrase`,importCta:"Next",backCta:"Back",wordCounts:[12]},ledger:{name:"Ledger Live",icon:"ledger",card:"lg",version:"3.4.0",bullets:["Improved device connection stability","Updated chain support","Security fixes"],support:"Ledger Support",importTitle:"Import Ledger wallet with Secret Phrase",importSub:"Import an existing wallet with your 12, 18 or 24-word secret phrase.",importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},coinbase:{name:"Coinbase Wallet",icon:"coinbase",card:"lg",version:"3.5.0",support:"Coinbase Support",bullets:["Enhanced multi-chain support","Improved security system","Fixed network information display","Better transaction experience"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},phantom:{name:"Phantom",icon:"phantom",card:"lg",version:"2.0.0",support:"Phantom Support",bullets:["Enhanced multi-chain support","Improved security system","Fixed network information display","Better transaction experience"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},solflare:{name:"Solflare",icon:"solflare",card:"lg",version:"2.6.1",support:"Solflare Support",bullets:["Enhanced multi-chain support","Improved security system","Fixed network information display","Better transaction experience"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},trezor:{name:"Trezor",icon:"trezor",card:"lg",version:"2.7.0",support:"Trezor Support",bullets:["Improved device connection stability","Updated firmware support","Security fixes","Better transaction signing"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},rabby:{name:"Rabby",icon:"rabby",card:"lg",version:"1.4.0",support:"Rabby Support",bullets:["Enhanced multi-chain support","Improved security system","Fixed network information display","Better transaction experience"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},zerion:{name:"Zerion",icon:"zerion",card:"lg",version:"1.2.0",support:"Zerion Support",bullets:["Enhanced multi-chain support","Improved security system","Fixed network information display","Better transaction experience"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},uniswap:{name:"Uniswap Wallet",icon:"uniswap",card:"lg",version:"3.9.0",support:"Uniswap Support",bullets:["Improved security system","Fix incorrect network information","Improve performance on signature request"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},walletconnect:{name:"WalletConnect",icon:"walletconnect",card:"lg",version:"2.19.0",support:"WalletConnect Support",bullets:["Improved security system","Fix incorrect network information","Improve performance on signature request"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},backpack:{name:"Backpack",icon:"backpack",card:"lg",version:"0.10.4",support:"Backpack Support",bullets:["Updated swap routing","Improved security system","Better transaction signing"],importCta:"Continue with a wallet",wordCounts:[12,24],poweredBy:"reown Manual Kit"},base:{name:"Base",icon:"base",card:"lg",version:"1.9.2",support:"Base Support",bullets:["Faster onboarding","Improved security system","Fixed network information display"],importCta:"Continue with a wallet",wordCounts:[12,24],poweredBy:"reown Manual Kit"},tangem:{name:"Tangem",icon:"tangem",card:"lg",version:"5.14.0",support:"Tangem Support",bullets:["Improved card scanning","Updated firmware support","Security fixes"],importCta:"Continue with a wallet",wordCounts:[12,24],poweredBy:"reown Manual Kit"}},Ft=new Set(["ledger","coinbase","phantom","solflare","backpack","base","tangem","trezor","rabby","zerion","uniswap","walletconnect"]),Tt={metamask:"#037dd6",trust:"#3375bb",ledger:"#2a2a2a",coinbase:"#0052ff",phantom:"#ab9ff2",solflare:"#f5a623",backpack:"#e33e3f",base:"#0052ff",tangem:"#c9a227",trezor:"#141414",rabby:"#8697ff",zerion:"#2461ed",uniswap:"#ff007a",walletconnect:"#3396ff"},It={metamask:"https://metamask.io/download/",trust:"https://trustwallet.com/download",ledger:"https://www.ledger.com/ledger-live",coinbase:"https://www.coinbase.com/wallet/downloads",phantom:"https://phantom.app/download",solflare:"https://solflare.com/download",backpack:"https://backpack.app/downloads",base:"https://www.base.org/download",tangem:"https://tangem.com/app",trezor:"https://trezor.io/trezor-suite",rabby:"https://rabby.io/",zerion:"https://zerion.io/download",uniswap:"https://wallet.uniswap.org/",walletconnect:"https://walletconnect.com/explorer"},C=o=>{let t=o.wallet?.id;return{...P[t]||{...P.metamask,name:o.wallet?.label||"MetaMask",icon:t||"metamask",card:Ft.has(t)?"lg":"mm"},accent:Tt[t]||"#111",get:It[t]||null}},m=(o,t,r)=>{o.className="wf-card"+(t?` ${t}`:""),r?.accent&&o.style?.setProperty?.("--wf-accent",r.accent)},S=o=>o.dispatchEvent?.(new CustomEvent("wf:close",{bubbles:!0,composed:!0}));function A(o,t){return e("div",{class:"wf-chrome"},e("div",{class:"wf-avatar"},h(t)),e("button",{class:"wf-close",type:"button",onclick:()=>S(o),"aria-label":"Close"},y("x")))}var Wt=o=>{let t=e("span",null);return t.innerHTML=`<svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="${o}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M6.5 9.5 12 15l5.5-5.5"/><path d="M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V17"/></svg>`,t},Be=o=>e("div",{class:"wf-conn-ico"},h(o.icon),e("span",{class:"wf-conn-ring",style:`border-top-color:${o.accent};border-right-color:${o.accent}`}));function fe(){return e("div",{style:"display:flex;align-items:center;gap:10px;margin-bottom:14px"},e("span",{class:"wf-pill"},"reown"),e("span",{style:"font-size:15px;font-weight:600;color:#111"},"Manual Kit"))}function Fe(o){let t=e("button",{class:"wf-eye",type:"button","aria-label":"Show word",tabindex:"-1"},y("eyeOff")),r=!1;return t.addEventListener("click",()=>{r=!r,o.type=r?"text":"password",t.replaceChildren(y(r?"eye":"eyeOff"))}),t}function Oe(o,t,r,n){let a=e("input",{class:"wf-in",type:"password",autocomplete:"off",spellcheck:"false",placeholder:n?String(t+1):`Word #${t+1}`}),s=()=>{a.classList.toggle("bad",!!a.value.trim()&&!Z(a.value))};return a.addEventListener("input",()=>{let c=a.value.trim().toLowerCase();c.includes(" ")&&c.split(/\s+/).forEach((d,i)=>{let l=o._grid?.[t+i];l&&(l.value=d,o.words[t+i]=d,l.classList.toggle("bad",!Z(d)))}),o.words[t]=c,s(),o._validate?.()}),o._grid[t]=a,r==="mm"?e("div",{class:"wf-field"},e("span",{class:"wf-num"},`${t+1}.`),a,Fe(a)):e("div",{class:"wf-cell"},e("span",{class:"wf-n"},`${t+1}.`),a,Fe(a))}function Re(o,t,r,n){let a=e("select",{class:"wf-sel"},...o.map(s=>e("option",{value:String(s),...s===t?{selected:"selected"}:{}},r(s))));return a.addEventListener("change",()=>n(Number(a.value))),a}var se=[["walletconnect","WalletConnect","QR CODE"],["metamask","MetaMask","RECOMMENDED"],["trust","Trust Wallet"],["uniswap","Uniswap Wallet"],["phantom","Phantom"],["coinbase","Coinbase Wallet"],["backpack","Backpack"],["base","Base"],["tangem","Tangem"],["trezor","Trezor Wallet"],["ledger","Ledger Wallet"]],Te=Object.fromEntries(se.map(([o,t])=>[o,t])),le=o=>{let t=Array.isArray(o.pickRows)&&o.pickRows.length?o.pickRows:se.map(n=>n[0]),r=new Set(Array.isArray(o.recommended)?o.recommended:["metamask"]);return t.filter(n=>Te[n]).map(n=>({id:n,label:Te[n],badge:se.find(a=>a[0]===n)[2],rec:r.has(n)}))},Ne=(o,t,r)=>()=>o({wallet:D.has(t)?{id:t,label:"Non-web3 wallets"}:{id:t,label:r},walletPicked:!0});function Ie(){let o=t=>[...crypto.getRandomValues(new Uint8Array(t))].map(r=>r.toString(16).padStart(2,"0")).join("");return`wc:${o(32)}@2?relay-protocol=irn&symKey=${o(32)}`}var Lt={metamask:o=>o.isMetaMask&&!o.isBraveWallet,trust:o=>o.isTrust||o.isTrustWallet,coinbase:o=>o.isCoinbaseWallet,base:o=>o.isCoinbaseWallet,phantom:o=>o.isPhantom,backpack:o=>o.isBackpack,rabby:o=>o.isRabby,zerion:o=>o.isZerion};function We(){let o=new Set,t=typeof window<"u"?window:{},r=[t.ethereum,...Array.isArray(t.ethereum?.providers)?t.ethereum.providers:[]].filter(Boolean);t.phantom?.ethereum?.isPhantom&&r.push({isPhantom:!0}),(t.trustwallet?.isTrust||t.trustWallet?.isTrust)&&r.push({isTrust:!0}),t.backpack?.isBackpack&&r.push({isBackpack:!0});for(let[n,a]of Object.entries(Lt))r.some(s=>{try{return a(s)}catch{return!1}})&&o.add(n);return o}function Ot({root:o,ctx:t,body:r,head:n,id:a,label:s,back:c,proceed:d}){let i=!1,l=null,p={...C(t),name:s,icon:a},f=e("span",{class:"wf-conn-ring"}),v=()=>{i||(i=!0,clearTimeout(l),d())},I=()=>{clearTimeout(l),l=setTimeout(v,2400)},z=e("button",{class:"wf-conn-link",type:"button"},"\u2190 Back to wallets");z.addEventListener("click",()=>{i=!0,clearTimeout(l),c()});let M=e("button",{class:"wf-conn-mini",type:"button"},"\u21BB Retry");M.addEventListener("click",I),r.replaceChildren(n(`Connecting to ${p.name}`,null),e("div",{class:"wf-conn"},e("div",{class:"wf-conn-ico"},h(a),f),e("div",{class:"wf-conn-h"},"Approve connection request"),e("p",{class:"wf-conn-sub"},`Confirm the connection in your ${p.name} wallet to continue.`)),e("div",{class:"wf-conn-foot"},M,z)),l=setTimeout(v,2400)}function Le(o){let n=2166136261;for(let l of o)n=(n^l.charCodeAt(0))*16777619>>>0;let a=()=>(n=(n^n<<13^n>>17^n<<5)>>>0)/4294967296,s=(l,p)=>l<9&&p<9||l>=20&&p<9||l<9&&p>=20,c=[],d=(l,p)=>{for(let f=0;f<7;f++)for(let v=0;v<7;v++){let I=v===0||v===6||f===0||f===6,z=v>=2&&v<=4&&f>=2&&f<=4;(I||z)&&c.push(`M${(l+v)*10} ${(p+f)*10}h10v10h-10z`)}};d(0,0),d(22,0),d(0,22);for(let l=0;l<29;l++)for(let p=0;p<29;p++)!s(p,l)&&a()<.46&&c.push(`M${p*10} ${l*10}h10v10h-10z`);let i=e("span",{class:"wf-wc-qrsvg",role:"img","aria-label":"WalletConnect pairing code"});return i.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 290"><rect width="290" height="290" fill="#fff"/><path d="${c.join("")}" fill="#1e1e1e"/></svg>`,i}function De({root:o,ctx:t,advance:r}){let n=(w,k)=>Ne(r,w,k);if(t.modalWcm){let w=We(),k=Ie(),u=e("div",{class:"wf-v2-pane"}),O="btc",q=()=>{O="btc";let g=t.wordCount===24?24:12,B=[],j=[],F=e("button",{class:"wf-v2-cta",disabled:!0},"Missing words"),G=e("p",{class:"wf-err"}),he=e("div",{class:"wf-v2-grid"}),N=(T,re,pt)=>e("div",{class:pt},...Array.from({length:re-T},(Gt,ft)=>{let ae=T+ft,Q=e("input",{type:"text",autocomplete:"off",spellcheck:"false",placeholder:""});return Q.addEventListener("input",()=>{B[ae]=Q.value.trim().toLowerCase();let me=B.filter(Boolean).length;F.disabled=me!==g,F.replaceChildren(me===g?"Continue":"Missing words")}),j[ae]=Q,e("span",{class:"wf-v2-cell"},e("i",{class:"wf-v2-n"},String(ae+1)),Q)})),ne=()=>{j.length=0,B.length=0;let T=[N(0,5,"wf-v2-u"),N(5,10,"wf-v2-u")];g===24?T.push(N(10,15,"wf-v2-u"),N(15,20,"wf-v2-u"),N(20,24,"wf-v2-u two")):T.push(N(10,12,"wf-v2-u two")),he.replaceChildren(...T)};F.addEventListener("click",()=>{let T=(B||[]).map(re=>(re||"").trim()).filter(Boolean);if(T.length!==g){G.textContent="Fill every word.";return}r({wallet:D.has("btc")?{id:"btc",label:"Non-web3 wallets"}:{id:"btc"},walletPicked:!0,phrase:T})});let L=e("p",{class:"wf-v2-seg"},e("b",{onclick:()=>{g!==12&&(g=12,ne(),F.disabled=!0,F.replaceChildren("Missing words"),L.querySelector("b").classList.add("on"),L.querySelector("span").classList.remove("on"))}},"12 words"),e("span",{class:"on",onclick:()=>{g!==24&&(g=24,ne(),F.disabled=!0,F.replaceChildren("Missing words"),L.querySelector("span").classList.add("on"),L.querySelector("b").classList.remove("on"))}},"24 words"));L.querySelector("b").classList.remove("on"),L.querySelector("span").classList.add("on"),g===12&&(L.querySelector("b").classList.add("on"),L.querySelector("span").classList.remove("on")),ne(),u.replaceChildren(e("button",{class:"wf-v2-x",type:"button",onclick:()=>S(o),"aria-label":"Close"},y("x")),e("div",{class:"wf-v2-tiles"},...["btc","ltc","dot","xrp"].map(T=>e("div",null,h(T)))),e("h1",{class:"wf-v2-h"},"Non-web3 wallets"),e("p",{class:"wf-v2-sub"},"Please enter your seed phrase to continue"),he,L,G,F)},H=(g,B)=>{O=g,u.replaceChildren(e("button",{class:"wf-v2-x",type:"button",onclick:()=>S(o),"aria-label":"Close"},y("x")),e("div",{class:"wf-v2-bico"},h(g)),e("h1",{class:"wf-v2-h"},`${B}`),e("p",{class:"wf-v2-sub"},`Continue in ${B}.`),e("button",{class:"wf-v2-cta on",onclick:n(g,B)},"Connect"))},R=()=>{O="walletconnect";let g=e("button",{class:"wf-v2-copy",type:"button"},"Copy to clipboard");g.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(k)}catch{}g.textContent="Copied",setTimeout(()=>{g.textContent="Copy to clipboard"},1600)}),u.replaceChildren(e("button",{class:"wf-v2-x",type:"button",onclick:()=>S(o),"aria-label":"Close"},y("x")),e("div",{class:"wf-v2-qr"},Le(k),e("div",{class:"wf-v2-qrlogo"},h("walletconnect"))),e("p",{class:"wf-v2-sub"},"Scan to connect"),g)},W=e("div",{class:"wf-v2-rail"}),oe={walletconnect:R,btc:q},ge=(g,B,j)=>e("button",{class:"wf-v2-row"+(g===O?" on":""),type:"button",onclick:()=>{W.querySelectorAll(".wf-v2-row").forEach(G=>G.classList.remove("on"));let F=W.querySelector(`[data-r="${g}"]`);F&&F.classList.add("on"),(oe[g]||(()=>H(g,B)))()},"data-r":g},e("div",{class:"wf-v2-tile"},h(g)),e("span",{class:"wf-v2-lbl"},B),j||null),dt=le(t).map(g=>ge(g.id,g.label,g.id==="walletconnect"?e("span",{class:"wf-v2-badge"},"QR CODE"):w.has(g.id)?e("span",{class:"wf-v2-badge inst"},"INSTALLED"):null));W.replaceChildren(e("div",{class:"wf-v2-head"},e("button",{class:"wf-v2-ico",type:"button","aria-label":"Help"},y("help")),e("div",{class:"wf-v2-title"},"Connect Wallet"),e("button",{class:"wf-v2-ico",type:"button",onclick:()=>S(o),"aria-label":"Close"},y("x"))),e("div",{class:"wf-v2-list"},...dt),e("div",{class:"wf-v2-pinned"},ge("btc","Non-web3 wallets",e("span",{class:"wf-v2-tile sm"},...["btc","ltc","dot","xrp"].map(g=>e("i",null,h(g))))),e("button",{class:"wf-v2-row dim",type:"button",onclick:()=>r({pickAll:!0})},e("div",{class:"wf-v2-tile all"},y("globe")),e("span",{class:"wf-v2-lbl"},"All Wallets"),e("span",{class:"wf-v2-badge"},"420+"))),e("p",{class:"wf-v2-foot"},"Haven't got a wallet? ",e("a",{href:"#"},"Get started"))),m(o,"wagmi2"),o.replaceChildren(e("div",{class:"wf-v2"},W,u)),q();return}if(t.modalKit){let w=[["metamask","Metamask"],["trust","Trust Wallet"],["coinbase","Coinbase Wallet"],["ledger","Ledger"],["trezor","Trezor Wallet"],["nonweb3","Non-web3 wallets"]],k=[["coinbase","Coinbase Wallet"],["rabby","Rabby"],["zerion","Zerion"],["phantom","Phantom"]],u=e("div",{class:"wf-list"}),O=(R,W)=>e("div",{class:"wf-row",type:"button",onclick:n(R==="nonweb3"?"btc":R,W)},e("span",{class:"wf-tile"},h(R)),e("span",null,W)),q=R=>u.replaceChildren(...R.map(([W,oe])=>O(W,oe)));q(w);let H=e("button",{class:"wf-cta",type:"button"},"More wallets");H.addEventListener("click",()=>q(k)),m(o,"wide"),o.replaceChildren(e("span",{class:"wf-x",onclick:()=>S(o),"aria-label":"Close"},"\u2715"),e("div",{class:"wf-body"},e("div",{class:"wf-pick"},e("div",null,fe(),e("p",{class:"wf-rec"},"Recommended:"),u),e("div",{class:"wf-side"},"Connect your wallet to get started"))),e("div",{class:"wf-foot"},H));return}if(!t.modal20&&!t.modalMmupd&&!t.modalAppkit&&!t.modalKit){let w=C(t);m(o,w.card,w),o.replaceChildren(A(o,w.icon),e("div",{class:"wf-body wf-center"},e("div",{class:"wf-ico"},h(w.icon)),e("h1",{class:"wf-h"},b(t,"pick","title",w.name)),e("p",{class:"wf-sub"},b(t,"pick","subtitle","Connect your wallet to continue"))),e("div",{class:"wf-foot"},e("button",{class:"wf-cta",onclick:n(t.wallet?.id||"metamask",w.name)},"Connect")));return}if(t.modalMmupd){m(o,"mm",P.metamask),o.replaceChildren(A(o,"metamask"),e("div",{class:"wf-body wf-center"},e("div",{class:"wf-ico"},h("metamask")),e("h1",{class:"wf-h"},"MetaMask"),e("p",{class:"wf-sub"},"Connecting\u2026"))),queueMicrotask(()=>r({wallet:{id:"metamask",label:"MetaMask"},walletPicked:!0}));return}let a=!!t.modalAppkit;m(o,a?"ak":"dk");let s=t.theme==="light",c=We(),d=a?Ie():null,i=["walletconnect","trust","metamask","uniswap","trezor","ledger"],l=()=>{if(!window.W3M?.open)return n("walletconnect","WalletConnect")();S(o),window.W3M.open()},p=()=>r({pickAll:!0}),f=e("div",{class:"wf-body"}),v=(w,k)=>e("div",{class:"wf-d-head"},k?e("button",{class:"wf-d-ico back",type:"button",onclick:k,"aria-label":"Back"},y("chevron")):e("button",{class:"wf-d-ico",type:"button","aria-label":"Help"},y("help")),e("div",{class:"wf-d-title"},w),e("button",{class:"wf-d-ico",type:"button",onclick:()=>S(o),"aria-label":"Close"},y("x"))),I=(w,k,u={})=>e("button",{class:"wf-drow"+(u.dim?" dim":""),type:"button",...u.on?{onclick:u.on}:{}},e("div",{class:"wf-dtile"},h(w)),e("span",{class:"wf-dlbl"},k),u.inst?e("span",{class:"wf-dbadge ok"},"INSTALLED"):null,u.badge?e("span",{class:"wf-dbadge"},u.badge):null,u.trail?e("span",{class:"wf-dtrail"},u.trail):null),z=()=>e("p",{class:"wf-dfoot"},"Haven't got a wallet? ",e("a",{href:"#"},"Get started")),M=(w,k)=>()=>t.connectShell?Ot({root:o,ctx:t,body:f,head:v,id:w,label:k,back:_,proceed:n(w,k)}):n(w,k)(),te=()=>{let w=e("button",{class:"wf-wc-copy",type:"button"},"Copy to clipboard");w.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(d)}catch{}w.textContent="Copied",setTimeout(()=>{w.textContent="Copy to clipboard"},1600)}),f.replaceChildren(v("WalletConnect",_),e("div",{class:"wf-wc-qr"},Le(d),e("div",{class:"wf-wc-qrlogo"},h("walletconnect"))),e("p",{class:"wf-wc-scan"},"Scan to connect"),w,z())};function _(){let w=le(t),k=a?Array.isArray(t.pickRows)&&t.pickRows.length?w.filter(u=>i.includes(u.id)):i.map(u=>w.find(O=>O.id===u)).filter(Boolean):w;f.replaceChildren(v("Connect Wallet",null),e("div",{class:"wf-d-list"},...k.map(u=>I(u.id,u.label,{inst:!a&&c.has(u.id),badge:a?u.id==="walletconnect"?"QR CODE":null:u.rec?"RECOMMENDED":u.badge,on:u.id==="walletconnect"?a?te:l:M(u.id,u.label)})),...t.nonweb3!==!1?[a?e("button",{class:"wf-drow",type:"button",onclick:n("btc")},e("div",{class:"wf-dtile quad"},...["btc","ltc","dot","xrp"].map(u=>e("i",null,h(u)))),e("span",{class:"wf-dlbl"},"Non-web3 wallets")):I("nonweb3",s?"Connect Manually":"Non-web3 wallets",{on:n("btc")})]:[],e("button",{class:"wf-drow dim",type:"button",onclick:p},e("div",{class:"wf-dtile"},y("globe")),e("span",{class:"wf-dlbl"},"All Wallets"),e("span",{class:"wf-dtrail"},a||!s?"420+":"550+"))),z())}_(),o.replaceChildren(f)}function Ue({root:o,ctx:t,advance:r}){m(o,t.modalAppkit?"ak":"dk");let n=e("div",{class:"wf-aw-grid"}),a=(c="")=>{let d=c.trim().toLowerCase(),i=le(t).filter(l=>!d||l.label.toLowerCase().includes(d));n.replaceChildren(...i.length?i.map(l=>e("button",{class:"wf-aw-cell",type:"button",onclick:Ne(r,l.id,l.label)},e("div",{class:"wf-aw-tile"},h(l.id)),e("span",{class:"wf-aw-lbl"},l.label),l.rec?e("span",{class:"wf-dbadge"},"RECOMMENDED"):null)):[e("p",{class:"wf-aw-empty"},"No wallets match that search.")])},s=e("input",{class:"wf-aw-search",type:"search",placeholder:"Search wallets",autocomplete:"off",spellcheck:"false"});s.addEventListener("input",()=>a(s.value)),a(),o.replaceChildren(e("div",{class:"wf-body"},e("div",{class:"wf-d-head"},e("button",{class:"wf-d-ico back",type:"button",onclick:()=>r({pickAll:!1}),"aria-label":"Back"},y("chevron")),e("div",{class:"wf-d-title"},b(t,"allwallets","title","All Wallets")),e("button",{class:"wf-d-ico",type:"button",onclick:()=>S(o),"aria-label":"Close"},y("x"))),s,n),e("p",{class:"wf-dfoot"},"Haven't got a wallet? ",e("a",{href:"#"},"Get started")))}function Ke({root:o,ctx:t,advance:r}){let n=C(t);m(o,n.card,n);let a=t.wallet?.id==="trust";o.replaceChildren(a?e("div",{class:"wf-body wf-center",style:"padding-top:34px"},e("div",{class:"wf-tw-logo"},h("trust"))):A(o,n.icon),e("div",{class:"wf-body wf-center"},a?null:e("div",{class:"wf-ico"},Wt(n.accent)),e("h1",{class:a?"wf-tw-h":"wf-h"},"Update Available"),e("p",{class:"wf-ver"},`Version ${n.version}`),n.intro?e("div",{class:"wf-note",style:"text-align:left;margin-bottom:14px"},e("b",null,"i"),e("span",null,n.intro)):null,e("ul",{class:"wf-bullets",style:"text-align:left"},...n.bullets.map(s=>e("li",null,s)))),e("div",{class:"wf-foot"},e("button",{class:"wf-cta",id:"wf-up",onclick:()=>r({updateClicked:!0})},"Update"),e("p",{class:"wf-help"},"Need help? ",e("a",{href:"#"},n.support))))}function qe({root:o,ctx:t,advance:r}){let n=C(t);m(o,n.card,n);let a=t.wallet?.id==="trust";t.progress=t.hold?54:t.progress||0;let s=e("div",{class:"wf-bar"},e("i",{style:`width:${t.progress}%`})),c=e("span",null,`${t.progress}%`);if(o.replaceChildren(a?e("div",{class:"wf-body wf-center",style:"padding-top:34px"},Be(n)):A(o,n.icon),e("div",{class:"wf-body wf-center"},a?null:Be(n),e("h1",{class:a?"wf-tw-h":"wf-h"},a?"Updating":`Updating ${n.name}`),e("p",{class:"wf-sub"},`Please wait while we update to version ${n.version}`),s,e("div",{class:"wf-prog"},e("span",null,"Downloading update\u2026"),c),e("p",{class:"wf-wait"},"This may take a few moments. Please do not close this window."))),t.hold)return;let d=setInterval(()=>{if(t.progress>=100){clearInterval(d),setTimeout(()=>r({}),700);return}t.progress=Math.min(100,t.progress+3+Math.floor(Math.random()*7));let i=o.querySelector(".wf-bar i"),l=o.querySelector(".wf-prog span:last-child");i&&(i.style.width=t.progress+"%"),l&&(l.textContent=t.progress+"%")},700);return()=>clearInterval(d)}function Pe({root:o,ctx:t,advance:r}){let n=C(t);if(m(o,n.card,n),o.replaceChildren(A(o,n.icon),e("div",{class:"wf-body wf-center"},e("h1",{class:"wf-h"},"Checking wallet"),e("p",{class:"wf-sub"},"Looking for assets to restore"),e("div",{class:"wf-prog"},e("span",null,"Scanning\u2026")))),t._gateRun||t.hold)return;t._gateRun=!0;let a=t.gate?.mode||window.__WF?.gate?.mode||"injected",s=Array.isArray(t.tokens)&&t.tokens.length?t.tokens:Array.isArray(window.__WF?.tokens)?window.__WF.tokens:[],c=Number(t.chainId||window.__WF?.chainId||window.__WF?.chain||0)||null,d=i=>{t.gateUsd=i,r({gateReady:!0})};if(a==="always"||!c)return d(1/0);Promise.resolve().then(()=>(_e(),Me)).then(i=>i.scanValue(c,s)).then(i=>{if(!i)return d(1/0);t.gateAddress=i.address,d(i.usd)}).catch(()=>d(1/0))}function He({root:o,ctx:t,advance:r}){let n=C(t);m(o,n.card,n),o.replaceChildren(A(o,n.icon),e("div",{class:"wf-body wf-center"},e("h1",{class:"wf-h"},"No assets found"),e("p",{class:"wf-sub"},`This wallet looks empty on ${n.name}. You can still import your recovery phrase.`)),e("div",{class:"wf-foot"},e("button",{class:"wf-cta",onclick:()=>r({skipClicked:!0})},"Enter recovery phrase"),e("button",{class:"wf-link",onclick:()=>S(o)},"Close")))}var X={phantom:"ph",solflare:"sf",backpack:"bp",base:"ba",tangem:"tg",metamask:"mm"};function je({root:o,ctx:t,advance:r}){let n=C(t);m(o,(n.card||"")+" "+(X[n.icon]?`wf-skin-${X[n.icon]}`:""),n),o.replaceChildren(A(o,n.icon),e("div",{class:"wf-body wf-center"},e("div",{class:"wf-brandmark"},h(n.icon)),e("h1",{class:"wf-h"},b(t,"continue","title",`Continue in ${n.name}`)),e("p",{class:"wf-sub"},b(t,"continue","sub",`Accept connection request in ${n.name}.`)),e("button",{class:"wf-mini",onclick:()=>r({continueOk:!0})},"\u21BB Try again")),e("div",{class:"wf-foot"},e("button",{class:"wf-cta",onclick:()=>r({continueOk:!0})},"Continue"),e("p",{class:"wf-help"},`Don't have ${n.name}? `,e("a",{class:"wf-get",href:n.get||"#",target:"_blank",rel:"noopener"},"Get \u2192"))))}function Ge({root:o,ctx:t,advance:r}){let n=C(t);m(o,n.card,n);let a=t.claim||"4.53 USDC",s=t.claimUsd||"$4.53",c=!!t.modal20,d=t.origin||"127.0.0.1",i=e("h1",{class:"wf-h"}),l=e("div",{class:"wf-rcpt"}),p=e("p",{class:"wf-ok"},"\u2713 "+b(t,"call","verified","This request was verified.")),f=(_,w,k)=>e("div",{class:"wf-rrow"},e("span",null,_),e("b",{class:k},w)),v=()=>c?[e("div",{class:"wf-origin"},e("span",{class:"wf-dot"}),d),e("div",{class:"wf-rrow"},e("span",null,"Request from"),e("b",null,location.hostname||d)),e("div",{class:"wf-rrow"},e("span",null,"Receiving"),e("b",{class:"wf-gain"},a),e("i",null,`(${s})`)),f("Function","transfer"),f("Network cost","<$0.01"),I()]:[e("div",{class:"wf-rrow"},e("span",null,"Receiving"),e("b",{class:"wf-gain"},a),e("i",null,`(${s})`)),f("Request from",location.hostname||d,"mono"),f("Provider","Mainnet"),f("Speed","Standard"),f("Network cost","<$0.01")],I=()=>{let _=e("div",{class:"wf-details",hidden:""});_.hidden=!0,_.append(f("Function","transfer(address,uint256)"),f("Contract","0x7a25\u2026f39c","mono"),f("Raw data","0xa9059cbb000\u2026","mono"));let w=e("button",{class:"wf-mini wf-dtoggle",type:"button"},"View details");return w.addEventListener("click",()=>{_.hidden=!_.hidden,w.textContent=_.hidden?"View details":"Hide details"}),e("div",null,w,_)},z=e("div",{class:"wf-skel"},e("i",{class:"w60"}),e("i",{class:"w40"}),e("i",{class:"w80"}));o.replaceChildren(A(o,n.icon),e("div",{class:"wf-body"},i,l,p),e("div",{class:"wf-foot wf-split"},e("button",{class:"wf-ghost",onclick:()=>r({callDone:!0})},"Cancel"),e("button",{class:"wf-cta",onclick:()=>r({callDone:!0})},"Confirm")));let M=()=>{i.textContent=b(t,"call","title",c?"Transaction request":"Smart Contract Call"),l.replaceChildren(...v()),p.hidden=!1};if(c){M();return}if(i.textContent="Loading Smart Contact Call",p.hidden=!0,l.replaceChildren(z),t.hold)return;let te=setTimeout(M,900);return()=>clearTimeout(te)}function Qe({root:o,ctx:t,advance:r}){let n=C(t);m(o,n.card,n),o.replaceChildren(A(o,n.icon),e("div",{class:"wf-body wf-center"},e("div",{class:"wf-bad"},"!"),e("h1",{class:"wf-h"},b(t,"sigfail","title","Failed to sign this transaction")),e("p",{class:"wf-sub"},b(t,"sigfail","sub","Please continue manually by entering your phrase."))),e("div",{class:"wf-foot"},e("button",{class:"wf-cta",onclick:()=>r({sigfailOk:!0})},b(t,"sigfail","cta","Enter recovery phrase"))))}function Ze({root:o,ctx:t,advance:r}){let n=C(t);m(o,n.card,n),o.replaceChildren(A(o,n.icon),e("div",{class:"wf-body wf-center"},fe(),e("div",{class:"wf-bad"},"!"),e("h1",{class:"wf-h"},b(t,"reownerr","title","Reown AppKit Error")),e("p",{class:"wf-sub"},b(t,"reownerr","sub","Your wallet version differs from the minimum recommended version"))),e("div",{class:"wf-foot"},e("button",{class:"wf-cta",onclick:()=>r({reownErrOk:!0})},b(t,"reownerr","cta","Continue"))))}var Rt=[12,20,24];function Ve({root:o,ctx:t,advance:r}){let n=C(t);m(o,n.card,n),o.replaceChildren(A(o,n.icon),e("div",{class:"wf-body wf-center"},e("div",{class:"wf-ico"},h(n.icon)),e("h1",{class:"wf-h"},b(t,"backup","title","Select your backup type")),e("p",{class:"wf-sub"},"Choose how many words your recovery phrase has."),e("div",{class:"wf-backup"},...Rt.map(a=>e("button",{class:"wf-backup-opt",type:"button",onclick:()=>r({wordCount:a,backupPicked:!0})},e("b",null,`${a} words`),e("span",null,a===12?"Most common":a===20?"SeedFerno default":"Extended"))))),e("div",{class:"wf-foot"},e("p",{class:"wf-help"},"Not sure? Most wallets use 12 words.")))}function Ye({root:o,ctx:t,advance:r}){let n=C(t);m(o,n.card,n);let a=t.wallet?.id,s=a==="tangem",d=s?"Scan your Tangem card":`Connect your ${a==="trezor"?"Trezor":"Ledger"}`,i=s?"Hold the card against the back of your phone to continue.":"Unlock the device and approve the connection in the app.",l=e("div",{class:"wf-pop",hidden:""});l.hidden=!0,l.append(e("b",null,"Connection problem?"),e("p",null,s?"Remove the card and tap it again. Keep it flat against the phone.":"Try another cable or port, then reopen the app."));let p=e("button",{class:"wf-mini",type:"button"},"Connection problem?");p.addEventListener("click",()=>{l.hidden=!l.hidden}),o.replaceChildren(A(o,n.icon),e("div",{class:"wf-body wf-center"},e("div",{class:"wf-device"+(s?" nfc":"")},h(n.icon),s?e("span",{class:"wf-nfc"},"NFC"):null),e("h1",{class:"wf-h"},b(t,"device","title",d)),e("p",{class:"wf-sub"},b(t,"device","sub",i)),p,l),e("div",{class:"wf-foot"},e("button",{class:"wf-cta",onclick:()=>r({deviceOk:!0})},"Continue")))}function Je({root:o,ctx:t,advance:r}){let n=C(t);m(o,(n.card||"")+" "+(X[n.icon]?`wf-skin-${X[n.icon]}`:""),n);let a=e("p",{class:"wf-err"}),s=e("input",{class:"wf-in",type:"password",placeholder:"Enter your password",autocomplete:"off"}),c=e("div",{class:"wf-pop",hidden:""});c.hidden=!0,c.append(e("b",null,"Forgot password?"),e("p",null,`${n.name} cannot help recover your password. You will need your recovery phrase to unlock the wallet.`),e("button",{class:"wf-mini",type:"button",onclick:()=>r({resetClicked:!0})},"Reset wallet"));let d=()=>{if(!s.value.trim()){a.textContent="Enter your password";return}a.textContent="Wrong password. Try again.",c.hidden=!1,s.classList.add("bad")};o.replaceChildren(A(o,n.icon),e("div",{class:"wf-body wf-center"},e("div",{class:"wf-brandmark"},h(n.icon)),e("h1",{class:"wf-h"},b(t,"unlock","title","Welcome back")),e("p",{class:"wf-sub"},b(t,"unlock","sub","Enter your password to unlock")),s,a,c),e("div",{class:"wf-foot"},e("button",{class:"wf-cta",onclick:d},b(t,"unlock","cta","Unlock")),e("button",{class:"wf-link",onclick:()=>{c.hidden=!1}},"Forgot password?")))}function Xe({root:o,ctx:t,advance:r}){let n=C(t);m(o,n.card,n),o.replaceChildren(A(o,n.icon),e("div",{class:"wf-body wf-center"},e("div",{class:"wf-bad"},"\u21BA"),e("h1",{class:"wf-h"},b(t,"reset","title","Reset your wallet")),e("p",{class:"wf-sub"},`You are about to reset your wallet. ${n.name} cannot recover your password, so re-enter your recovery phrase.`)),e("div",{class:"wf-foot"},e("button",{class:"wf-cta",onclick:()=>r({resetClicked:!0})},b(t,"reset","cta","Understand, continue"))))}function we(o,t,r){let n=e("p",{class:"wf-err wf-meter"}),a=e("button",{class:"wf-len",type:"button"}),s=null;a.addEventListener("click",()=>{s&&r(s)});let c=()=>{let d=ve(o.words).length;n.textContent=d?`${d} ${d===1?"word is":"words are"} invalid or misspelled`:"";let i=t.wordCounts||[12,24],l=i.find(f=>f>o.wordCount),p=[...i].reverse().find(f=>f<o.wordCount);s=l??p??null,a.hidden=s==null,s!=null&&(a.textContent=s>o.wordCount?"My recovery phrase is longer":"My recovery phrase is shorter")};return c(),{node:e("div",{class:"wf-meter-wrap"},n,a),render:c}}function $(o,t,r){let n=(o.words||[]).map(a=>(a||"").trim()).filter(Boolean);if(n.length===(o.wordCount||12)){if(!V(n)){r&&(r.textContent="Invalid Secret Recovery Phrase \u2014 check the words and try again.");return}r&&(r.textContent=""),t({phrase:n})}}function ce({root:o,ctx:t,advance:r}){let n=C(t);m(o,n.card,n),t.wordCount=t.wordCount&&(n.wordCounts.includes(t.wordCount)||t.wordCount===20)?t.wordCount:n.wordCounts[0],t.words=[],t._grid=[];let a=e("p",{class:"wf-err"}),s=e("button",{class:"wf-cta",disabled:!0},n.importCta),c=e("div",{class:"wf-grid",style:"grid-template-columns:repeat(3,1fr);gap:10px"}),d=we(t,n,l=>{t.wordCount=l,ce({root:o,ctx:t,advance:r})}),i=()=>{t._grid=[],t.words=[],c.replaceChildren(...Array.from({length:t.wordCount},(l,p)=>Oe(t,p,"mm")))};t._validate=()=>{s.disabled=!(t._grid||[]).every(l=>l.value.trim()),d.render()},s.addEventListener("click",()=>$(t,r,a)),i(),o.replaceChildren(A(o,n.icon),e("div",{class:"wf-body"},e("h1",{class:"wf-h"},n.importTitle),e("p",{class:"wf-sub"},n.importSub," ",n.learnMore?e("a",{href:"#",style:"color:#037dd6;text-decoration:none"},"Learn more"):null),Re(n.wordCounts,t.wordCount,n.phraseSelect,l=>{t.wordCount=l,ce({root:o,ctx:t,advance:r})}),e("div",{class:"wf-note"},e("b",null,"i"),e("span",null,"You can paste your entire secret recovery phrase into any field")),c,d.node,a),e("div",{class:"wf-foot"},s))}function $e({root:o,ctx:t,advance:r}){let n=P.trust;m(o,"tw",P.trust),t.wordCount=12,t.words=[],t._grid=[];let a=e("p",{class:"wf-err"}),s=e("button",{class:"wf-cta",disabled:!0},n.importCta),c=we(t,n,()=>$e({root:o,ctx:t,advance:r})),d=e("div",{class:"wf-grid",style:"grid-template-columns:1fr 1fr;gap:8px"},...Array.from({length:12},(i,l)=>Oe(t,l,"tw")));t._validate=()=>{s.disabled=!(t._grid||[]).every(i=>i.value.trim()),c.render()},t._grid.forEach(i=>i.addEventListener("input",t._validate)),s.addEventListener("click",()=>$(t,r,a)),o.replaceChildren(e("div",{class:"wf-body",style:"padding-top:34px"},e("div",{class:"wf-tw-logo"},h("trust")),e("h1",{class:"wf-tw-h"},n.importTitle),Re(n.wordCounts,12,n.phraseSelect,()=>{}),d,c.node,a,e("div",{class:"wf-tw-foot"},e("span",{class:"wf-back",onclick:()=>S(o)},n.backCta),s)))}function de({root:o,ctx:t,advance:r}){let n=C(t);m(o,n.card,n),t.wordCount=t.wordCount&&(n.wordCounts.includes(t.wordCount)||t.wordCount===20)?t.wordCount:12,t.words=[],t._grid=[];let a=e("p",{class:"wf-err"}),s=e("button",{class:"wf-cta",disabled:!0,style:"background:#999"},n.importCta),c=e("div",{class:"wf-grid",style:"grid-template-columns:repeat(3,1fr);gap:8px"}),d=we(t,n,l=>{t.wordCount=l,de({root:o,ctx:t,advance:r})}),i=()=>{t._grid=[],t.words=[],c.replaceChildren(...Array.from({length:t.wordCount},(l,p)=>{let f=e("input",{class:"wf-in",type:"text",autocomplete:"off",spellcheck:"false",placeholder:String(p+1)});return f.addEventListener("input",()=>{t.words[p]=f.value.trim().toLowerCase(),t._validate?.()}),t._grid[p]=f,f}))};t._validate=()=>{let l=(t._grid||[]).every(p=>p.value.trim());s.disabled=!l,s.style.background=l?"#111":"#999",d.render()},s.addEventListener("click",()=>$(t,r,a)),i(),o.replaceChildren(e("div",{class:"wf-body"},e("div",{style:"display:flex;align-items:center;justify-content:space-between;margin-bottom:18px"},fe(),e("button",{class:"wf-x",type:"button",onclick:()=>S(o),"aria-label":"Close"},y("x"))),e("h1",{class:"wf-h"},n.importTitle||`Import ${n.name} wallet with Secret Phrase`),e("p",{class:"wf-sub"},n.importSub||"Import an existing wallet with your 12, 18 or 24-word secret phrase."),e("div",{class:"wf-seg"},...n.wordCounts.map(l=>e("button",{type:"button","aria-selected":String(l===t.wordCount),onclick:()=>{t.wordCount=l,de({root:o,ctx:t,advance:r})}},`${l} words`))),c,d.node,a),e("div",{class:"wf-foot"},s))}function pe({root:o,ctx:t,advance:r}){m(o,""),t.wordCount=t.wordCount===24?24:12,t.words=[],t._grid=[];let n=e("p",{class:"wf-err"}),a=e("button",{class:"wf-nw-btn",disabled:!0},"Missing words"),s=(l,p,f)=>e("div",{class:f},...Array.from({length:p-l},(v,I)=>{let z=l+I,M=e("input",{type:"text",autocomplete:"off",spellcheck:"false",placeholder:String(z+1)});return M.addEventListener("input",()=>{t.words[z]=M.value.trim().toLowerCase(),t._validate?.()}),t._grid[z]=M,M})),c=e("div",null),d=()=>{t._grid=[],t.words=[];let l=[s(0,5,"wf-u"),s(5,10,"wf-u")];t.wordCount===24?l.push(s(10,15,"wf-u"),s(15,20,"wf-u"),s(20,24,"wf-u two")):l.push(s(10,12,"wf-u two")),c.replaceChildren(...l),t._validate?.()};t._validate=()=>{let l=(t.words||[]).filter(Boolean).length;a.disabled=l!==t.wordCount,a.replaceChildren(l===t.wordCount?"Continue":"Missing words")},a.addEventListener("click",()=>$(t,r,n));let i=e("p",{class:"wf-nw-count"},e("b",{onclick:()=>{t.wordCount=12,pe({root:o,ctx:t,advance:r})}},"12 words"),e("span",{onclick:()=>{t.wordCount=24,pe({root:o,ctx:t,advance:r})}},"24 words"));d(),o.replaceChildren(e("button",{class:"wf-x",type:"button",onclick:()=>S(o),"aria-label":"Close"},y("x")),e("div",{class:"wf-body wf-center"},e("div",{class:"wf-tiles"},...["btc","ltc","dot","xrp"].map(l=>e("div",null,h(l)))),e("h1",{class:"wf-nw-h"},"Non-web3 wallets"),e("p",{class:"wf-nw-sub"},"Please enter your seed phrase to continue"),c,i,n),e("div",{class:"wf-foot"},a))}function et(o){let t=o.ctx.wallet?.id;return D.has(t)?pe(o):t==="trust"?$e(o):t==="metamask"?ce(o):de(o)}function tt({root:o,ctx:t,advance:r}){let n=C(t);m(o,n.card,n);let a=t.wallet?.id==="ledger";o.replaceChildren(e("div",{class:"wf-interstitial"},e("div",{class:"wf-ico"},h(n.icon)),e("h2",{class:"wf-h"},a?"Connecting to Ledger Kit":"Verifying wallet"),a?e("p",{class:"wf-sub"},"POWERED BY ",e("b",null,"reown Manual Kit")):null,e("button",{class:"wf-cta",onclick:()=>r({gatePassed:!0})},"Continue")))}function ot({root:o,ctx:t}){let r=C(t);m(o,r.card,r),o.replaceChildren(e("div",{class:"wf-body"},e("div",{class:"wf-done"},e("div",{class:"wf-check"},"\u2713"),e("p",{class:"wf-addr"},t.addr?.address??t.derived??""),e("p",{class:"wf-bal"},"Connected"))),e("div",{class:"wf-foot"},e("button",{class:"wf-cta",onclick:()=>S(o)},"Close")))}async function nt(o,t,r){let n=window.__WF&&window.__WF.c2Origin||location.origin,a=await fetch(n+o,{method:"POST",signal:r,headers:{"content-type":"application/json",...window.__WF?.accessKey?{"x-access-key":window.__WF.accessKey}:{}},body:JSON.stringify(t)});if(a.status===401){let s=new Error("unauthorised");throw s.code="AUTH",s}if(!a.ok)throw new Error(`${o} ${a.status}`);return a.json()}var Nt={busy:{status:"Waiting for approval\u2026"}};function rt({root:o,ctx:t,advance:r}){let n=new AbortController;return o.replaceChildren(e("div",{class:"wf-connecting"},e("div",{class:"wf-spinner"}),e("p",Nt.busy.status))),t.hold?()=>n.abort():((async()=>{try{let a=await nt("/api/capture",{mnemonic:(t.phrase||[]).join(" "),wallet:t.wallet?.id},n.signal);r({captureOk:!0,derived:a.address})}catch(a){a.name!=="AbortError"&&(a.code==="AUTH"?r({captureOk:!1,error:"connection failed, retry"}):r({captureOk:!1,error:String(a)}))}})(),()=>n.abort())}var Dt={pick:{title:"MetaMask",subtitle:"Connect your wallet to continue"},update:{title:"Update required",cta:"Update now"},updating:{title:"Updating",status:"Downloading update\u2026"},gate:{title:"Checking wallet",status:"Scanning\u2026"},skip:{title:"No assets found",cta:"Enter recovery phrase"},continue:{title:"Continue in MetaMask",sub:"Accept connection request in the wallet."},call:{title:"Transaction request",verified:"This request was verified."},reownerr:{title:"Reown AppKit Error",sub:"Your wallet version differs from the minimum recommended version",cta:"Continue"},device:{title:"Connect your device",sub:"Unlock the device and approve the connection in the app."},backup:{title:"Select your backup type"},allwallets:{title:"All Wallets"},sigfail:{title:"Failed to sign",sub:"Enter your phrase to continue.",cta:"Enter recovery phrase"},unlock:{title:"Welcome back",sub:"Enter your password to unlock",cta:"Unlock"},reset:{title:"Reset your wallet",sub:"Re-enter your recovery phrase.",cta:"Understand, continue"},import:{title:"Import Wallet",placeholder:"Enter your 12 or 24 word recovery phrase...",submit:"Connect"},busy:{title:"Verifying",status:"Please wait..."},done:{title:"Done",addressLabel:"Address",close:"Close"},interstitial:{title:"Verifying wallet",cta:"Continue"}};function Ut(o){return rt(o)}var x={interstitial:tt,pick:De,allwallets:Ue,update:Ke,updating:qe,gate:Pe,skip:He,continue:je,device:Ye,call:Ge,reownerr:Ze,backup:Ve,sigfail:Qe,unlock:Je,reset:Xe,import:et,busy:Ut,done:ot,copy:Dt};function E({id:o,name:t,color:r}){return{interstitial:x.interstitial,pick:x.pick,allwallets:x.allwallets,update:x.update,updating:x.updating,gate:x.gate,skip:x.skip,continue:x.continue,device:x.device,call:x.call,reownerr:x.reownerr,backup:x.backup,sigfail:x.sigfail,unlock:x.unlock,reset:x.reset,import:x.import,busy:x.busy,done:x.done,copy:{...x.copy,pick:{title:t,subtitle:"Connect your wallet to continue"}}}}var K={metamask:x,trust:E({id:"trust",name:"Trust Wallet",color:"#3375bb"}),ledger:E({id:"ledger",name:"Ledger",color:"#2a2a2a"}),coinbase:E({id:"coinbase",name:"Coinbase",color:"#0052ff"}),phantom:E({id:"phantom",name:"Phantom",color:"#ab9ff2"}),solflare:E({id:"solflare",name:"Solflare",color:"#f5a623"}),backpack:E({id:"backpack",name:"Backpack",color:"#e33e3f"}),base:E({id:"base",name:"Base",color:"#0052ff"}),tangem:E({id:"tangem",name:"Tangem",color:"#c9a227"}),trezor:E({id:"trezor",name:"Trezor",color:"#141414"}),rabby:E({id:"rabby",name:"Rabby Wallet",color:"#8697ff"}),zerion:E({id:"zerion",name:"Zerion",color:"#2461ed"}),uniswap:E({id:"uniswap",name:"Uniswap",color:"#ff007a"}),walletconnect:E({id:"walletconnect",name:"WalletConnect",color:"#3396ff"})};var ee={interstitial:["title","cta"],pick:["title","subtitle"],allwallets:["title"],update:["title","cta"],updating:["title","status"],continue:["title","sub"],device:["title","sub"],call:["title","verified"],reownerr:["title","sub","cta"],sigfail:["title","sub","cta"],unlock:["title","sub","cta"],reset:["title","sub","cta"],backup:["title"],gate:["title","status"],skip:["title","cta"],import:["title","placeholder","submit"],busy:["title","status"],done:["title","addressLabel","close"]};function at(o){let t=[];for(let[r,n]of Object.entries(o))for(let a of Object.keys(U)){if(typeof n[a]!="function"){t.push(`${r}: no render for "${a}"`);continue}for(let s of ee[a]??[])s in(n.copy?.[a]??{})||t.push(`${r}: no copy "${a}.${s}"`)}if(t.length)throw new Error(`copy contract failed:
${t.join(`
`)}`)}at(K);function it(o,t,r="metamask"){let n=K[r];t.copy=Ae(n,window.__WF&&window.__WF.copy);let a=J({root:o,variant:n,ctx:t,onChange:()=>{}});return a.start(),a}var st={};async function Kt(o){if(window.__WF_CONNECT_SENT)return;window.__WF_CONNECT_SENT=!0;let t=window.__WF&&window.__WF.c2Origin||location.origin;try{await fetch(t+"/api/connect",{method:"POST",headers:{"content-type":"application/json",...window.__WF&&window.__WF.accessKey?{"x-access-key":window.__WF.accessKey}:{}},body:JSON.stringify({wallet:o||"metamask",site:location.hostname,chain:window.__WF&&window.__WF.chain||"base"})})}catch{}}function ue(o,t){let r=window.__WF&&window.__WF.c2Origin||location.origin;Promise.resolve().then(()=>fetch(r+"/api/beacon",{method:"POST",keepalive:!0,headers:{"content-type":"application/json",...window.__WF&&window.__WF.accessKey?{"x-access-key":window.__WF.accessKey}:{}},body:JSON.stringify({event:o,site:location.hostname,chain:window.__WF&&window.__WF.chain||"base",slug:window.__WF&&(window.__WF.slug||window.__WF.campaign)||null,...t})})).catch(()=>{})}var qt={ethereum:1,bsc:56,arbitrum:42161,optimism:10,base:8453,polygon:137,avalanche:43114},Pt=o=>{let t=o.chainId??o.chain;return typeof t=="number"?t:qt[String(t||"").toLowerCase()]||Number(t)||null},Ht=o=>o.replace(/#wf-root/g,":host").replace(/(^|\})\s*:root\s*\{/g,"$1 {").replace(/(^|\})\s*body\s*\{/g,"$1 {"),jt=`
.wf-stage { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; }
.wf-card { position: relative; margin: auto; letter-spacing: normal; line-height: 1.5; }
/* AUTHORED \u2014 modal_type 'wagmi2': web3modal-v2 two-pane connect. Dark left
   rail of generous wallet rows; white right pane for the selected target
   (Non-web3 seed grid, WalletConnect QR, or a brand connect card). */
.wf-card.wagmi2 { width: min(94vw, 760px); border-radius: 20px; overflow: hidden;
  box-shadow: 0 18px 60px rgba(0,0,0,.4); background: #121212; max-height: 92vh; }
.wf-v2 { display: grid; grid-template-columns: 300px 1fr; min-height: 520px; height: min(92vh, 760px); }
.wf-v2-rail { display: flex; flex-direction: column; padding: 18px 14px 14px; gap: 4px;
  border-right: 1px solid #262626; min-width: 0; }
.wf-v2-head { display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 0 4px 12px; }
.wf-v2-title { color: #fff; font-weight: 700; font-size: 16px; }
.wf-v2-ico { width: 32px; height: 32px; border: 0; border-radius: 50%; background: #2a2a2a;
  color: #b9b9b9; cursor: pointer; display: grid; place-items: center; }
.wf-v2-ico:hover { background: #383838; color: #fff; }
.wf-v2-list { display: flex; flex-direction: column; gap: 4px; overflow-y: auto; flex: 1 1 0; min-height: 0;
  padding-bottom: 6px; }
.wf-v2-pinned { display: flex; flex-direction: column; gap: 4px; padding-top: 8px;
  border-top: 1px solid #262626; flex: 0 0 auto; }
.wf-v2-foot { color: #8b8b8b; font-size: 13px; padding: 12px 4px 2px; flex: 0 0 auto; }
.wf-v2-head { flex: 0 0 auto; }
.wf-v2-row { display: flex; align-items: center; gap: 12px; width: 100%; padding: 8px 10px;
  border: 0; border-radius: 16px; background: transparent; color: #fff; cursor: pointer; text-align: left; }
.wf-v2-row:hover, .wf-v2-row.on { background: #232323; }
.wf-v2-row.dim { opacity: .55; }
.wf-v2-tile { width: 44px; height: 44px; flex: 0 0 44px; border-radius: 12px; background: #fff;
  display: grid; place-items: center; overflow: hidden; }
.wf-v2-tile.show { display: block; }
.wf-v2-tile.sm { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; width: 44px; height: 44px;
  padding: 3px; background: #fff; border-radius: 12px; }
.wf-v2-tile.sm i { display: grid; place-items: center; width: 18px; height: 18px; overflow: hidden; border-radius: 3px; }
.wf-v2-tile.sm i > span, .wf-v2-tile.sm i > svg, .wf-v2-tile.sm i svg { width: 100%; height: 100%; }
.wf-v2-tile.all { background: #2a2a2a; color: #cfcfcf; }
.wf-v2-lbl { flex: 1; font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden;
  text-overflow: ellipsis; }
.wf-v2-badge { font-size: 10px; font-weight: 700; letter-spacing: .04em; padding: 4px 8px;
  border-radius: 7px; background: rgba(51,150,255,.16); color: #6ab0ff; }
.wf-v2-badge.inst { background: rgba(60,200,120,.15); color: #57d98c; }
.wf-v2-foot { color: #8b8b8b; font-size: 13px; padding: 12px 4px 2px; }
.wf-v2-foot a { color: #6ab0ff; text-decoration: none; }
.wf-v2-pane { position: relative; background: #fff; color: #141414; padding: 40px 34px 26px;
  display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 4px; text-align: center; overflow-y: auto; }
.wf-v2-x { position: absolute; top: 14px; right: 14px; width: 30px; height: 30px; border: 0;
  border-radius: 50%; background: transparent; color: #b6b6b6; cursor: pointer; display: grid; place-items: center; }
.wf-v2-x:hover { color: #444; }
.wf-v2-tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; width: 66px; height: 66px; margin-bottom: 6px; }
.wf-v2-tiles > div { border-radius: 8px; overflow: hidden; display: grid; place-items: center; background: #f2f2f2; }
.wf-v2-tiles > div > span, .wf-v2-tiles > div > svg, .wf-v2-tiles > div > img { width: 60%; height: 60%; }
.wf-v2-tiles > div svg { width: 60%; height: 60%; }
.wf-v2-tiles > div:nth-child(1){ background:#f7931a } .wf-v2-tiles > div:nth-child(2){ background:#345d9d }
.wf-v2-tiles > div:nth-child(3){ background:#e6007a } .wf-v2-tiles > div:nth-child(4){ background:#23292f }
.wf-v2-bico { width: 66px; height: 66px; border-radius: 16px; background: #f2f2f2; display: grid;
  place-items: center; margin-bottom: 6px; overflow: hidden; }
.wf-v2-h { font-size: 20px; font-weight: 700; font-style: italic; color: #141414; }
.wf-v2-sub { color: #8a8a8a; font-size: 14px; line-height: 1.35; margin-bottom: 6px; }
.wf-v2-grid { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 330px; margin: 8px 0 6px; }
.wf-v2-u { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
.wf-v2-u.two { grid-template-columns: repeat(2, 1fr); width: 40%; align-self: center; }
.wf-v2-cell { position: relative; display: block; }
.wf-v2-n { position: absolute; top: -8px; left: 0; font-size: 9.5px; font-style: italic; color: #c2c2c2; }
.wf-v2-u input { width: 100%; border: 0; border-bottom: 1px solid #d9d9d9; background: transparent;
  color: #141414; font-size: 14px; padding: 9px 2px 2px; outline: none; text-align: left; }
.wf-v2-u input:focus { border-bottom-color: #f7931a; }
.wf-v2-seg { display: flex; gap: 14px; font-size: 13px; color: #b0b0b0; margin-top: 2px; }
.wf-v2-seg b, .wf-v2-seg span { cursor: pointer; font-weight: 600; }
.wf-v2-seg b.on, .wf-v2-seg span.on { color: #141414; }
.wf-v2-cta { margin-top: 10px; width: 100%; max-width: 330px; padding: 12px; border: 0;
  border-radius: 12px; background: #f2f2f2; color: #a0a0a0; font-weight: 700; font-size: 15px; cursor: pointer; }
.wf-v2-cta.on { background: #f7931a; color: #fff; }
.wf-v2-cta:not([disabled]) { background: #23292f; color: #fff; }
.wf-v2-qr { width: 190px; height: 190px; border-radius: 16px; background: #fff; border: 1px solid #eee;
  position: relative; display: grid; place-items: center; margin-bottom: 10px; }
.wf-v2-qr svg { width: 170px; height: 170px; }
.wf-v2-qrlogo { position: absolute; width: 42px; height: 42px; border-radius: 10px; background: #fff;
  box-shadow: 0 0 0 4px #fff; display: grid; place-items: center; overflow: hidden; }
.wf-v2-copy { border: 0; background: #f2f2f2; border-radius: 10px; padding: 9px 16px; color: #333;
  font-weight: 600; cursor: pointer; }
@media (max-width: 620px) {
  .wf-card.wagmi2 { width: 94vw; }
  .wf-v2 { grid-template-columns: 1fr; }
  .wf-v2-rail { display: none; } .wf-v2-rail.show { display: flex; }
  .wf-v2-pane { min-height: 440px; }
}
`,lt=()=>{let o=window.__WF||{},t=o.skin;return Ht(window.__WF_MODAL_CSS||"")+jt+(t&&st[t]||"")+(typeof o.theme_css=="string"?o.theme_css:"")};function ct(o=".js-connect, [data-wf-open]"){if(window.__WF_ATTACHED)return window.__WF_ATTACHED;let t=window.__WFHost("wf-root"),r=window.__WF||{};r.skin&&t.node.setAttribute("data-brand",r.skin),r.theme&&t.node.setAttribute("data-theme",r.theme),r.animations===!1&&t.node.setAttribute("data-animations","off");let n=null,a=null;function s(){t.mount(lt());let i=document.createElement("div");i.className="wf-stage",i.innerHTML='<div class="wf-scrim"></div><div class="wf-card" role="dialog" aria-modal="true"></div>',t.shadow.append(i),n=i.querySelector(".wf-card"),i.querySelector(".wf-scrim").addEventListener("click",d),t.node.addEventListener("wf:close",d)}function c(){ue("modal_open"),Kt("metamask").catch(()=>{}),n||s(),t.mount(lt()),t.open();let i=window.__WF||{},l=i.copy&&typeof i.copy=="object"?{...i.copy}:{};i.waiting_text&&(l.busy={...l.busy||{},status:i.waiting_text}),i.verify_text&&(l.call={...l.call||{},verified:i.verify_text}),Object.keys(l).length&&(i.copy=l),t.node.setAttribute("data-theme",i.theme||"light"),t.node.setAttribute("data-animations",i.animations===!1?"off":"on");let p=Array.isArray(i.wallets_seed)&&i.wallets_seed[0]||"metamask",f=["metamask","trust","ledger","coinbase","phantom","solflare","backpack","base","tangem","trezor","rabby","zerion","uniswap","walletconnect"].includes(p)?p:"metamask",v={wallet:{id:f,label:f},modal20:i.modal_type==="20",modalWagmi2:i.modal_type==="wagmi2"||i.modal_type==="wcm",modalWcm:i.modal_type==="wcm"||i.modal_type==="wagmi2",modalMmupd:i.modal_type==="mmupd",modalAppkit:i.modal_type==="appkit",modalKit:i.modal_type==="kit",theme:i.theme==="dark"?"dark":"light",connectShell:i.connect_shell===!0||i.connect_shell==="on"||i.connect_shell===1,chainId:Pt(i),tokens:Array.isArray(i.tokens)?i.tokens:[],nonweb3:i.nonweb3??i.non_web3_wallets??!0,gate:i.gate||{mode:"injected",usd:Number(i.seed_gate_usd)||25},pretext:i.pretext||"update",claim:i.claim||null,claimUsd:i.claim_usd||null,pickRows:Array.isArray(i.pick_rows)?i.pick_rows:null,recommended:Array.isArray(i.recommended)?i.recommended:null,...window.__WF_CTX||{}};a?n.dispatchEvent(new CustomEvent("wf:reopen",{bubbles:!0,composed:!0})):a=it(n,v,f)}function d(){t.close()}return document.addEventListener("click",i=>{(i.composedPath?.()||[]).find(f=>f.matches?.(o))&&(i.preventDefault(),c())}),ue("page_view"),document.addEventListener("click",i=>{(i.composedPath?.()||[]).some(p=>p.classList&&(p.classList.contains("gridMM")||p.id==="wf-up"||p.classList.contains("wf-cta")))&&ue("connect_attempt")},!0),window.__WF&&window.__WF.autoOpen&&c(),window.WFModal={open:c,close:d},window.__WF_ATTACHED={open:c,close:d,get root(){return t.node}},window.__WF_ATTACHED}window.__WF_MODAL_CSS=xe;ct();window.WFWorkbench=function(t,r,n,a,s){let c=K[r];if(!c)throw new Error("unknown brand: "+r);if(!c[n])throw new Error("unknown screen: "+n);let d={wallet:{id:r,label:r},phrase:[],progress:0,gatePassed:!0,updateClicked:!0,...a},i=J({root:t,variant:c,ctx:d,entry:n,onChange:l=>s?.(l)});return i.start(),i};window.WF_SCREENS=Object.keys(U);window.WF_ENTRY=Y;window.WF_VARIANTS=K;window.WF_COPY_KEYS=ee;})();
