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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${outfit.variable} antialiased flex flex-col min-h-screen`}
        suppressHydrationWarning
      >
        <GlobalErrorSuppressor />
        <div className="flex-1">
          {children}
        </div>
        <SiteFooter />
      </body>
    </html>
  );
}
