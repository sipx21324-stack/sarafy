This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

### توسعه محلی (بدون PM2)

```bash
npm install
npm run dev
```

باز کردن [http://localhost:3000](http://localhost:3000) — با `0.0.0.0` از شبکه هم در دسترس است.

### اجرا با PM2 (مدیران + توسعه همزمان)

یک پروسه `next dev` همیشه روشن می‌ماند؛ با ذخیره فایل، HMR خودکار reload می‌کند.

```bash
cd /root/app/sarafy/my-app
npm install
npm run pm2:start    # اولین بار
npm run pm2:status
npm run pm2:logs     # مشاهده لاگ
```

توقف / ری‌استارت:

```bash
npm run pm2:stop
npm run pm2:restart
```

آدرس برای مدیران (روی سرور): `http://195.248.241.9:3000` — پورت را در `ecosystem.config.cjs` یا `PORT` عوض کنید.

پیش‌نیاز: API بک‌اند Nest روی `http://127.0.0.1:5000` (متغیر `NEST_API_URL` در `.env.local`).

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
