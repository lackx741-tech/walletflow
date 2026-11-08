const fs = require('fs')
const path = require('path')
const JavaScriptObfuscator = require('javascript-obfuscator')

const presetPath = path.join(__dirname, 'presets', 'standard.json')
const PRESET = JSON.parse(fs.readFileSync(presetPath, 'utf8'))

function obfuscate(sourceCode) {
  const result = JavaScriptObfuscator.obfuscate(sourceCode, PRESET)
  return result.getObfuscatedCode()
}

module.exports = { obfuscate }
