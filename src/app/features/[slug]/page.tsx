import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppPhone } from "@/components/app-phone";
import { Art, PreloadArt } from "@/components/art";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Cloth } from "@/components/cloth";
import { CoachStage } from "@/components/coach-stage";
import { SectionLink } from "@/components/section-link";
import { Severity } from "@/components/severity";
import { features } from "@/content/features";
import { screens } from "@/content/screens";
import { pageMetadata } from "@/lib/metadata";
import { pictures } from "@/lib/pictures";

type Props = { params: Promise<{ slug: string }> };

const phoneSizes = "(min-width: 60rem) 21rem, 18.5rem";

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
      {feature.screen ? (
        <header className="feature-top">
          <PreloadArt
            picture={screens[feature.screen].picture}
            sizes={phoneSizes}
          />
          <div className="wrap feature-top__grid">
            {opening}
            <div className="feature-top__scene">
              <div className="feature-top__cloth" aria-hidden="true">
                <Cloth picture={pictures["page-cloth"]} sizes="62rem" />
              </div>
              <AppPhone
                start={feature.screen}
                pose={{ turn: -19, tilt: 3, sweep: 40 }}
                sizes={phoneSizes}
              />
              <p className="small feature-top__hint">
                Press the buttons on the phone, or drag it to turn it.
              </p>
            </div>
          </div>
        </header>
      ) : (
        <header data-scope="sky" className="sky coach coach--top">
          <div className="coach__sky" aria-hidden="true">
            <Cloth
              picture={pictures["coach-cloth"]}
              sizes="(min-aspect-ratio: 16/10) 100vw, 160vh"
              align={[1, 0.3]}
            />
          </div>
          <div className="wrap">
            <CoachStage heading="h2">{opening}</CoachStage>
          </div>
        </header>
      )}

      <div className="wrap feature-body">
        {feature.sections.map(({ heading, paragraphs, picture, severity }) => (
          <section key={heading}>
            <h2 className="heading">{heading}</h2>
            <div>
              {paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {severity && (
                <div className="feature-body__severity">
                  <Severity />
                </div>
              )}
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

      <nav className="feature-next tinted" aria-labelledby="other-features">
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
