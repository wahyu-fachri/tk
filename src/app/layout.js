'use client';
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NotificationContainer from "@/components/NotificationContainer";
import { Providers } from "@/contexts";
import { usePathname } from 'next/navigation';

export default function RootLayout({ children }) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith('/dashboard');

  return (
    <html lang="id">
      <body className="antialiased min-h-screen flex flex-col">
        <Providers>
          {!isDashboard && <Header />}
          <main className={isDashboard ? "min-h-screen" : "flex-grow"}>
            {children}
          </main>
          {!isDashboard && <Footer />}
          <NotificationContainer />
        </Providers>
      </body>
    </html>
  );
}
