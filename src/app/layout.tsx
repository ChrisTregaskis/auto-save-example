import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Notification Auto-Save Prototype',
  description: 'A prototype demonstrating batched auto-save functionality for notification settings',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}