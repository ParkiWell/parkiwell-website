import { LegalPage } from "@/components/legal-page";
import { loadLegalDocument } from "@/lib/legal";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Washington Privacy Policy",
  description:
    "How ParkiWell handles consumer health data under the Washington My Health My Data Act, who receives it, and how to use your rights.",
  path: "/privacy/washington",
});

export default async function WashingtonPrivacyPage() {
  return (
    <LegalPage
      document={await loadLegalDocument("privacy-washington")}
      path="/privacy/washington"
    />
  );
}
