import type { Metadata } from "next";
import Toolbox from "@/components/Toolbox";

const SITE_URL = process.env.SITE_URL ?? "https://wrappp.io";
const REDIRECT_BASE = process.env.REDIRECT_BASE ?? "https://go.wrappp.io";

export const metadata: Metadata = {
  alternates: { canonical: SITE_URL },
};

// JSON-LD structured data
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "DevKit",
      description:
        "Free to use developer toolbox: URL shortener, JSON formatter and diff, password generator, Base64, JWT decoder, case converter and YAML validator.",
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${SITE_URL}/?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#app`,
      name: "DevKit",
      url: SITE_URL,
      description:
        "Developer toolbox with a URL shortener (QR codes, 30-day rolling expiry), JSON formatter and diff, password generator, Base64, JWT decoder, case converter and YAML validator.",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        description: "Free tier — no account required",
      },
      author: {
        "@type": "Organization",
        name: "Gatto Lab",
        url: "https://github.com/gattolab",
      },
      featureList: [
        "URL shortening with QR codes",
        "JSON formatter and diff",
        "Password generator",
        "Base64 encoder and decoder",
        "JWT decoder",
        "Case converter",
        "YAML validator",
        "No account required",
      ],
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: "Gatto Lab",
      url: "https://github.com/gattolab",
      logo: `${SITE_URL}/icon.svg`,
      sameAs: [
        "https://github.com/gattolab",
        "https://github.com/gattolab/wrappp",
      ],
    },
  ],
};

export default async function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Toolbox redirectBase={REDIRECT_BASE} />
    </>
  );
}
