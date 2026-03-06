import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Landlord-Tenant Platform",
  description: "Premium property management in Nigeria",
};

import { SiteFooter } from "@/components/site-footer";
import { GlobalErrorSuppressor } from "@/components/global-error-suppressor";
import { NotificationsProvider } from "@/components/notifications/notifications-provider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{
          __html: `
            window.addEventListener('error', function(e) {
              if (e.message && (e.message.toLowerCase().includes('abort') || e.message.toLowerCase().includes('signal is aborted'))) {
                e.preventDefault();
                e.stopImmediatePropagation();
              }
            }, true);
            window.addEventListener('unhandledrejection', function(e) {
              if (e.reason && e.reason.message && (e.reason.message.toLowerCase().includes('abort') || e.reason.message.toLowerCase().includes('signal is aborted'))) {
                e.preventDefault();
                e.stopImmediatePropagation();
              }
            }, true);
          `
        }} />
      </head>
      <body
        className={`${outfit.variable} antialiased flex flex-col min-h-screen`}
        suppressHydrationWarning
      >
        <GlobalErrorSuppressor />
        <NotificationsProvider>
          <div className="flex-1">
            {children}
          </div>
        </NotificationsProvider>
        <SiteFooter />
      </body>
    </html>
  );
}
