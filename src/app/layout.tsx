import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-inter",
});

const SITE_URL = process.env.SITE_URL ?? "https://wrappp.io";
const SITE_NAME = "DevKit";
const DEFAULT_TITLE = "DevKit — Developer Toolbox";
const DEFAULT_DESCRIPTION =
  "DevKit is a fast developer toolbox: URL shortener, JSON formatter and diff, password generator, Base64, JWT decoder, case converter and YAML validator. Free, runs in your browser, no sign-up required.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: DEFAULT_TITLE,
    template: `%s — ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "developer tools",
    "JSON formatter",
    "JWT decoder",
    "Base64 encoder",
    "YAML validator",
    "password generator",
    "URL shortener",
    "QR code generator",
  ],
  authors: [{ name: "Gatto Lab", url: "https://github.com/gattolab" }],
  creator: "Gatto Lab",
  publisher: "Gatto Lab",

  // Canonical + alternate
  alternates: {
    canonical: "/",
  },

  // Open Graph
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "DevKit — Developer Toolbox",
      },
    ],
  },

  // Twitter / X card
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ["/opengraph-image"],
    creator: "@gattolab",
    site: "@gattolab",
  },

  // Robots
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },

  // App-related
  applicationName: SITE_NAME,
  category: "technology",
  classification: "Developer Tools",

  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },  // SVG — scales to any size
      { url: "/icon", type: "image/png" },           // PNG fallback via icon.tsx
    ],
    apple: [{ url: "/apple-icon", type: "image/png" }],
  },

  // Verification placeholders — fill in once you have the codes
  // verification: {
  //   google: "YOUR_GOOGLE_SITE_VERIFICATION",
  //   yandex: "YOUR_YANDEX_VERIFICATION",
  // },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0F172A" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`scroll-smooth ${inter.variable}`}>
      <body className={`antialiased ${inter.className}`}>
        {children}
      </body>
    </html>
  );
}
