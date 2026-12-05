import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Figtree } from 'next/font/google';
import './globals.css';
import InstallPrompt from '@/components/InstallPrompt';
import PwaRegister from '@/components/PwaRegister';
import { AppProvider } from '@/lib/app-context';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display' });
const body = Figtree({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  title: 'Isrealight Tech Hub',
  description: 'Learn web development with classes, exercises, tests and certificates, plus bonus courses in 3D, design and cybersecurity.',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Isrealight', statusBarStyle: 'default' },
};

export const viewport: Viewport = { themeColor: '#0C2145' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <AppProvider>{children}<InstallPrompt /></AppProvider>
        <PwaRegister />
      </body>
    </html>
  );
}
