import Link from 'next/link';
import { Suspense } from 'react';
import AuthButton from '@/components/AuthButton';
import './globals.css';

export const metadata = {
  title: 'Ultimate Gaming Guide',
  description: 'Your premium source for everything from basics to advanced builds.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-950 text-gray-100 min-h-screen flex flex-col pt-16 selection:bg-purple-900 selection:text-white">
        <nav className="fixed top-0 w-full bg-gray-950/80 backdrop-blur-md border-b border-gray-800 z-50">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <Link href="/" className="text-2xl font-black tracking-tighter text-white flex items-center gap-2">
              <span className="text-purple-500">UGG</span>
              <span className="hidden sm:inline">Library</span>
            </Link>
            <div className="flex gap-6 items-center">
              <Link href="/games" className="text-sm font-semibold text-gray-300 hover:text-white transition-colors">
                Games
              </Link>
              <Suspense fallback={<div className="w-20 h-8 bg-gray-800 rounded-lg animate-pulse" />}>
                <AuthButton />
              </Suspense>
            </div>
          </div>
        </nav>
        
        <main className="flex-grow">
          {children}
        </main>
        
        <footer className="border-t border-gray-800 py-8 text-center text-gray-500 text-sm mt-12 bg-gray-900/30">
          <p>© 2026 Ultimate Gaming Guide. Built with Next.js.</p>
        </footer>
      </body>
    </html>
  );
}
