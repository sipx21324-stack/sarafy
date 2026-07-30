/**
 * PM2 — Sarafy stack (dev)
 *
 * شروع:  npm run pm2:start
 * لاگ:   npm run pm2:logs
 * توقف: npm run pm2:stop
 *
 * سرویس‌ها:
 *   sarafy-dashboard      → 3005
 *   sarafy-admin-panel    → 3013  (dev — نه adminpanel.atmp.xyz)
 *   bank-api (back)       → 5000
 *   market-data           → 5010
 *   sarafy-demo-accounts  → 5015  (Sarafy Exchange API / project-name)
 */
const path = require("path");

const bankRoot = path.join(__dirname, "../../bank/my-nest-app");
const adminRoot = path.join(__dirname, "../admin/my-app");
const marketDataRoot = path.join(__dirname, "../../zero-market/market-data");
const demoAccountsRoot = path.join(__dirname, "../project-name");

const JWT_SECRET = "noebank_dev_jwt_secret_change_in_production_32chars";

module.exports = {
  apps: [
    {
      name: "sarafy-dashboard",
      cwd: __dirname,
      script: "npm",
      args: "run dev",
      interpreter: "none",
      env: {
        NODE_ENV: "development",
        PORT: "3005",
        NEST_API_URL: "http://127.0.0.1:5015/api/v1",
        DEMO_ACCOUNTS_API_URL: "http://127.0.0.1:5015/api/v1",
        MARKET_DATA_UPSTREAM: "http://127.0.0.1:5010",
        NEXT_PUBLIC_MARKET_DATA_URL: "/api/market",
      },
      autorestart: true,
      max_restarts: 20,
      min_uptime: "10s",
      max_memory_restart: "1500M",
      merge_logs: true,
      time: true,
      watch: false,
    },
    {
      name: "sarafy-admin-panel",
      cwd: adminRoot,
      script: "npm",
      args: "run dev",
      interpreter: "none",
      env: {
        NODE_ENV: "development",
        PORT: "3013",
        NEST_API_URL: "http://127.0.0.1:5000/api/v1",
      },
      autorestart: true,
      max_restarts: 20,
      min_uptime: "10s",
      max_memory_restart: "1500M",
      merge_logs: true,
      time: true,
      watch: false,
    },
    {
      name: "bank-api",
      cwd: bankRoot,
      script: "npm",
      args: "run start:dev",
      interpreter: "none",
      env: {
        NODE_ENV: "development",
        PORT: "5000",
        JWT_SECRET,
      },
      autorestart: true,
      max_restarts: 20,
      min_uptime: "10s",
      max_memory_restart: "800M",
      merge_logs: true,
      time: true,
      watch: false,
    },
    {
      name: "market-data",
      cwd: marketDataRoot,
      script: "npm",
      args: "run dev",
      interpreter: "none",
      env: {
        NODE_ENV: "development",
        PORT: "5010",
        REDIS_URL: "redis://127.0.0.1:6379",
        MEXC_ENABLED: "true",
        MEXC_REST_BASE: "https://api.mexc.com",
        LBANK_ENABLED: "true",
        LBANK_REST_BASE: "https://api.lbkex.com",
        LBANK_WS_BASE: "wss://www.lbkex.net/ws/V2/",
        WS_ENABLED: "true",
        CORS_ORIGINS:
          "*,http://127.0.0.1:3005,http://195.248.241.9:3005",
        PRICE_SYMBOLS:
          "BTC/USDT,ETH/USDT,SOL/USDT,BNB/USDT,XRP/USDT,DOGE/USDT,AVAX/USDT",
        AGGREGATION_MODE: "median",
        POLL_INTERVAL_MS: "1500",
        DEPTH_POLL_INTERVAL_MS: "30000",
      },
      autorestart: true,
      max_restarts: 20,
      min_uptime: "10s",
      max_memory_restart: "600M",
      merge_logs: true,
      time: true,
      watch: false,
    },
    {
      name: "sarafy-demo-accounts",
      cwd: demoAccountsRoot,
      script: "npm",
      args: "run start:dev",
      interpreter: "none",
      env: {
        NODE_ENV: "development",
        PORT: "5015",
        JWT_SECRET,
        BANK_API_URL: "http://127.0.0.1:5000/api/v1",
        DATA_DIR: path.join(demoAccountsRoot, "data"),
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
