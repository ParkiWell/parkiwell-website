import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Art, PreloadArt } from "@/components/art";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CoachDemo } from "@/components/coach-demo";
import { SectionLink } from "@/components/section-link";
import { features } from "@/content/features";
import { pageMetadata } from "@/lib/metadata";
import { pictures } from "@/lib/pictures";

type Props = { params: Promise<{ slug: string }> };

const pictureSizes = "(min-width: 60rem) 40rem, min(100vw, 36rem)";

export const dynamicParams = false;

export function generateStaticParams() {
  return features.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const feature = features.find((item) => item.slug === slug);
  if (!feature) notFound();
  return pageMetadata(feature.title, feature.description, `/features/${slug}`);
}

export default async function FeaturePage({ params }: Props) {
  const { slug } = await params;
  const feature = features.find((item) => item.slug === slug);
  if (!feature) notFound();

  const opening = (
    <div>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Features", path: "/features" },
          { name: feature.label, path: `/features/${slug}` },
        ]}
      />
      <h1 className="title-large">{feature.heading}</h1>
      <p className="lead mt-6 max-w-[34rem]">{feature.intro}</p>
      <p className="mt-8">
        <SectionLink href="/#get" className="button">
          Join the launch list
        </SectionLink>
      </p>
    </div>
  );

  return (
    <article>
      {slug === "motion-coach" ? (
        <header data-scope="night" className="night feature-coach">
          <div className="coach__sky" aria-hidden="true">
            <Art picture={pictures.night} alt="" sizes="100vw" />
          </div>
          <div className="wrap coach__top">
            {opening}
            <CoachDemo />
          </div>
        </header>
      ) : (
        <header className="feature-top">
          <PreloadArt picture={feature.picture} sizes={pictureSizes} />
          <div className="wrap feature-top__grid">
            {opening}
            <Art
              picture={feature.picture}
              alt={feature.alt}
              sizes={pictureSizes}
              className="feature-top__picture"
            />
          </div>
        </header>
      )}

      <div className="wrap feature-body">
        {feature.sections.map(({ heading, paragraphs, picture }) => (
          <section key={heading}>
            <h2 className="heading">{heading}</h2>
            <div>
              {paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {picture && (
                <Art
                  picture={picture.files}
                  alt={picture.alt}
                  sizes="(min-width: 40rem) 34rem, 92vw"
                  className={`feature-body__picture ${picture.style ?? ""}`}
                />
              )}
            </div>
          </section>
        ))}
      </div>

      <nav className="feature-next" aria-labelledby="other-features">
        <div className="wrap">
          <h2 id="other-features" className="title">
            More features
          </h2>
          <ul>
            {features
              .filter((item) => item.slug !== slug)
              .map((item) => (
                <li key={item.slug}>
                  <Link href={`/features/${item.slug}`} prefetch={false}>
                    <span className="heading">{item.label}</span>
                    <span>{item.summary}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </nav>
    </article>
  );
}
