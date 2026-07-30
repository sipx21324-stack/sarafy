import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sarafy Admin",
  description: "پنل مدیریت صرافی Sarafy",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
