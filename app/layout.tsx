import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  metadataBase: new URL("https://assenso-painel.iagofreitasshorts2.chatgpt.site"),
  title: {
    default: "Assenso — Painel de assinaturas",
    template: "%s | Assenso",
  },
  description: "Organize assinaturas, acompanhe gastos recorrentes e decida sobre cada renovação com clareza.",
  applicationName: "Assenso",
  authors: [{ name: "Iago Freitas", url: "https://github.com/devfreitasy" }],
  creator: "Iago Freitas",
  keywords: [
    "assinaturas",
    "finanças pessoais",
    "cobranças recorrentes",
    "orçamento",
    "local-first",
  ],
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: "Assenso",
    title: "Assenso — Assinaturas sob controle",
    description: "Organize assinaturas, acompanhe gastos recorrentes e renove com mais clareza.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Assenso — Assinaturas sob controle" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Assenso — Assinaturas sob controle",
    description: "Organize assinaturas, acompanhe gastos recorrentes e renove com mais clareza.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
