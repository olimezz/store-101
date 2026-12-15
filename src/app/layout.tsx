import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/Providers";
import { StorefrontChrome } from "@/components/StorefrontChrome";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default:
      "STORE 101 — Pneumatici Online DELMAX e Multimarca | Auto, SUV 4x4 e Furgoni",
    template: "%s | STORE 101",
  },
  description:
    "Acquista online pneumatici per auto, SUV 4x4 e furgoni su STORE 101 (Pneustore 101 Srls). Gamma DELMAX in pronta consegna e grandi marchi internazionali, ricerca rapida per misura, spedizione inclusa in tutta Italia e ritiro a Roma.",
  keywords: [
    "pneumatici online",
    "gomme auto",
    "pneumatici DELMAX",
    "cerca pneumatici per misura",
    "gomme SUV 4x4",
    "pneumatici furgoni",
    "pneumatici estivi",
    "pneumatici invernali",
    "pneumatici 4 stagioni",
    "ritiro pneumatici Roma",
    "STORE 101",
    "Pneustore 101",
  ],
};

export const viewport: Viewport = {
  themeColor: "#082839",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#F3F5F4] font-sans text-[#122E3E] antialiased">
        <Providers>
          <StorefrontChrome>{children}</StorefrontChrome>
        </Providers>
      </body>
    </html>
  );
}
