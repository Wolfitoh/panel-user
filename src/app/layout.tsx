import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import { PanelShell } from "@/components/panel-shell";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-body"
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display"
});

export const metadata: Metadata = {
  title: "Panel de Usuario | Anuncia",
  description: "Base del nuevo panel de usuario construido con Next.js."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" data-theme="anuncia" suppressHydrationWarning>
      <body
        className={`${manrope.variable} ${spaceGrotesk.variable} antialiased`}
        suppressHydrationWarning
      >
        <PanelShell>{children}</PanelShell>
      </body>
    </html>
  );
}
