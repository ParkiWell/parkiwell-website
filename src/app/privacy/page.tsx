import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { SectionLink } from "@/components/section-link";
import { loadLegalDocument } from "@/lib/legal";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "What ParkiWell stores on your device and in your account, which companies receive information, and how to export or delete your records.",
  path: "/privacy",
});

export default async function PrivacyPage() {
  const document = await loadLegalDocument("privacy");
  /** The address of a numbered section of the policy. */
  const section = (title: string) => {
    const found = document.sections.find((item) => item.title === title);
    if (!found) throw new Error(`The Privacy Policy has no “${title}” section`);
    return `#${found.id}` as const;
  };

  return (
    <LegalPage document={document} path="/privacy">
      <nav aria-label="Common questions">
        <ul className="jumps">
          <li>
            <SectionLink href={section("Information on your device")}>
              On your device
            </SectionLink>
          </li>
          <li>
            <SectionLink href={section("Information in your account")}>
              In your account
            </SectionLink>
          </li>
          <li>
            <SectionLink href={section("Who receives information")}>
              Who receives it
            </SectionLink>
          </li>
          <li>
            <SectionLink href={section("Your choices and rights")}>
              Delete or export
            </SectionLink>
          </li>
          <li>
            <Link href="/privacy/washington">Washington</Link>
          </li>
          <li>
            <Link href="/privacy/nevada">Nevada</Link>
          </li>
        </ul>
      </nav>
    </LegalPage>
  );
}
