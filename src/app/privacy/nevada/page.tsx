import { LegalPage } from "@/components/legal-page";
import { loadLegalDocument } from "@/lib/legal";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Nevada Consumer Health Data Privacy Policy",
  "How ParkiWell handles consumer health data under Nevada law, who receives it, and the rights you have.",
  "/privacy/nevada",
);

export default async function NevadaPrivacyPage() {
  return <LegalPage document={await loadLegalDocument("privacy-nevada")} />;
}
