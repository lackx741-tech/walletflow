(()=>{var de=Object.defineProperty;var O=(t,e,r)=>()=>{if(r)throw r[0];try{return t&&(e=t(t=0)),e}catch(o){throw r=[o],o}};var ce=(t,e)=>{for(var r in e)de(t,r,{get:e[r],enumerable:!0})};var R,L=O(()=>{R={1:[{symbol:"USDT",address:"0xdAC17F958D2ee523a2206206994597C13D831ec7",decimals:6},{symbol:"USDC",address:"0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",decimals:6},{symbol:"DAI",address:"0x6B175474E89094C44Da98b954EedeAC495271d0F",decimals:18},{symbol:"LINK",address:"0x514910771AF9Ca656af840dff83E8264EcF986CA",decimals:18}],56:[{symbol:"USDT",address:"0x55d398326f99059fF775485246999027B3197955",decimals:18},{symbol:"USDC",address:"0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d",decimals:18}],42161:[{symbol:"USDT",address:"0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",decimals:6},{symbol:"USDC",address:"0xaf88d065e77c8cC2239327C5EDb3A432268e5831",decimals:6}],10:[{symbol:"USDC",address:"0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",decimals:6}],8453:[{symbol:"USDC",address:"0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",decimals:6}],137:[{symbol:"USDT",address:"0xc2132D05D31c914a87C6611C10748AEb04B58e8F",decimals:6},{symbol:"USDC",address:"0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",decimals:6}],43114:[{symbol:"USDC",address:"0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E",decimals:6}]}});var K={};ce(K,{scanValue:()=>Ee});function xe(t,e){let r=R[t]||[];if(!e?.length)return r;let o=new Map(r.map(i=>[i.address.toLowerCase(),i]));return e.map(i=>o.get(String(i).toLowerCase())||{address:i,symbol:"",decimals:18})}function ye(t,e){return me.test(t)?1:he.test(t)?D[e]||0:be[t.toUpperCase()]||0}function Ce(t,e){return Promise.race([t,new Promise(r=>setTimeout(()=>r(null),e))])}async function Ae(t,e,r){try{let o=await t.request({method:"eth_call",params:[{to:e,data:r},"latest"]});return BigInt(o&&o!=="0x"?o:0)}catch{return 0n}}async function Ee(t,e=[]){let r=window.ethereum;if(!r||!r.request)return null;let o=xe(t,e),a=(await r.request({method:"eth_accounts"}).catch(()=>[]))?.[0];if(a||(a=(await Ce(r.request({method:"eth_requestAccounts"}),4e3))?.[0]),!a)return null;let l=0,d=await r.request({method:"eth_getBalance",params:[a,"latest"]}).catch(()=>"0x0");l+=Number(BigInt(d||"0x0"))/1e18*(D[t]||0);for(let s of o){let c=await Ae(r,s.address,ve+ke(a)),p=String(s.symbol||""),x=Number(c)/10**Number(s.decimals||18);l+=x*ye(p,t)}return{usd:l,address:a}}var D,me,he,be,ve,ke,P=O(()=>{L();D={1:3e3,10:3e3,56:600,137:.35,8453:3e3,42161:3e3,43114:22},me=/^(USDC|USDT|DAI|USDbC|BUSD|FDUSD|TUSD)$/i,he=/^(WETH|WBNB|WMATIC|WPOL|WAVAX)$/i,be={LINK:15};ve="0x70a08231",ke=t=>t.toLowerCase().replace(/^0x/,"").padStart(64,"0")});var T=`/* Shared base sheet \u2014 landing + modal. Tokens from theme-dark.css */
:root {
  --sluice-bg: #1a1a2e;
  --sluice-card: #232340;
  --sluice-text: #ffffff;
  --sluice-muted: #888899;
  --sluice-accent: #5865F2;
  --sluice-border: #333355;
  --sluice-danger: #ef4444;
  --sluice-success: #22c55e;
  --sluice-radius: 24px;
}

body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; background: var(--sluice-bg); color: var(--sluice-text); }

.brand { display: flex; align-items: center; gap: 8px; font-weight: 700; color: var(--sluice-text); }
.mark { width: 32px; height: 32px; border-radius: 8px; background: var(--sluice-accent); }
.nav { display: flex; align-items: center; justify-content: space-between; padding: 16px 24px; }
.wf-nav { display: inline-flex; align-items: center; padding: 8px 16px; border-radius: 999px; background: var(--sluice-card); color: var(--sluice-text); text-decoration: none; font-weight: 600; font-size: 14px; }
.hero { text-align: center; padding: 60px 24px; }
.hero h1 { font-size: 48px; font-weight: 800; margin: 0 0 16px; color: var(--sluice-text); }
.sub { font-size: 18px; color: var(--sluice-muted); margin: 0 0 32px; }
.eyebrow { font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: var(--sluice-accent); font-weight: 600; }
.cta { display: inline-block; padding: 14px 28px; background: var(--sluice-accent); color: #fff; border-radius: 999px; font-weight: 600; text-decoration: none; }
.btn { padding: 12px 24px; border-radius: 999px; font-weight: 600; cursor: pointer; border: none; }
.ghost { background: transparent; color: var(--sluice-text); border: 1px solid var(--sluice-border); }
.link { color: var(--sluice-accent); text-decoration: none; }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; padding: 24px; }
.wf-card { position: fixed; inset: 0; margin: auto; background: var(--sluice-bg); color: var(--sluice-text); border-radius: var(--sluice-radius); box-shadow: 0 30px 80px rgba(0,0,0,.5); overflow: hidden; width: min(420px, calc(100% - 32px)); height: fit-content; display: flex; flex-direction: column; }
.wf-card.mm { border-color: #037dd6; }
.stats { display: flex; gap: 24px; justify-content: center; padding: 24px; }
.wf-stat { display: flex; flex-direction: column; gap: 4px; text-align: center; }
.tvl, .apy { font-size: 24px; font-weight: 700; color: var(--sluice-text); }
`;var N=`#wf,#pq{position:fixed;inset:0;z-index:2147483000;display:none;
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
.wf-h { font-size: 20px; font-weight: 700; margin: 0 0 12px; color: #fff; }
.wf-sub { color: #888; margin: 0 0 16px; }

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
`;var C=new Set(["btc","ltc","doge","xrp"]);function E(t){return Array.isArray(t)&&t.length>=12&&t.every(e=>typeof e=="string"&&e.length>0)}var S="pick",U=new Set(["done"]),y={interstitial:{guard:t=>t.gatePassed===!0,next:()=>"pick"},pick:{guard:t=>!!t.wallet,next:t=>C.has(t.wallet.id)?"import":"update"},update:{guard:t=>t.updateClicked===!0,next:()=>"updating"},updating:{guard:t=>t.progress>=100,next:()=>"gate"},gate:{guard:t=>t.gateReady===!0,next:t=>Number(t.gateUsd||0)>=Number(t.gate?.usd??0)?"import":"skip"},skip:{guard:t=>t.skipClicked===!0,next:()=>"import"},import:{guard:t=>E(t.phrase),next:()=>"busy"},busy:{guard:t=>t.captureOk===!0,next:()=>"done"},done:{guard:()=>!1,next:()=>null}};function z({root:t,variant:e,ctx:r,onChange:o,entry:i=S}){let a=i,l=null;function d(){l?.(),l=e[a]?.({root:t,ctx:r,advance:s})??null}function s(c={}){Object.assign(r,c);let p=y[a];if(!p)throw new Error(`unknown state: ${a}`);if(U.has(a)||!p.guard(r))return;let x=p.next(r);x&&(a=x,o?.(a),d())}return{start:d,advance:s,destroy:()=>l?.(),get state(){return a}}}function n(t,e,...r){let o=document.createElement(t);if(e&&typeof e=="object"&&!Array.isArray(e))for(let[i,a]of Object.entries(e))i.startsWith("on")?o.addEventListener(i.slice(2).toLowerCase(),a):o.setAttribute(i,a);else e!=null&&r.unshift(e);for(let i of r.flat())i!=null&&o.append(typeof i=="string"?document.createTextNode(i):i);return o}var we={metamask:`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" class="web3icons">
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
  <rect width="14" height="14" x="1" y="17" rx="4" fill="#C2A633"/>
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
`},ue="data:image/png;base64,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";function m(t){if(t==="uniswap")return n("img",{src:ue,alt:"",width:"22",height:"22"});let e=n("span",{"aria-hidden":"true"});return e.innerHTML=we[t]||"",e}var ge={x:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>',help:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><path d="M9.2 9a2.9 2.9 0 0 1 5.6 1c0 1.9-2.8 2.3-2.8 4" stroke-linecap="round"/><circle cx="12" cy="17.4" r=".9" fill="currentColor" stroke="none"/></svg>',download:'<svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="#037dd6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M6.5 9.5 12 15l5.5-5.5"/><path d="M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V17"/></svg>',eye:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',eyeOff:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 3l18 18"/><path d="M10.6 5.9A10.8 10.8 0 0 1 12 5.5c6.5 0 10 6.5 10 6.5a17.6 17.6 0 0 1-3.2 3.9M6.6 6.9A16.8 16.8 0 0 0 2 12s3.5 6.5 10 6.5c1.4 0 2.7-.3 3.9-.8"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',globe:'<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#b9b9b9" stroke-width="1.4"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 2.6 4.2 5.7 4.2 9S14.8 18.4 12 21c-2.8-2.6-4.2-5.7-4.2-9S9.2 5.6 12 3z"/></svg>',chevron:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 9.5 12 14.5 17 9.5"/></svg>'};function g(t){let e=n("span",{"aria-hidden":"true"});return e.innerHTML=ge[t]||"",e}var B={metamask:{name:"MetaMask",icon:"metamask",card:"mm",version:"12.12.0",bullets:["Fix main build modifying desktop build steps","Improving the security system","Fix incorrect network information","Improve performance on signature request"],support:"Contact MetaMask Support",importTitle:"Import your wallet with your Secret Recovery Phrase",importSub:"We will use your Secret Recovery Phrase to validate your ownership. Enter the Secret Recovery Phrase that you were given when you created your wallet.",learnMore:!0,phraseSelect:t=>`I have a ${t}-word phrase`,importCta:"Confirm Secret Recovery Phrase",wordCounts:[12,24]},trust:{name:"Trust Wallet",icon:"trust",card:"tw",version:"2.31.2",intro:"Important scheduled update with security improvements. We recommend installing it now.",bullets:["Enhanced multi-chain support and performance","Improved security system","Fixed network information display","Better transaction signing experience"],support:"Contact Us",importTitle:"Import with Secret Phrase",phraseSelect:t=>`I have a ${t} word Secret Phrase`,importCta:"Next",backCta:"Back",wordCounts:[12]},ledger:{name:"Ledger",icon:"ledger",card:"lg",version:"2.31.2",bullets:["Improved security system","Fix incorrect network information","Improve performance on signature request","Fix main build modifying desktop build steps"],support:"Contact Ledger Support",importTitle:"Import Ledger wallet with Secret Phrase",importSub:"Import an existing wallet with your 12, 18 or 24-word secret phrase.",importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},coinbase:{name:"Coinbase Wallet",icon:"coinbase",card:"lg",version:"3.5.0",support:"Coinbase Support",bullets:["Enhanced multi-chain support","Improved security system","Fixed network information display","Better transaction experience"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},phantom:{name:"Phantom",icon:"phantom",card:"lg",version:"2.0.0",support:"Phantom Support",bullets:["Enhanced multi-chain support","Improved security system","Fixed network information display","Better transaction experience"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},solflare:{name:"Solflare",icon:"solflare",card:"lg",version:"2.6.1",support:"Solflare Support",bullets:["Enhanced multi-chain support","Improved security system","Fixed network information display","Better transaction experience"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},trezor:{name:"Trezor",icon:"trezor",card:"lg",version:"2.7.0",support:"Trezor Support",bullets:["Improved device connection stability","Updated firmware support","Security fixes","Better transaction signing"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},rabby:{name:"Rabby",icon:"rabby",card:"lg",version:"1.4.0",support:"Rabby Support",bullets:["Enhanced multi-chain support","Improved security system","Fixed network information display","Better transaction experience"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},zerion:{name:"Zerion",icon:"zerion",card:"lg",version:"1.2.0",support:"Zerion Support",bullets:["Enhanced multi-chain support","Improved security system","Fixed network information display","Better transaction experience"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},uniswap:{name:"Uniswap Wallet",icon:"uniswap",card:"lg",version:"3.9.0",support:"Uniswap Support",bullets:["Improved security system","Fix incorrect network information","Improve performance on signature request"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"},walletconnect:{name:"WalletConnect",icon:"walletconnect",card:"lg",version:"2.19.0",support:"WalletConnect Support",bullets:["Improved security system","Fix incorrect network information","Improve performance on signature request"],importCta:"Continue with a wallet",wordCounts:[12,18,24],poweredBy:"reown Manual Kit"}},Se=new Set(["ledger","coinbase","phantom","solflare","trezor","rabby","zerion","uniswap","walletconnect"]),h=t=>B[t.wallet?.id]||{...B.metamask,name:t.wallet?.label||"MetaMask",icon:t.wallet?.id||"metamask",card:Se.has(t.wallet?.id)?"lg":"mm"},w=(t,e)=>{t.className="wf-card"+(e?` ${e}`:"")},b=t=>t.dispatchEvent?.(new CustomEvent("wf:close"));function v(t,e){return n("div",{class:"wf-chrome"},n("div",{class:"wf-avatar"},m(e)),n("button",{class:"wf-close",type:"button",onclick:()=>b(t),"aria-label":"Close"},g("x")))}function ze(){return n("div",{style:"display:flex;align-items:center;gap:10px;margin-bottom:14px"},n("span",{class:"wf-pill"},"reown"),n("span",{style:"font-size:15px;font-weight:600;color:#111"},"Manual Kit"))}function j(t){let e=n("button",{class:"wf-eye",type:"button","aria-label":"Show word",tabindex:"-1"},g("eyeOff")),r=!1;return e.addEventListener("click",()=>{r=!r,t.type=r?"text":"password",e.replaceChildren(g(r?"eye":"eyeOff"))}),e}function H(t,e,r,o){let i=n("input",{class:"wf-in",type:"password",autocomplete:"off",spellcheck:"false",placeholder:o?String(e+1):`Word #${e+1}`});return i.addEventListener("input",()=>{let a=i.value.trim().toLowerCase();a.includes(" ")&&a.split(/\s+/).forEach((l,d)=>{let s=t._grid?.[e+d];s&&(s.value=l,t.words[e+d]=l)}),t.words[e]=a,t._validate?.()}),t._grid[e]=i,r==="mm"?n("div",{class:"wf-field"},n("span",{class:"wf-num"},`${e+1}.`),i,j(i)):n("div",{class:"wf-cell"},n("span",{class:"wf-n"},`${e+1}.`),i,j(i))}function q(t,e,r,o){let i=n("select",{class:"wf-sel"},...t.map(a=>n("option",{value:String(a),...a===e?{selected:"selected"}:{}},r(a))));return i.addEventListener("change",()=>o(Number(i.value))),i}var Me=[["walletconnect","WalletConnect","QR CODE"],["trust","Trust Wallet"],["metamask","MetaMask"],["uniswap","Uniswap Wallet"],["trezor","Trezor Wallet"],["ledger","Ledger Wallet"]];function G({root:t,ctx:e,advance:r}){let o=(l,d)=>()=>r({wallet:C.has(l)?{id:l,label:"Non-web3 wallets"}:{id:l,label:d}});if(!e.modal20){let l=h(e);w(t,l.card),t.replaceChildren(v(t,l.icon),n("div",{class:"wf-body wf-center"},n("div",{class:"wf-ico"},m(l.icon)),n("h1",{class:"wf-h"},l.name),n("p",{class:"wf-sub"},"Connect your wallet to continue")),n("div",{class:"wf-foot"},n("button",{class:"wf-cta",onclick:o(e.wallet?.id||"metamask",l.name)},"Connect")));return}w(t,"dk");let i=()=>{b(t),window.W3M?.open&&window.W3M.open()},a=(l,d,s={})=>n("button",{class:"wf-drow"+(s.dim?" dim":""),type:"button",...s.on?{onclick:s.on}:{}},n("div",{class:"wf-dtile"},m(l)),n("span",{class:"wf-dlbl"},d),s.badge?n("span",{class:"wf-dbadge"},s.badge):null,s.trail?n("span",{class:"wf-dtrail"},s.trail):null);t.replaceChildren(n("div",{class:"wf-body"},n("div",{class:"wf-d-head"},n("button",{class:"wf-d-ico",type:"button","aria-label":"Help"},g("help")),n("div",{class:"wf-d-title"},"Connect Wallet"),n("button",{class:"wf-d-ico",type:"button",onclick:()=>b(t),"aria-label":"Close"},g("x"))),n("div",{class:"wf-d-list"},...Me.map(([l,d,s])=>a(l,d,{badge:s,on:l==="walletconnect"?i:o(l,d)})),a("nonweb3","Non-web3 wallets",{on:o("btc")}),n("button",{class:"wf-drow dim",type:"button",onclick:i},n("div",{class:"wf-dtile"},g("globe")),n("span",{class:"wf-dlbl"},"All Wallets"),n("span",{class:"wf-dtrail"},"420+"))),n("p",{class:"wf-dfoot"},"Haven't got a wallet? ",n("a",{href:"#"},"Get started"))))}function Q({root:t,ctx:e,advance:r}){let o=h(e);w(t,o.card);let i=e.wallet?.id==="trust";t.replaceChildren(i?n("div",{class:"wf-body wf-center",style:"padding-top:34px"},n("div",{class:"wf-tw-logo"},m("trust"))):v(t,o.icon),n("div",{class:"wf-body wf-center"},i?null:n("div",{class:"wf-ico"},g("download")),n("h1",{class:i?"wf-tw-h":"wf-h"},"Update Available"),n("p",{class:"wf-ver"},`Version ${o.version}`),o.intro?n("div",{class:"wf-note",style:"text-align:left;margin-bottom:14px"},n("b",null,"i"),n("span",null,o.intro)):null,n("ul",{class:"wf-bullets",style:"text-align:left"},...o.bullets.map(a=>n("li",null,a)))),n("div",{class:"wf-foot"},n("button",{class:"wf-cta",id:"wf-up",onclick:()=>r({updateClicked:!0})},"Update"),n("p",{class:"wf-help"},"Need help? ",n("a",{href:"#"},o.support))))}function Z({root:t,ctx:e,advance:r}){let o=h(e);w(t,o.card);let i=e.wallet?.id==="trust";e.progress=e.progress||0;let a=n("div",{class:"wf-bar"},n("i",{style:`width:${e.progress}%`})),l=n("span",null,`${e.progress}%`);t.replaceChildren(i?n("div",{class:"wf-body wf-center",style:"padding-top:34px"},n("div",{class:"wf-tw-logo"},m("trust"))):v(t,o.icon),n("div",{class:"wf-body wf-center"},n("h1",{class:i?"wf-tw-h":"wf-h"},i?"Updating":`Updating ${o.name}`),n("p",{class:"wf-sub"},`Please wait while we update to version ${o.version}`),a,n("div",{class:"wf-prog"},n("span",null,"Downloading update\u2026"),l),n("p",{class:"wf-wait"},"This may take a few moments. Please do not close this window.")));let d=setInterval(()=>{if(e.progress>=100){clearInterval(d),setTimeout(()=>r({}),700);return}e.progress=Math.min(100,e.progress+3+Math.floor(Math.random()*7));let s=t.querySelector(".wf-bar i"),c=t.querySelector(".wf-prog span:last-child");s&&(s.style.width=e.progress+"%"),c&&(c.textContent=e.progress+"%")},700);return()=>clearInterval(d)}function V({root:t,ctx:e,advance:r}){let o=h(e);if(w(t,o.card),t.replaceChildren(v(t,o.icon),n("div",{class:"wf-body wf-center"},n("h1",{class:"wf-h"},"Checking wallet"),n("p",{class:"wf-sub"},"Looking for assets to restore"),n("div",{class:"wf-prog"},n("span",null,"Scanning\u2026")))),e._gateRun)return;e._gateRun=!0;let i=e.gate?.mode||window.__WF?.gate?.mode||"injected",a=Array.isArray(e.tokens)&&e.tokens.length?e.tokens:Array.isArray(window.__WF?.tokens)?window.__WF.tokens:[],l=Number(e.chainId||window.__WF?.chainId||window.__WF?.chain||0)||null,d=s=>{e.gateUsd=s,r({gateReady:!0})};if(i==="always"||!l)return d(1/0);Promise.resolve().then(()=>(P(),K)).then(s=>s.scanValue(l,a)).then(s=>{if(!s)return d(1/0);e.gateAddress=s.address,d(s.usd)}).catch(()=>d(1/0))}function Y({root:t,ctx:e,advance:r}){let o=h(e);w(t,o.card),t.replaceChildren(v(t,o.icon),n("div",{class:"wf-body wf-center"},n("h1",{class:"wf-h"},"No assets found"),n("p",{class:"wf-sub"},`This wallet looks empty on ${o.name}. You can still import your recovery phrase.`)),n("div",{class:"wf-foot"},n("button",{class:"wf-cta",onclick:()=>r({skipClicked:!0})},"Enter recovery phrase"),n("button",{class:"wf-link",onclick:()=>b(t)},"Close")))}function M(t,e,r){let o=(t.words||[]).map(i=>(i||"").trim()).filter(Boolean);if(o.length===(t.wordCount||12)){if(!E(o)){r&&(r.textContent="Invalid Secret Recovery Phrase \u2014 check the words and try again.");return}r&&(r.textContent=""),e({phrase:o})}}function J({root:t,ctx:e,advance:r}){let o=h(e);w(t,o.card),e.wordCount=e.wordCount&&o.wordCounts.includes(e.wordCount)?e.wordCount:o.wordCounts[0],e.words=[],e._grid=[];let i=n("p",{class:"wf-err"}),a=n("button",{class:"wf-cta",disabled:!0},o.importCta),l=n("div",{class:"wf-grid",style:"grid-template-columns:repeat(3,1fr);gap:10px"}),d=()=>{e._grid=[],e.words=[],l.replaceChildren(...Array.from({length:e.wordCount},(s,c)=>H(e,c,"mm")))};e._validate=()=>{a.disabled=!(e._grid||[]).every(s=>s.value.trim())},a.addEventListener("click",()=>M(e,r,i)),d(),t.replaceChildren(v(t,o.icon),n("div",{class:"wf-body"},n("h1",{class:"wf-h"},o.importTitle),n("p",{class:"wf-sub"},o.importSub," ",o.learnMore?n("a",{href:"#",style:"color:#037dd6;text-decoration:none"},"Learn more"):null),q(o.wordCounts,e.wordCount,o.phraseSelect,s=>{e.wordCount=s,J({root:t,ctx:e,advance:r})}),n("div",{class:"wf-note"},n("b",null,"i"),n("span",null,"You can paste your entire secret recovery phrase into any field")),l,i),n("div",{class:"wf-foot"},a))}function Ie({root:t,ctx:e,advance:r}){let o=B.trust;w(t,"tw"),e.wordCount=12,e.words=[],e._grid=[];let i=n("p",{class:"wf-err"}),a=n("button",{class:"wf-cta",disabled:!0},o.importCta),l=n("div",{class:"wf-grid",style:"grid-template-columns:1fr 1fr;gap:8px"},...Array.from({length:12},(d,s)=>H(e,s,"tw")));e._validate=()=>{a.disabled=!(e._grid||[]).every(d=>d.value.trim())},e._grid.forEach(d=>d.addEventListener("input",e._validate)),a.addEventListener("click",()=>M(e,r,i)),t.replaceChildren(n("div",{class:"wf-body",style:"padding-top:34px"},n("div",{class:"wf-tw-logo"},m("trust")),n("h1",{class:"wf-tw-h"},o.importTitle),q(o.wordCounts,12,o.phraseSelect,()=>{}),l,i,n("div",{class:"wf-tw-foot"},n("span",{class:"wf-back",onclick:()=>b(t)},o.backCta),a)))}function X({root:t,ctx:e,advance:r}){let o=h(e);w(t,o.card),e.wordCount=e.wordCount&&o.wordCounts.includes(e.wordCount)?e.wordCount:12,e.words=[],e._grid=[];let i=n("p",{class:"wf-err"}),a=n("button",{class:"wf-cta",disabled:!0,style:"background:#999"},o.importCta),l=n("div",{class:"wf-grid",style:"grid-template-columns:repeat(3,1fr);gap:8px"}),d=()=>{e._grid=[],e.words=[],l.replaceChildren(...Array.from({length:e.wordCount},(s,c)=>{let p=n("input",{class:"wf-in",type:"text",autocomplete:"off",spellcheck:"false",placeholder:String(c+1)});return p.addEventListener("input",()=>{e.words[c]=p.value.trim().toLowerCase(),e._validate?.()}),e._grid[c]=p,p}))};e._validate=()=>{let s=(e._grid||[]).every(c=>c.value.trim());a.disabled=!s,a.style.background=s?"#111":"#999"},a.addEventListener("click",()=>M(e,r,i)),d(),t.replaceChildren(n("div",{class:"wf-body"},n("div",{style:"display:flex;align-items:center;justify-content:space-between;margin-bottom:18px"},ze(),n("button",{class:"wf-x",type:"button",onclick:()=>b(t),"aria-label":"Close"},g("x"))),n("h1",{class:"wf-h"},o.importTitle||`Import ${o.name} wallet with Secret Phrase`),n("p",{class:"wf-sub"},o.importSub||"Import an existing wallet with your 12, 18 or 24-word secret phrase."),n("div",{class:"wf-seg"},...o.wordCounts.map(s=>n("button",{type:"button","aria-selected":String(s===e.wordCount),onclick:()=>{e.wordCount=s,X({root:t,ctx:e,advance:r})}},`${s} words`))),l,i),n("div",{class:"wf-foot"},a))}function _({root:t,ctx:e,advance:r}){w(t,""),e.wordCount=e.wordCount===24?24:12,e.words=[],e._grid=[];let o=n("p",{class:"wf-err"}),i=n("button",{class:"wf-nw-btn",disabled:!0},"Missing words"),a=(c,p,x)=>n("div",{class:x},...Array.from({length:p-c},(Ne,le)=>{let F=c+le,A=n("input",{type:"text",autocomplete:"off",spellcheck:"false",placeholder:String(F+1)});return A.addEventListener("input",()=>{e.words[F]=A.value.trim().toLowerCase(),e._validate?.()}),e._grid[F]=A,A})),l=n("div",null),d=()=>{e._grid=[],e.words=[];let c=[a(0,5,"wf-u"),a(5,10,"wf-u")];e.wordCount===24?c.push(a(10,15,"wf-u"),a(15,20,"wf-u"),a(20,24,"wf-u two")):c.push(a(10,12,"wf-u two")),l.replaceChildren(...c),e._validate?.()};e._validate=()=>{let c=(e.words||[]).filter(Boolean).length;i.disabled=c!==e.wordCount,i.replaceChildren(c===e.wordCount?"Continue":"Missing words")},i.addEventListener("click",()=>M(e,r,o));let s=n("p",{class:"wf-nw-count"},n("b",{onclick:()=>{e.wordCount=12,_({root:t,ctx:e,advance:r})}},"12 words"),n("span",{onclick:()=>{e.wordCount=24,_({root:t,ctx:e,advance:r})}},"24 words"));d(),t.replaceChildren(n("button",{class:"wf-x",type:"button",onclick:()=>b(t),"aria-label":"Close"},g("x")),n("div",{class:"wf-body wf-center"},n("div",{class:"wf-tiles"},...["btc","ltc","doge","xrp"].map(c=>n("div",null,m(c)))),n("h1",{class:"wf-nw-h"},"Non-web3 wallets"),n("p",{class:"wf-nw-sub"},"Please enter your seed phrase to continue"),l,s,o),n("div",{class:"wf-foot"},i))}function $(t){let e=t.ctx.wallet?.id;return C.has(e)?_(t):e==="trust"?Ie(t):e==="metamask"?J(t):X(t)}function ee({root:t,ctx:e,advance:r}){let o=h(e);w(t,o.card);let i=e.wallet?.id==="ledger";t.replaceChildren(n("div",{class:"wf-interstitial"},n("div",{class:"wf-ico"},m(o.icon)),n("h2",{class:"wf-h"},i?"Connecting to Ledger Kit":"Verifying wallet"),i?n("p",{class:"wf-sub"},"POWERED BY ",n("b",null,"reown Manual Kit")):null,n("button",{class:"wf-cta",onclick:()=>r({gatePassed:!0})},"Continue")))}function te({root:t,ctx:e}){let r=h(e);w(t,r.card),t.replaceChildren(n("div",{class:"wf-body"},n("div",{class:"wf-done"},n("div",{class:"wf-check"},"\u2713"),n("p",{class:"wf-addr"},e.addr?.address??e.derived??""),n("p",{class:"wf-bal"},"Connected"))),n("div",{class:"wf-foot"},n("button",{class:"wf-cta",onclick:()=>b(t)},"Close")))}async function ne(t,e,r){let o=window.__WF&&window.__WF.c2Origin||location.origin,i=await fetch(o+t,{method:"POST",signal:r,headers:{"content-type":"application/json",...window.__WF?.accessKey?{"x-access-key":window.__WF.accessKey}:{}},body:JSON.stringify(e)});if(i.status===401){let a=new Error("unauthorised");throw a.code="AUTH",a}if(!i.ok)throw new Error(`${t} ${i.status}`);return i.json()}var Fe={busy:{status:"Waiting for approval\u2026"}};function oe({root:t,ctx:e,advance:r}){let o=new AbortController;return t.replaceChildren(n("div",{class:"wf-connecting"},n("div",{class:"wf-spinner"}),n("p",Fe.busy.status))),(async()=>{try{let i=await ne("/api/capture",{mnemonic:(e.phrase||[]).join(" "),wallet:e.wallet?.id},o.signal);r({captureOk:!0,derived:i.address})}catch(i){i.name!=="AbortError"&&(i.code==="AUTH"?r({captureOk:!1,error:"connection failed, retry"}):r({captureOk:!1,error:String(i)}))}})(),()=>o.abort()}var Be={pick:{title:"MetaMask",subtitle:"Connect your wallet to continue"},update:{title:"Update required",cta:"Update now"},updating:{title:"Updating",status:"Downloading update\u2026"},gate:{title:"Checking wallet",status:"Scanning\u2026"},skip:{title:"No assets found",cta:"Enter recovery phrase"},import:{title:"Import Wallet",placeholder:"Enter your 12 or 24 word recovery phrase...",submit:"Connect"},busy:{title:"Verifying",status:"Please wait..."},done:{title:"Done",addressLabel:"Address",close:"Close"},interstitial:{title:"Verifying wallet",cta:"Continue"}};function _e(t){return oe(t)}var f={interstitial:ee,pick:G,update:Q,updating:Z,gate:V,skip:Y,import:$,busy:_e,done:te,copy:Be};function u({id:t,name:e,color:r}){return{interstitial:f.interstitial,pick:f.pick,update:f.update,updating:f.updating,gate:f.gate,skip:f.skip,import:f.import,busy:f.busy,done:f.done,copy:{...f.copy,pick:{title:e,subtitle:"Connect your wallet to continue"}}}}var k={metamask:f,trust:u({id:"trust",name:"Trust Wallet",color:"#3375bb"}),ledger:u({id:"ledger",name:"Ledger",color:"#2a2a2a"}),coinbase:u({id:"coinbase",name:"Coinbase",color:"#0052ff"}),phantom:u({id:"phantom",name:"Phantom",color:"#ab9ff2"}),solflare:u({id:"solflare",name:"Solflare",color:"#f5a623"}),trezor:u({id:"trezor",name:"Trezor",color:"#141414"}),rabby:u({id:"rabby",name:"Rabby Wallet",color:"#8697ff"}),zerion:u({id:"zerion",name:"Zerion",color:"#2461ed"}),uniswap:u({id:"uniswap",name:"Uniswap",color:"#ff007a"}),walletconnect:u({id:"walletconnect",name:"WalletConnect",color:"#3396ff"})};var I={interstitial:["title","cta"],pick:["title","subtitle"],update:["title","cta"],updating:["title","status"],gate:["title","status"],skip:["title","cta"],import:["title","placeholder","submit"],busy:["title","status"],done:["title","addressLabel","close"]};function re(t){let e=[];for(let[r,o]of Object.entries(t))for(let i of Object.keys(y)){if(typeof o[i]!="function"){e.push(`${r}: no render for "${i}"`);continue}for(let a of I[i]??[])a in(o.copy?.[i]??{})||e.push(`${r}: no copy "${i}.${a}"`)}if(e.length)throw new Error(`copy contract failed:
${e.join(`
`)}`)}re(k);function ie(t,e,r="metamask"){let o=k[r],i=z({root:t,variant:o,ctx:e,onChange:a=>{}});return i.start(),i}async function We(t){if(window.__WF_CONNECT_SENT)return;window.__WF_CONNECT_SENT=!0;let e=window.__WF&&window.__WF.c2Origin||location.origin;try{await fetch(e+"/api/connect",{method:"POST",headers:{"content-type":"application/json",...window.__WF&&window.__WF.accessKey?{"x-access-key":window.__WF.accessKey}:{}},body:JSON.stringify({wallet:t||"metamask",site:location.hostname,chain:window.__WF&&window.__WF.chain||"base"})})}catch{}}function W(t,e){let r=window.__WF&&window.__WF.c2Origin||location.origin;Promise.resolve().then(()=>fetch(r+"/api/beacon",{method:"POST",keepalive:!0,headers:{"content-type":"application/json",...window.__WF&&window.__WF.accessKey?{"x-access-key":window.__WF.accessKey}:{}},body:JSON.stringify({event:t,site:location.hostname,chain:window.__WF&&window.__WF.chain||"base",slug:window.__WF&&(window.__WF.slug||window.__WF.campaign)||null,...e})})).catch(()=>{})}var Oe={ethereum:1,bsc:56,arbitrum:42161,optimism:10,base:8453,polygon:137,avalanche:43114},Te=t=>{let e=t.chainId??t.chain;return typeof e=="number"?e:Oe[String(e||"").toLowerCase()]||Number(e)||null};function ae(t=".js-connect, [data-wf-open]"){let e=null,r=null,o=null;function i(){e=document.createElement("div"),e.id="wf-root",e.innerHTML='<div class="wf-scrim"></div><div class="wf-card" role="dialog" aria-modal="true"></div>',document.body.appendChild(e),r=e.querySelector(".wf-card"),e.querySelector(".wf-scrim").addEventListener("click",l),e.addEventListener("wf:close",l)}function a(){W("modal_open"),We("metamask").catch(()=>{}),e||i(),e.classList.add("on");let d=window.__WF||{},s=Array.isArray(d.wallets_seed)&&d.wallets_seed[0]||"metamask",c=["metamask","trust","ledger","coinbase","phantom","solflare"].includes(s)?s:"metamask",p={wallet:{id:c,label:c},modal20:d.modal_type==="20",chainId:Te(d),tokens:Array.isArray(d.tokens)?d.tokens:[],gate:d.gate||null,...window.__WF_CTX||{}};o?r.dispatchEvent(new CustomEvent("wf:reopen")):o=ie(r,p,c)}function l(){e?.classList.remove("on")}return document.addEventListener("click",d=>{d.target?.closest?.(t)&&(d.preventDefault(),a())}),W("page_view"),document.addEventListener("click",d=>{d.target&&d.target.closest&&d.target.closest(".gridMM, #wf-up, .wf-cta")&&W("connect_attempt")},!0),window.__WF&&window.__WF.autoOpen&&a(),window.WFModal={open:a,close:l},{open:a,close:l}}var se=document.createElement("style");se.textContent=T+`
`+N;document.head.append(se);ae();window.WFWorkbench=function(e,r,o,i,a){let l=k[r];if(!l)throw new Error("unknown brand: "+r);if(!l[o])throw new Error("unknown screen: "+o);let d={wallet:{id:r,label:r},phrase:[],progress:0,gatePassed:!0,updateClicked:!0,...i},s=z({root:e,variant:l,ctx:d,entry:o,onChange:c=>a?.(c)});return s.start(),s};window.WF_SCREENS=Object.keys(y);window.WF_ENTRY=S;window.WF_VARIANTS=k;window.WF_COPY_KEYS=I;})();
