import { Closing, Faq } from "@/components/home/closing";
import { Coach } from "@/components/home/coach";
import { Day } from "@/components/home/day";
import { Hero } from "@/components/home/hero";
import { Records } from "@/components/home/records";
import { Origin, Trust } from "@/components/home/trust";
import { StructuredData } from "@/components/structured-data";
import { icons } from "@/lib/brand";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  description: site.description,
  path: "/",
});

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
      <Day />
      <Coach />
      <Records />
      <Trust />
      <Origin />
      <Faq />
      <Closing />
    </>
  );
}
