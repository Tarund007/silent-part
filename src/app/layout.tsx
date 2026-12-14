import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SILENT PART — 5-Second Impulse Confessional',
  description:
    'Blurt out the unfiltered truth you normally hesitate to say before the 5.00-second fuse hits zero. Zero login. Zero IP logs.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0D0D0F] text-[#F6F4EE] font-sans antialiased selection:bg-[#F59E0B] selection:text-[#141416]">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
