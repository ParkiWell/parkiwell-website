import { LegalPage } from "@/components/legal-page";
import { loadLegalDocument } from "@/lib/legal";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Washington Consumer Health Data Privacy Policy",
  "How ParkiWell handles consumer health data under Washington law, who receives it, and the rights you have.",
  "/privacy/washington",
);

export default async function WashingtonPrivacyPage() {
  return <LegalPage document={await loadLegalDocument("privacy-washington")} />;
}
