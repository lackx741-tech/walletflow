#!/usr/bin/env node
/**
 * capture-map.mjs — capture→code traceability tool.
 *
 * Takes phishing-kit UI captures (screenshots, contact sheets, or demo videos),
 * OCRs the visible text, hunts every extracted string through the source tree,
 * and emits the YES/PART/NO traceability matrix as reports/capture-map_<slug>_<ts>.{md,json}.
 *
 * Statuses:
 *   YES  — string found verbatim (or case-folded) in source; code location listed.
 *   PART — no literal hit, but a source line shares >=50% token overlap (divergent copy).
 *   NO   — not present in source at all (upstream-only element = the gap list).
 *
 * Usage:
 *   node tools/capture-map.mjs --media <img|mp4|dir> [--src src] [--root .] [--fps 1]
 *   node tools/capture-map.mjs --strings <file.txt>            # skip OCR entirely
 *   node tools/capture-map.mjs --help
 *
 * OCR chain: compiled tools/ocr (Vision) -> swift tools/ocr.swift -> tesseract.
 * mp4/mov/webm inputs are frame-grabbed with ffmpeg at --fps before OCR.
 */
import { execFileSync, execFile } from 'node:child_process';
import {
  readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync,
  mkdtempSync, statSync,
} from 'node:fs';
import { join, basename, extname, resolve, dirname, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileP = promisify(execFile);
const HERE = dirname(fileURLToPath(import.meta.url));
const IMG_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.tiff', '.bmp']);
const VID_EXT = new Set(['.mp4', '.mov', '.webm', '.m4v']);

// ---------- args ----------
const args = process.argv.slice(2);
const opt = { src: 'src', root: '.', fps: '1', out: 'reports' };
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--help' || args[i] === '-h') { usage(); process.exit(0); }
  const k = args[i].replace(/^--/, '');
  if (args[i].startsWith('--')) opt[k] = args[++i];
}
function usage() {
  console.log(`capture-map — OCR a capture, map its strings to source.
  --media <img|mp4|dir>   capture input (repeatable via comma)
  --strings <file.txt>    one observed string per line, no OCR
  --src <dir[,dir]>       source scope to match against (default "src")
  --root <dir>            repo root (default ".")
  --out <dir>             report dir (default "reports")
  --fps <n>               frames/sec for video inputs (default 1)`);
}
if (!opt.media && !opt.strings) { usage(); process.exit(2); }

const ROOT = resolve(opt.root);
const SRC_DIRS = String(opt.src).split(',').map(d => join(ROOT, d.trim()));
const ts = new Date().toISOString().replace(/[-:]/g, '').replace('T', '_').slice(0, 15);

// ---------- helpers ----------
const run = (bin, a) => { try { return execFileSync(bin, a, { encoding: 'utf8', timeout: 120000, maxBuffer: 64 << 20 }); } catch { return null; } };

function* walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const tokens = s => new Set(norm(s).split(' ').filter(Boolean));
const jaccard = (a, b) => {
  let i = 0; for (const t of a) if (b.has(t)) i++;
  return a.size + b.size ? i / (a.size + b.size - i) : 0;
};

// ---------- 1. collect input images ----------
const tmp = mkdtempSync(join(tmpdir(), 'capmap-'));
const inputs = String(opt.media || '').split(',').map(s => s.trim()).filter(Boolean);
const images = [];
for (const inp of inputs) {
  const p = resolve(ROOT, inp);
  if (!existsSync(p)) { console.error(`skip missing: ${inp}`); continue; }
  const ext = extname(p).toLowerCase();
  if (statSync(p).isDirectory()) {
    for (const f of walk(p)) if (IMG_EXT.has(extname(f).toLowerCase())) images.push(f);
  } else if (VID_EXT.has(ext)) {
    const out = join(tmp, basename(p) + '-%04d.png');
    run('ffmpeg', ['-y', '-i', p, '-vf', `fps=${opt.fps}`, out]);
    for (const f of readdirSync(tmp).filter(f => f.startsWith(basename(p)))) images.push(join(tmp, f));
  } else if (IMG_EXT.has(ext)) images.push(p);
  else console.error(`skip unsupported: ${inp}`);
}

// ---------- 2. extract strings ----------
const ocrBin = existsSync(join(HERE, 'ocr')) ? join(HERE, 'ocr')
  : null;
const swiftSrc = join(HERE, 'ocr.swift');
const observed = new Map(); // norm -> { raw, from:Set }

function addLine(raw, from) {
  const n = norm(raw);
  const ntoks = n.split(' ').filter(Boolean).length;
  if (!n || (ntoks < 2 && n.length < 6)) return; // drop fragments: "s", "eth", "ition"
  const cur = observed.get(n) || { raw: raw.trim(), from: new Set() };
  cur.from.add(basename(from));
  observed.set(n, cur);
}

// drop observed strings that are strict substrings of a longer observed string
// (e.g. OCR fragment "manual ki" when "manual kit" also present)
function dedupeObserved() {
  const keys = [...observed.keys()].sort((a, b) => b.length - a.length);
  const keep = new Set();
  for (const k of keys) {
    if (![...keep].some(longer => longer.includes(k))) keep.add(k);
  }
  for (const k of observed.keys()) if (!keep.has(k)) observed.delete(k);
}

if (opt.strings) {
  for (const l of readFileSync(resolve(ROOT, opt.strings), 'utf8').split(/\r?\n/)) {
    if (l.trim()) addLine(l, opt.strings);
  }
} else {
  for (const img of images) {
    let out = ocrBin ? run(ocrBin, [img]) : null;
    if (out == null) out = run('swift', [swiftSrc, img]);
    if (out == null) out = run('tesseract', [img, 'stdout']);
    if (out == null) { console.error(`OCR failed: ${basename(img)}`); continue; }
    for (const l of out.split('\n')) {
      if (!l.trim()) continue;
      addLine(l, img);
      // split composite OCR lines on common separators
      for (const part of l.split(/[·•|—–]|  +/)) if (part.trim().length >= 8) addLine(part, img);
    }
  }
}

dedupeObserved();
if (!observed.size) { console.error('no strings extracted'); process.exit(1); }

// ---------- 3. build source corpus ----------
const corpus = []; // {file, line, text, ntext, toks}
for (const dir of SRC_DIRS) {
  if (!existsSync(dir)) continue;
  for (const f of walk(dir)) {
    if (!/\.(js|mjs|cjs|ts|jsx|tsx|html|css|json|sol|txt)$/.test(f)) continue;
    const lines = readFileSync(f, 'utf8').split('\n');
    lines.forEach((text, i) => {
      const ntext = norm(text);
      if (ntext) corpus.push({ file: relative(ROOT, f), line: i + 1, text: text.trim(), ntext, toks: tokens(text) });
    });
  }
}
console.log(`corpus: ${corpus.length} non-empty source lines`);

// ---------- 4. classify ----------
const rows = [];
for (const [n, meta] of observed) {
  const hits = corpus.filter(c =>
    c.ntext.includes(n) || // observed string appears inside a source line
    (n.includes(c.ntext) && c.toks.size >= 2 && c.ntext.length >= 6)); // code string inside OCR line
  if (hits.length) {
    rows.push({ string: meta.raw, status: 'YES', from: [...meta.from],
      hits: hits.slice(0, 3).map(h => `${h.file}:${h.line}`) });
    continue;
  }
  // n-gram: verbatim code literal inside a composite OCR line (e.g. '4.53 USDC'
  // inside '4.53 USDC ($4.53)') — longest winning span first
  const tt = n.split(' ').filter(Boolean);
  let span = null;
  outer: for (let k = Math.min(6, tt.length - 1); k >= 3; k--) {
    for (let i = 0; i + k <= tt.length; i++) {
      const w = tt.slice(i, i + k).join(' ');
      const hit = corpus.find(c => c.ntext.includes(w));
      if (hit) { span = { w, hit }; break outer; }
    }
  }
  if (span) {
    rows.push({ string: meta.raw, status: 'PART', from: [...meta.from],
      near: `${span.hit.file}:${span.hit.line}`, near_text: span.hit.text.slice(0, 120), span: span.w });
    continue;
  }
  // fuzzy: best token overlap vs any source line
  const q = tokens(meta.raw);
  if (!q.size) continue;
  let best = null;
  for (const c of corpus) {
    const s = jaccard(q, c.toks);
    if (s >= 0.5 && (!best || s > best.score)) best = { score: s, c };
  }
  rows.push(best
    ? { string: meta.raw, status: 'PART', from: [...meta.from], near: `${best.c.file}:${best.c.line}`, near_text: best.c.text.slice(0, 120), score: +best.score.toFixed(2) }
    : { string: meta.raw, status: 'NO', from: [...meta.from] });
}

const counts = { YES: 0, PART: 0, NO: 0 };
for (const r of rows) counts[r.status]++;

// ---------- 5. emit ----------
mkdirSync(join(ROOT, opt.out), { recursive: true });
const slug = inputs.length ? basename(inputs[0]).replace(/\.[^.]+$/, '') : basename(String(opt.strings)).replace(/\.[^.]+$/, '');
const base = `capture-map_${slug}_${ts}`;

const md = [
  `# Capture→Code Map — ${slug}`, '',
  `Input: ${inputs.join(', ') || opt.strings} · src scope: ${opt.src} · ${ts}`,
  `Strings extracted: ${rows.length} · YES ${counts.YES} · PART ${counts.PART} · NO ${counts.NO}`, '',
  '| string | status | location | seen in |', '|---|---|---|---|',
  ...rows.map(r => `| \`${r.string.replace(/\|/g, '\\|')}\` | ${r.status} | ${r.hits ? r.hits.join(' ') : (r.near ? `~ ${r.near}` : '—')} | ${r.from.join(', ')} |`),
  '', '## Upstream-only (NO) — candidate gap list', '',
  ...rows.filter(r => r.status === 'NO').map(r => `- \`${r.string}\` (${r.from.join(', ')})`),
].join('\n');

const mdPath = join(ROOT, opt.out, base + '.md');
const jsonPath = join(ROOT, opt.out, base + '.json');
writeFileSync(mdPath, md);
writeFileSync(jsonPath, JSON.stringify({ report: 'capture-map', input: inputs.length ? inputs : opt.strings, src_scope: opt.src, generated: ts, counts, rows }, null, 2));

console.log(`\n${base}`);
console.log(`  extracted ${rows.length} strings — YES ${counts.YES} / PART ${counts.PART} / NO ${counts.NO}`);
console.log(`  ${mdPath}\n  ${jsonPath}`);
console.log(`  NO-list (upstream-only): ${counts.NO} strings — see md §gap list`);
