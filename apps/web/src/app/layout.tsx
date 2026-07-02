import type { Metadata } from 'next';
import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Providers from '@/components/Providers';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const space = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' });

export const metadata: Metadata = {
  title: 'ORBITENV — Real DevOps. Real Infrastructure. Zero Cost.',
  description:
    'Spin up Docker, Kubernetes, and cloud environments in seconds. Destroy them automatically. Level up your skills.',
  metadataBase: new URL('https://orbitenv.dev'),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${space.variable} ${mono.variable}`}>
      <body className="orbit-bg font-body antialiased text-ink">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
