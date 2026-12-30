import { Closing, Faq } from "@/components/home/closing";
import { Coach } from "@/components/home/coach";
import { Hero } from "@/components/home/hero";
import { Records } from "@/components/home/records";
import { Today } from "@/components/home/today";
import { Access, Origin, Privacy } from "@/components/home/trust";
import { StructuredData } from "@/components/structured-data";
import { icons } from "@/lib/brand";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = pageMetadata(site.title, site.description, "/");

const organization = `${site.url}/#organization`;

export default function HomePage() {
  return (
    <>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": organization,
              name: site.name,
              url: `${site.url}/`,
              logo: `${site.url}${icons.large}`,
              email: site.email,
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "customer support",
                email: site.email,
                url: `${site.url}/support`,
              },
            },
            {
              "@type": "WebSite",
              "@id": `${site.url}/#website`,
              name: site.name,
              url: `${site.url}/`,
              description: site.description,
              inLanguage: "en",
              publisher: { "@id": organization },
            },
          ],
        }}
      />
      <Hero />
      <Today />
      <Coach />
      <Records />
      <Privacy />
      <Access />
      <Origin />
      <Faq />
      <Closing />
    </>
  );
}
