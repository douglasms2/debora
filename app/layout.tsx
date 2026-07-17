import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const display = Cormorant_Garamond({ variable: "--font-display", subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"] });
const sans = Manrope({ variable: "--font-sans", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export async function generateMetadata(): Promise<Metadata> {
  const incoming = await headers();
  const host = incoming.get("x-forwarded-host") ?? incoming.get("host") ?? "localhost:4175";
  const protocol = incoming.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;
  const title = "Nail&Design Studio | Débora Lima — Jataí";
  const description = "Unhas elegantes, naturais e resistentes. Alongamento, manutenção, esmaltação em gel, manicure e pedicure com hora marcada em Jataí-GO.";
  return {
    metadataBase: new URL(origin),
    title,
    description,
    keywords: ["nail designer Jataí", "alongamento de unhas Jataí", "manicure Jataí", "esmaltação em gel Jataí"],
    icons: { icon: "/favicon.svg" },
    openGraph: { title, description, locale: "pt_BR", type: "website", url: origin, images: [{ url: `${origin}/og.png`, width: 1200, height: 630, alt: "Nail&Design Studio — Unhas elegantes, naturais e resistentes" }] },
    twitter: { card: "summary_large_image", title, description, images: [`${origin}/og.png`] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body className={`${display.variable} ${sans.variable}`}>{children}</body></html>;
}
