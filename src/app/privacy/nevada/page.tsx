import { LegalPage } from "@/components/legal-page";
import { loadLegalDocument } from "@/lib/legal";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Nevada Privacy Policy",
  description:
    "How ParkiWell handles consumer health data under Nevada law, which companies and members receive it, and how to use your rights.",
  path: "/privacy/nevada",
});

export default async function NevadaPrivacyPage() {
  return (
    <LegalPage
      document={await loadLegalDocument("privacy-nevada")}
      path="/privacy/nevada"
    />
  );
}
