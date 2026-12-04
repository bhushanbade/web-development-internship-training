import type { Metadata } from 'next';
import AppShell from '@/components/AppShell';
import './globals.css';

export const metadata: Metadata = {
  title: 'PugArch Task Hub | Next.js App Router',
  description: 'Day 6 Next.js App Router multi-page application with shared layouts and dynamic routes.'
};

/**
 * Root Layout (Server Component).
 * Wraps every route in a shared HTML document and persistent AppShell navigation.
 */
export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
