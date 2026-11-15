import net from 'node:net';

const RESP = {
  encodeArray(args) {
    const lines = [`*${args.length}\r\n`];
    for (const arg of args) {
      const s = String(arg);
      lines.push(`$${Buffer.byteLength(s)}\r\n${s}\r\n`);
    }
    return lines.join('');
  },
  parse(data) {
    const str = data.toString('utf8');
    if (str.startsWith('+')) return str.slice(1, -2);
    if (str.startsWith('-')) throw new Error(str.slice(1, -2));
    if (str.startsWith(':')) return Number(str.slice(1, -2));
    if (str.startsWith('$')) {
      const len = Number(str.slice(1, str.indexOf('\r')));
      if (len === -1) return null;
      const start = str.indexOf('\r\n') + 2;
      return str.slice(start, start + len);
    }
    if (str.startsWith('*')) {
      const count = Number(str.slice(1, str.indexOf('\r')));
      if (count === -1) return null;
      const lines = [];
      let pos = str.indexOf('\r\n') + 2;
      for (let i = 0; i < count; i++) {
        const lenLine = str.slice(pos, str.indexOf('\r\n', pos));
        const len = Number(lenLine.slice(1));
        pos = str.indexOf('\r\n', pos) + 2;
        lines.push(str.slice(pos, pos + len));
        pos += len + 2;
      }
      return lines;
    }
    return str.trim();
  }
};

export function createClient(url) {
  const [hostPart, portPart] = url.replace(/^redis:\/\//, '').split(':');
  const host = hostPart || '127.0.0.1';
  const port = Number(portPart) || 6379;

  let socket = null;
  let buffer = '';
  let resolveFn = null;
  let rejectFn = null;
  let connected = false;
  let connecting = false;

  function connect() {
    if (connected || connecting) return Promise.resolve();
    connecting = true;
    return new Promise((resolve, reject) => {
      socket = net.createConnection({ host, port }, () => {
        connected = true;
        connecting = false;
        resolve();
      });
      socket.on('error', (err) => {
        connected = false;
        connecting = false;
        if (rejectFn) { rejectFn(err); rejectFn = null; resolveFn = null; }
      });
      socket.on('data', (chunk) => {
        buffer += chunk.toString('utf8');
        while (buffer.includes('\r\n') && resolveFn) {
          const end = buffer.indexOf('\r\n');
          const head = buffer.slice(0, end);
          if (head.startsWith('$')) {
            const len = Number(head.slice(1));
            if (len === -1) {
              buffer = buffer.slice(end + 2);
              if (resolveFn) { resolveFn(null); resolveFn = null; rejectFn = null; }
              continue;
            }
            const bodyStart = end + 2;
            if (buffer.length < bodyStart + len + 2) break;
            const body = buffer.slice(bodyStart, bodyStart + len);
            buffer = buffer.slice(bodyStart + len + 2);
            if (resolveFn) { resolveFn(body); resolveFn = null; rejectFn = null; }
          } else {
            buffer = buffer.slice(end + 2);
            if (resolveFn) { resolveFn(RESP.parse(head + '\r\n')); resolveFn = null; rejectFn = null; }
          }
        }
      });
      socket.on('close', () => {
        connected = false;
        if (rejectFn) { rejectFn(new Error('connection closed')); resolveFn = null; rejectFn = null; }
      });
    });
  }

  function send(...args) {
    return new Promise((resolve, reject) => {
      resolveFn = resolve;
      rejectFn = reject;
      if (!connected) {
        connect().then(() => {
          socket.write(RESP.encodeArray(args));
        }).catch(reject);
      } else {
        socket.write(RESP.encodeArray(args));
      }
    });
  }

  return {
    async ping() { return (await send('PING')) === 'PONG'; },
    async get(key) { return await send('GET', key); },
    async set(key, value) { return await send('SET', key, value); },
    async lpush(key, ...values) { return await send('LPUSH', key, ...values); },
    async brpop(key, timeout = 0) { return await send('BRPOP', key, String(timeout)); },
    async llen(key) { return await send('LLEN', key); },
    async quit() {
      try { await send('QUIT'); } catch {}
      if (socket) socket.end();
      connected = false;
    }
  };
}
