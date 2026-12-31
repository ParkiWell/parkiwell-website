import { LegalPage } from "@/components/legal-page";
import { loadLegalDocument } from "@/lib/legal";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description:
    "The terms for using ParkiWell, including the medical disclaimer, medication reminders, exercising safely, and the community rules.",
  path: "/terms",
});

export default async function TermsPage() {
  return (
    <LegalPage document={await loadLegalDocument("terms")} path="/terms" />
  );
}
