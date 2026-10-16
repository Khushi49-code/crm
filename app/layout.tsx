import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Dcodes Smart CRM',
  description: 'Multi-product CRM platform for Dcodes Technologies'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
