import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Artisan Latte — Iced Dirty Matcha",
  description: "Experience the perfect fusion of ceremonial matcha and single-origin espresso. Handcrafted daily in limited batches.",
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='46' fill='%23050505'/%3E%3Ccircle cx='50' cy='50' r='38' stroke='%237db648' stroke-width='8' fill='none'/%3E%3Cpath d='M38 52 C38 42 48 34 62 38 C62 48 54 62 38 62' fill='%237db648'/%3E%3C/svg%3E",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
