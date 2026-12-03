import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const titulo = Fredoka({
  variable: "--font-titulo",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const corpo = Nunito({
  variable: "--font-corpo",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Pipokinha 🍿",
    template: "%s · Pipokinha 🍿",
  },
  description: "Jogos de festa pra jogar passando o celular de mão em mão.",
  applicationName: "Pipokinha",
};

export const viewport: Viewport = {
  themeColor: "#0f0c09",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${corpo.variable} antialiased`}>
      <body className="min-h-dvh font-sans">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
