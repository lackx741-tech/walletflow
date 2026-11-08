const { spawn } = require('node:child_process')

const XZ_ARGS = ['-6', '--lzma2=dict=1MiB', '-c']

function compress(buf) {
  return new Promise((res, rej) => {
    const p = spawn('xz', XZ_ARGS, { stdio: ['pipe', 'pipe', 'pipe'] })
    const out = []
    let err = ''

    p.stdout.on('data', c => out.push(c))
    p.stderr.on('data', c => { err += c })
    p.on('error', rej)
    p.on('close', code => {
      if (code !== 0) return rej(new Error(`xz exited ${code}: ${err.trim()}`))
      res(Buffer.concat(out))
    })
    p.stdin.end(buf)
  })
}

module.exports = { compress }
