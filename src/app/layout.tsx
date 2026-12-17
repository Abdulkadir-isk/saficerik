import type { Metadata } from "next";
import {
  JetBrains_Mono,
  Newsreader,
  Plus_Jakarta_Sans,
} from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://saficerik.com.tr"),
  title: {
    default: "Safİçerik — Türkçe Kozmetik Etiket ve INCI Analizi",
    template: "%s | Safİçerik",
  },
  description:
    "Kozmetik ürünlerin içindekiler (INCI) listesini cilt tipinize göre analiz edin, etken madde çakışmalarını kontrol edin ve sade Türkçe içerik sözlüğünü keşfedin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      suppressHydrationWarning
      className={`${newsreader.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="flex min-h-screen flex-col bg-canvas font-sans text-ink antialiased"
      >
        <a
          href="#icerik"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-botanical focus:px-4 focus:py-2.5 focus:text-xs focus:font-semibold focus:text-surface"
        >
          İçeriğe atla
        </a>
        <Header />
        <main id="icerik" className="w-full flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
