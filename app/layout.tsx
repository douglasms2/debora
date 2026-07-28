import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";
import "./gallery.css";
import "./booking-system.css";
import "./hero-photo.css";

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
  return <html lang="pt-BR"><body>{children}</body></html>;
}
