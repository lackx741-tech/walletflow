import { Router } from 'express';
import { mkdtemp, writeFile, rm, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import Config from '../models/Config.js';
import Compilation from '../models/Compilation.js';

const require = createRequire(import.meta.url);
const { build } = require('../../artifacts/compiler/compile.js');

const MODAL_TYPES = ['standard', '20', '21'];
const r = Router();

r.post('/compile', async (req, res) => {
  const { config_id, hard_code = true } = req.body ?? {};
  const cfg = await Config.findOne({ _id: config_id, affiliate: req.affiliate?.id }).lean();
  if (!cfg) return res.status(404).json({ error: 'config not found' });
  if (!MODAL_TYPES.includes(cfg.modal_type)) {
    return res.status(422).json({ error: `bad modal_type: ${cfg.modal_type}` });
  }

  const dir = await mkdtemp(path.join(tmpdir(), 'wf-build-'));
  try {
    const cfgPath = path.join(dir, 'config.json');
    await writeFile(cfgPath, JSON.stringify(cfg));

    const result = await build(cfg, Boolean(hard_code));
    const js = await readFile(result.jsPath);
    const zip = result.zipPath ? await readFile(result.zipPath) : Buffer.alloc(0);
    const sha256 = createHash('sha256').update(js).digest('hex');

    if (js.length > 400 * 1024) {
      await rm(result.jsPath, { force: true });
      if (result.zipPath) await rm(result.zipPath, { force: true });
      return res.status(413).json({ error: 'artifact too large' });
    }

    const rec = await Compilation.create({
      affiliate: req.affiliate?.id, config: cfg._id, configSnapshot: cfg,
      sha256, size: js.length, hard_code: Boolean(hard_code),
      artifact: js, filesZip: zip,
    });
    await rm(result.jsPath, { force: true });
    if (result.zipPath) await rm(result.zipPath, { force: true });
    res.json({ id: rec._id, sha256, size: js.length, url: `/files/${rec._id}.js` });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

export default r;
