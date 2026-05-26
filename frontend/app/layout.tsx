import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FlirtBot',
  description: 'She never leaves you on read',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="app-outer">
          <div className="app-wrapper">{children}</div>
        </div>
      </body>
    </html>
  );
}
