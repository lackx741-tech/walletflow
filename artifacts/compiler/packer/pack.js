const fs = require('fs')
const path = require('path')
const { compress } = require('./compress')

const WASM_B64 = fs.readFileSync(path.join(__dirname, 'xz-wasm.wasm')).toString('base64')
const loaderTemplate = fs.readFileSync(path.join(__dirname, 'loader-template.js'), 'utf8')

async function pack(obfuscatedCode) {
  const compressed = await compress(Buffer.from(obfuscatedCode, 'utf8'))
  const encoded = compressed.toString('base64')

  return loaderTemplate
    .replace('__PAYLOAD__', encoded)
    .replace('__WASM_BYTES__', WASM_B64)
}

module.exports = { pack }
