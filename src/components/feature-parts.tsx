import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { SectionLink } from "@/components/section-link";
import { features, type FeatureName } from "@/content/features";
import { launchLabel } from "@/lib/site";

/** The heading, summary, and first action of a feature page. */
export function FeatureIntro({
  feature,
  heading,
  children,
}: {
  feature: FeatureName;
  heading: ReactNode;
  /** The introduction. */
  children: ReactNode;
}) {
  const { label, path } = features[feature];
  return (
    <div className="intro">
      <Breadcrumbs
        items={[
          { name: "Features", path: "/features" },
          { name: label, path },
        ]}
      />
      <h1 id="feature-title" className="page-title">
        {heading}
      </h1>
      <p className="lead">{children}</p>
      <SectionLink href="#get" className="button">
        {launchLabel}
      </SectionLink>
    </div>
  );
}

/** The one feature that belongs to this one, and help with it. */
export function Related({
  feature,
  reason,
  help,
}: {
  feature: FeatureName;
  /** Why a reader of this page would go there. */
  reason: string;
  /** A question that the Support page answers. */
  help: { id: string; question: string };
}) {
  return (
    <nav className="related" aria-labelledby="related-title">
      <div className="wrap split">
        <h2 id="related-title" className="heading">
          Where to go next
        </h2>
        <ul>
          <li>
            <Link
              href={features[feature].path}
              prefetch={false}
              className="link"
            >
              <span>{features[feature].link}</span>
            </Link>
            <p>{reason}</p>
          </li>
          <li>
            <SectionLink href={`/support#${help.id}`} className="link">
              <span>{help.question}</span>
            </SectionLink>
            <p>Find the answer in Support.</p>
          </li>
        </ul>
      </div>
    </nav>
  );
}
