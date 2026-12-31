import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Classes · Learning Dashboard",
  description:
    "A glassmorphism learning-management dashboard built with Next.js, Tailwind CSS and GSAP.",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#dbe9ef] text-slate-900 antialiased">{children}</body>
    </html>
  );
}
