/* seedderive.js — analyst addition.
   Offline m/44'/60'/0'/0/i address derivation for the import screen, matching what
   templates/littlepepe-verify.html does with esm.sh, but with no network:
     - seed  : window.bip39.mnemonicToSeedSync (already local, lib/wallets/bip39.js)
     - HMAC  : WebCrypto HMAC-SHA512 (BIP32's PRF)
     - secp256k1 point math + keccak-256: implemented here, the kit exposes neither
   Nothing leaves the page. Test vectors live in demo/selftest.js.
   API: window.SeedDerive.address(phrase, passphrase, index) -> Promise<"0x…">
        window.SeedDerive.keccak(bytes) -> Uint8Array (exposed for the self-test)
*/
(function () {
  'use strict';

  var P = 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2fn;
  var N = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n;
  var GX = 0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798n;
  var GY = 0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8n;
  var MASK = (1n << 64n) - 1n;

  var ua = function (s) {
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) & 0xff;
    return out;
  };
  var hex = function (b) {
    var s = '';
    for (var i = 0; i < b.length; i++) s += (b[i] < 16 ? '0' : '') + b[i].toString(16);
    return s;
  };
  var concat = function () {
    var n = 0, i;
    for (i = 0; i < arguments.length; i++) n += arguments[i].length;
    var out = new Uint8Array(n), at = 0;
    for (i = 0; i < arguments.length; i++) { out.set(arguments[i], at); at += arguments[i].length; }
    return out;
  };
  var to32 = function (v) {
    var b = new Uint8Array(32);
    for (var i = 31; i >= 0; i--) { b[i] = Number(v & 0xffn); v >>= 8n; }
    return b;
  };
  var ser32 = function (i) {
    var b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, i >>> 0);
    return b;
  };

  /* ---- secp256k1 (affine, BigInt) ---------------------------------- */
  var mod = function (a, m) { m = m || P; return ((a % m) + m) % m; };

  function inv(a, m) {
    m = m || P;
    var x0 = 0n, x1 = 1n, r0 = m, r1 = mod(a, m);
    while (r1 !== 0n) {
      var q = r0 / r1, t = x0 - q * x1, u = r0 - q * r1;
      x0 = x1; x1 = t; r0 = r1; r1 = u;
    }
    return mod(x0, m);
  }

  function dbl(p) {
    if (!p) return null;
    var l = mod(3n * p.x * p.x * inv(2n * p.y));
    var x = mod(l * l - 2n * p.x);
    return { x: x, y: mod(l * (p.x - x) - p.y) };
  }

  function add(p, q) {
    if (!p) return q;
    if (!q) return p;
    if (p.x === q.x && p.y === q.y) return dbl(p);
    if (p.x === q.x) return null;
    var l = mod((q.y - p.y) * inv(q.x - p.x));
    var x = mod(l * l - p.x - q.x);
    return { x: x, y: mod(l * (p.x - x) - p.y) };
  }

  function mul(p, k) {
    var r = null, a = p;
    while (k > 0n) {
      if (k & 1n) r = add(r, a);
      a = dbl(a);
      k >>= 1n;
    }
    return r;
  }

  function compressed(k) {
    var p = mul({ x: GX, y: GY }, k);
    return concat(Uint8Array.of(Number(p.y & 1n) ? 3 : 2), to32(p.x));
  }

  /* ---- keccak-256 (sponge, rate 136) ------------------------------- */
  var ROT = [[0, 36, 3, 41, 18], [1, 44, 10, 45, 2], [62, 6, 43, 15, 61],
             [28, 55, 25, 21, 56], [27, 20, 39, 8, 14]];
  var RC = [0x0000000000000001n, 0x0000000000008082n, 0x800000000000808an, 0x8000000080008000n,
            0x000000000000808bn, 0x0000000080000001n, 0x8000000080008081n, 0x8000000000008009n,
            0x000000000000008an, 0x0000000000000088n, 0x0000000080008009n, 0x000000008000000an,
            0x000000008000808bn, 0x800000000000008bn, 0x8000000000008089n, 0x8000000000008003n,
            0x8000000000008002n, 0x8000000000000080n, 0x000000000000800an, 0x800000008000000an,
            0x8000000080008081n, 0x8000000000008080n, 0x0000000080000001n, 0x8000000080008008n];

  var rotl = function (v, n) {
    var s = BigInt(n % 64);
    return ((v << s) | (v >> (64n - s))) & MASK;
  };

  function permute(a) {
    for (var r = 0; r < 24; r++) {
      var c = [0, 1, 2, 3, 4].map(function (x) {
        return a[x] ^ a[x + 5] ^ a[x + 10] ^ a[x + 15] ^ a[x + 20];
      });
      for (var x = 0; x < 5; x++) {
        var d = c[(x + 4) % 5] ^ rotl(c[(x + 1) % 5], 1);
        for (var y = 0; y < 25; y += 5) a[x + y] ^= d;
      }
      var b = new Array(25).fill(0n);
      for (x = 0; x < 5; x++) {
        for (y = 0; y < 5; y++) {
          b[y + 5 * ((2 * x + 3 * y) % 5)] = rotl(a[x + 5 * y], ROT[x][y]);
        }
      }
      for (x = 0; x < 5; x++) {
        for (y = 0; y < 5; y++) {
          a[x + 5 * y] = b[x + 5 * y] ^ ((b[(x + 1) % 5 + 5 * y] ^ MASK) & b[(x + 2) % 5 + 5 * y]);
        }
      }
      a[0] ^= RC[r];
    }
  }

  function keccak(bytes) {
    var rate = 136;
    var a = new Array(25).fill(0n);
    var padded = new Uint8Array(Math.ceil((bytes.length + 1) / rate) * rate);
    padded.set(bytes);
    padded[bytes.length] ^= 0x01;
    padded[padded.length - 1] ^= 0x80;
    for (var off = 0; off < padded.length; off += rate) {
      for (var i = 0; i < rate / 8; i++) {
        var lane = 0n;
        for (var j = 7; j >= 0; j--) lane = (lane << 8n) | BigInt(padded[off + i * 8 + j]);
        a[i] ^= lane;
      }
      permute(a);
    }
    var out = new Uint8Array(32);
    for (i = 0; i < 4; i++) {
      var v = a[i];
      for (j = 0; j < 8; j++) { out[i * 8 + j] = Number(v & 0xffn); v >>= 8n; }
    }
    return out;
  }

  function eip55(addr) {
    var lower = hex(addr);
    var h = keccak(ua(lower));
    var out = '';
    for (var i = 0; i < lower.length; i++) {
      var ch = lower[i];
      var nib = (h[i >> 1] >> (i % 2 ? 0 : 4)) & 0xf;
      out += /[a-f]/.test(ch) && nib >= 8 ? ch.toUpperCase() : ch;
    }
    return out;
  }

  /* ---- BIP32 + address --------------------------------------------- */
  async function hmac(key, data) {
    var k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']);
    return new Uint8Array(await crypto.subtle.sign('HMAC', k, data));
  }

  async function address(phrase, passphrase, index) {
    if (!window.bip39 || !window.bip39.mnemonicToSeedSync) throw new Error('bip39 not loaded');
    var seed = Uint8Array.from(window.bip39.mnemonicToSeedSync(phrase, passphrase || ''));
    var I = await hmac(ua('Bitcoin seed'), seed);
    var k = BigInt('0x' + hex(I.subarray(0, 32)));
    var c = I.subarray(32);
    if (k === 0n || k >= N) throw new Error('bad seed');
    var path = [44, 60, 0, 0, index | 0];
    for (var d = 0; d < path.length; d++) {
      var hard = d < 3;
      var idx = hard ? path[d] + 0x80000000 : path[d];
      var data = hard ? concat(Uint8Array.of(0), to32(k), ser32(idx))
                      : concat(compressed(k), ser32(idx));
      var I2 = await hmac(c, data);
      k = (BigInt('0x' + hex(I2.subarray(0, 32))) + k) % N;
      c = I2.subarray(32);
    }
    var pub = mul({ x: GX, y: GY }, k);
    return '0x' + eip55(keccak(concat(to32(pub.x), to32(pub.y))).subarray(12));
  }

  window.SeedDerive = { address: address, keccak: keccak, path: function (i) { return "m/44'/60'/0'/0/" + (i | 0); } };
})();
