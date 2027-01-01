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

  /** The questions that visitors have most often, and where the answers are. */
  const points = [
    {
      title: "On your device",
      text: "Your health records are encrypted there. They stay there unless you share them or create an account.",
      href: section("Information on your device"),
    },
    {
      title: "In your account",
      text: "An account is optional. ParkiWell asks for your consent before it stores health records online.",
      href: section("Information in your account"),
    },
    {
      title: "Other companies",
      text: "YouTube, Google MediaPipe, Supabase, and Anthropic each receive different information.",
      href: section("Who receives information"),
    },
    {
      title: "Your choices",
      text: "Export your records, delete them, or withdraw your consent at any time.",
      href: section("Your choices and rights"),
    },
  ];

  return (
    <LegalPage document={document} path="/privacy">
      <nav aria-label="Common topics">
        <ul className="points">
          {points.map(({ title, text, href }) => (
            <li key={title}>
              <SectionLink href={href} className="link">
                <span>{title}</span>
              </SectionLink>
              <p>{text}</p>
            </li>
          ))}
        </ul>
        <p className="small">
          Separate policies cover consumer health data in{" "}
          <Link href="/privacy/washington" className="inline-link">
            Washington
          </Link>{" "}
          and{" "}
          <Link href="/privacy/nevada" className="inline-link">
            Nevada
          </Link>
          .
        </p>
      </nav>
    </LegalPage>
  );
}
