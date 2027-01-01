import type { Metadata } from "next";
import Link from "next/link";
import { Cloth } from "@/components/cloth";
import { pictures } from "@/lib/pictures";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="missing">
      <div className="missing__cloth" aria-hidden="true">
        <Cloth picture={pictures["hero-cloth"]} align={[1, 0.5]} />
      </div>
      <div className="wrap">
        <h1 className="page-title">We can’t find that page.</h1>
        <p className="lead">
          The link may be out of date, or the address may have a typo.
        </p>
        <div className="missing__links">
          <Link href="/" prefetch={false} className="button">
            Go to the home page
          </Link>
          <Link href="/features" className="link">
            <span>See all features</span>
          </Link>
          <Link href="/support" className="link">
            <span>Contact support</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
