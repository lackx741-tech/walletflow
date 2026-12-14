const fs = require('fs')
const path = require('path')
const JavaScriptObfuscator = require('javascript-obfuscator')

// OBF_PRESET picks a preset ('light' for bundled wc builds, which a heavy
// preset would otherwise blow up to ~11 MB).
const presetPath = path.join(__dirname, 'presets', (process.env.OBF_PRESET || 'standard') + '.json')
const PRESET = JSON.parse(fs.readFileSync(presetPath, 'utf8'))

function obfuscate(sourceCode) {
  const result = JavaScriptObfuscator.obfuscate(sourceCode, PRESET)
  return result.getObfuscatedCode()
}

module.exports = { obfuscate }
