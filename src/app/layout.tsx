import type { Metadata, Viewport } from "next";
import { Fraunces, Nunito } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import { withBase } from "@/lib/paths";
import { ChristmasScene } from "@/components/christmas";
import { PwaRegister } from "@/components/pwa";
import "./globals.css";

const sans = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
  weight: ["400", "600", "700", "800"],
});

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Secret Santa Gift",
    template: "%s · Secret Santa Gift",
  },
  description: "Tirage au sort de Secret Santa : listes, profils, arbres à souhaits et budget cadeau.",
  applicationName: "Secret Santa Gift",
  appleWebApp: {
    capable: true,
    title: "Secret Santa Gift",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: withBase("/icons/icon-192.png"), sizes: "192x192", type: "image/png" },
      { url: withBase("/icons/icon-512.png"), sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: withBase("/icons/apple-touch-icon.png"), sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#10281c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
      <html lang="fr" className={`${sans.variable} ${display.variable} h-full`}>
        <head>
          <meta name="apple-mobile-web-app-capable" content="yes" />
        </head>
      <body className="min-h-dvh font-sans antialiased">
        <AuthProvider>
          <PwaRegister />
          <ChristmasScene>{children}</ChristmasScene>
        </AuthProvider>
      </body>
    </html>
  );
}
