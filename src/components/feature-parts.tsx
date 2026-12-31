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
      <p className="small">
        ParkiWell is coming to iPhone and Android in the United States.
      </p>
    </div>
  );
}

/** Where to go next, with the reason for each link. */
export function Related({
  items,
}: {
  items: readonly { feature: FeatureName; reason: string }[];
}) {
  return (
    <nav className="related" aria-labelledby="related-title">
      <div className="wrap">
        <h2 id="related-title" className="heading">
          More ways to use ParkiWell
        </h2>
        <ul>
          {items.map(({ feature, reason }) => (
            <li key={feature}>
              <Link href={features[feature].path} prefetch={false} className="link">
                <span>{features[feature].link}</span>
              </Link>
              <p>{reason}</p>
            </li>
          ))}
          <li>
            <Link href="/features" className="link">
              <span>See all features</span>
            </Link>
            <p>Including resources, the community, and backup.</p>
          </li>
        </ul>
      </div>
    </nav>
  );
}
