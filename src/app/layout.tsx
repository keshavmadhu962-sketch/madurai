
import type { Metadata } from 'next';
import './globals.css';
import { AppShell } from '@/components/layout/app-shell';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { LanguageProvider } from '@/context/language-context';
import { LanguageGate } from '@/components/language-gate';

export const metadata: Metadata = {
  title: 'Clean Madurai 360',
  description: 'Smart Civic Complaint and Circular Economy Platform for Madurai City',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased selection:bg-accent selection:text-white">
        <FirebaseClientProvider>
          <LanguageProvider>
            <LanguageGate>
              <AppShell>
                {children}
              </AppShell>
              <Toaster />
            </LanguageGate>
          </LanguageProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
