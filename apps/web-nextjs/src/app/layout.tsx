import type { ReactNode } from 'react';
import { Be_Vietnam_Pro, Lora } from 'next/font/google';
import './globals.css';

// Georgia and most system fonts lack Vietnamese stacked diacritics, so both faces ship with the app.
const sans = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--haven-font-sans',
  display: 'swap',
});
const serif = Lora({
  subsets: ['latin', 'vietnamese'],
  variable: '--haven-font-serif',
  display: 'swap',
});

export const metadata = {
  title: 'Haven — Không Gian Bình Yên & Cân Bằng Tâm Trí',
  description:
    'Không gian lắng nghe, xoa dịu lo âu, vượt qua trầm cảm và cân bằng giấc ngủ mỗi ngày.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout(props: { children: ReactNode }) {
  return (
    <html lang="vi" className={`${sans.variable} ${serif.variable}`}>
      <body>{props.children}</body>
    </html>
  );
}
