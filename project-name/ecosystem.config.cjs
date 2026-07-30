/**
 * PM2 — Sarafy Exchange API / project-name (پورت 5015)
 *
 * شروع:  npm run pm2:start
 * لاگ:   npm run pm2:logs
 * توقف: npm run pm2:stop
 */
const path = require("path");

module.exports = {
  apps: [
    {
      name: "sarafy-demo-accounts",
      cwd: __dirname,
      script: "npm",
      args: "run start:dev",
      interpreter: "none",
      env: {
        NODE_ENV: "development",
        HOST: "127.0.0.1",
        PORT: "5015",
        JWT_SECRET: "noebank_dev_jwt_secret_change_in_production_32chars",
        BANK_API_URL: "http://127.0.0.1:5000/api/v1",
        DATA_DIR: path.join(__dirname, "data"),
      },
      autorestart: true,
      max_restarts: 20,
      min_uptime: "10s",
      max_memory_restart: "400M",
      merge_logs: true,
      time: true,
      watch: false,
    },
  ],
};
