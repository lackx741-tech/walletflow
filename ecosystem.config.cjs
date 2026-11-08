module.exports = {
  apps: [{
    name: 'walletflow',
    script: 'server.js',
    cwd: __dirname,
    instances: 1,
    autorestart: true,
    max_restarts: 20,
    restart_delay: 4000,
    max_memory_restart: '400M',
    out_file: './logs/out.log',
    error_file: './logs/err.log',
    merge_logs: true,
    time: true,
    env: { NODE_ENV: 'production' },
  }],
};
