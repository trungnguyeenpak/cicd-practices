import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'NextJS CI/CD Demo',
  description: 'Hands-on CI/CD with GitHub Actions and AWS',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
