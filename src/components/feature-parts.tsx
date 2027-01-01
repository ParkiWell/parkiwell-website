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
