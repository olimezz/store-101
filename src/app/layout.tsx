import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/Providers";
import { StorefrontChrome } from "@/components/StorefrontChrome";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default:
      "STORE 101 — Pneumatici Online al Miglior Prezzo | Auto, SUV 4x4 e Furgoni",
    template: "%s | STORE 101",
  },
  description:
    "Acquista pneumatici online per auto, 4x4/SUV e trasporto leggero dai migliori marchi (Michelin, Pirelli, Continental, Bridgestone, Goodyear). Ricerca rapida per misura, prezzi da distribuzione diretta, logistica integrata Italia/Import, -5% su 4 gomme e checkout sicuro Stripe.",
  keywords: [
    "pneumatici online",
    "pneumatici al miglior prezzo",
    "cerca pneumatici per misura",
    "gomme auto",
    "gomme SUV 4x4",
    "pneumatici trasporto leggero",
    "pneumatici estivi",
    "pneumatici invernali 3PMSF",
    "pneumatici 4 stagioni",
    "STORE 101",
  ],
};

export const viewport: Viewport = {
  themeColor: "#0052FF",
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
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#F8FAFC] font-sans text-[#0F172A] antialiased">
        <Providers>
          <StorefrontChrome>{children}</StorefrontChrome>
        </Providers>
      </body>
    </html>
  );
}
