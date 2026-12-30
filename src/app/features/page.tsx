import Link from "next/link";
import { Art } from "@/components/art";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { features } from "@/content/features";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Features for Everyday Parkinson's Care",
  "See how ParkiWell keeps track of Parkinson's medications, symptoms, and practice, and how Motion Coach gives feedback through your phone's camera.",
  "/features",
);

const more = [
  {
    title: "Community",
    text: "Post, comment, and read what other members share, under an alias unless you choose to show your name. The community is optional and needs an account.",
  },
  {
    title: "Resources",
    text: "Find helplines, specialists, daily living guides, and urgent help. Resources are open to everyone, with or without an account.",
  },
  {
    title: "Backup and export",
    text: "Back up your records with an account, or export them to a file and restore them later. A restore adds missing records and replaces none.",
  },
  {
    title: "Appearance",
    text: "Choose light, dark, or the same as your phone. The app also follows your phone’s text size and contrast settings.",
  },
];

export default function FeaturesPage() {
  return (
    <>
      <section className="page-top">
        <div className="wrap">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Features", path: "/features" },
            ]}
          />
          <h1 className="title-large max-w-[14ch]">
            What you can do with ParkiWell
          </h1>
        </div>
      </section>
      <section className="feature-index" aria-label="Main features">
        <div className="wrap">
          <ul>
            {features.map((feature) => (
              <li key={feature.slug}>
                <Link href={`/features/${feature.slug}`} prefetch={false}>
                  <div>
                    <h2 className="title">{feature.label}</h2>
                    <p className="lead">{feature.summary}</p>
                    <span className="link">
                      <span>Read more</span>
                    </span>
                  </div>
                  {/* Motion Coach gets the phone, and the others a close-up. */}
                  <Art
                    picture={feature.detail ?? feature.picture}
                    alt=""
                    sizes="(min-width: 48rem) 34rem, 92vw"
                    className={
                      feature.detail ? "feature-index__detail cut" : ""
                    }
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="more">
        <div className="wrap">
          <h2 className="title">Also in the app</h2>
          <dl>
            {more.map((item) => (
              <div key={item.title}>
                <dt className="heading">{item.title}</dt>
                <dd>{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
