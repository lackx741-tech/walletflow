import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';

const r = Router();
const P_DIR = path.resolve('public', 'p');

const isSha = (id) => /^[0-9a-f]{64}$/.test(id);

// payload JS
r.get('/files/:id.js', (req, res) => {
  const id = String(req.params.id || '');
  if (!isSha(id)) return res.sendStatus(404);
  const file = path.join(P_DIR, `${id}.js`);
  if (!fs.existsSync(file)) return res.sendStatus(404);
  res.type('application/javascript')
    .set('ETag', `"${id}"`)
    .set('Cache-Control', 'public, max-age=31536000, immutable')
    .send(fs.readFileSync(file));
});

// deployment bundle zip
r.get('/files/:id.zip', (req, res) => {
  const id = String(req.params.id || '');
  if (!isSha(id)) return res.sendStatus(404);
  const file = path.join(P_DIR, `${id}.zip`);
  if (!fs.existsSync(file)) return res.sendStatus(404);
  res.type('application/zip')
    .set('Content-Disposition', `attachment; filename="v26-${id.slice(0, 12)}.zip"`)
    .set('ETag', `"${id}-zip"`)
    .set('Cache-Control', 'public, max-age=31536000, immutable')
    .send(fs.readFileSync(file));
});

// list
r.get('/files', (_req, res) => {
  try {
    const items = fs.readdirSync(P_DIR)
      .filter(f => /^[0-9a-f]{64}\.js$/.test(f))
      .map(f => {
        const id = f.slice(0, -3);
        const zip = path.join(P_DIR, `${id}.zip`);
        return {
          id,
          bytes: fs.statSync(path.join(P_DIR, f)).size,
          zipBytes: fs.existsSync(zip) ? fs.statSync(zip).size : 0,
          url: `/p/${f}`,
          filesUrl: `/files/${id}.zip`,
        };
      });
    res.json({ items, latest: readLatest() });
  } catch {
    res.json({ items: [], latest: null });
  }
});

function readLatest() {
  try { return JSON.parse(fs.readFileSync(path.join(P_DIR, 'index.json'), 'utf8')).latest || null; }
  catch { return null; }
}

export default r;
