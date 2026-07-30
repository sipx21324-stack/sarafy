/**
 * PM2 — Sarafy Exchange Admin (dev) — پورت 3013
 * دامنه production بانک: adminpanel.atmp.xyz → /root/app/admin/my-app :3003
 */
module.exports = {
  apps: [
    {
      name: "sarafy-admin-panel",
      cwd: __dirname,
      script: "npm",
      args: "run dev",
      interpreter: "none",
      env: {
        NODE_ENV: "development",
        PORT: "3013",
        NEST_API_URL: "http://127.0.0.1:5000/api/v1",
        MARKET_DATA_UPSTREAM: "http://127.0.0.1:5010",
      },
      autorestart: true,
      max_restarts: 20,
      min_uptime: "10s",
      max_memory_restart: "1500M",
      merge_logs: true,
      time: true,
      watch: false,
    },
  ],
};
