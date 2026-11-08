/**
 * BUILD-ZIP — Creates files.zip from wallet icons, animations, CSS, fonts
 * HIGH confidence — Telegram screenshot #11: "dont forget to update files.zip"
 *
 * files.zip is updated INDEPENDENTLY of the JS payload.
 * Affiliates must re-download files.zip when new wallets or features are added.
 * The zip contents are shared across all affiliates — potential fingerprinting target.
 */

const archiver = require("archiver");
const fs = require("fs");
const path = require("path");

async function buildZip(config) {
  const outputDir = path.join(__dirname, "..", "output");
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  const zipPath = path.join(outputDir, "files.zip");
  const output = fs.createWriteStream(zipPath);
  const archive = archiver("zip", { zlib: { level: 9 } });

  return new Promise((resolve, reject) => {
    output.on("close", () => resolve(zipPath));
    archive.on("error", reject);

    archive.pipe(output);

    const assetsDir = path.join(__dirname);
    const walletIcons = path.join(assetsDir, "wallet-icons");
    if (fs.existsSync(walletIcons)) {
      archive.directory(walletIcons, "wallet-icons");
    }

    const animations = path.join(assetsDir, "animations");
    if (fs.existsSync(animations)) {
      archive.directory(animations, "animations");
    }

    const css = path.join(assetsDir, "css");
    if (fs.existsSync(css)) {
      archive.directory(css, "css");
    }

    const fonts = path.join(assetsDir, "fonts");
    if (fs.existsSync(fonts)) {
      archive.directory(fonts, "fonts");
    }

    archive.finalize();
  });
}

module.exports = { buildZip };
