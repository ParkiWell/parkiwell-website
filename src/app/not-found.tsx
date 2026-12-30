import type { Metadata } from "next";
import Link from "next/link";
import { Cloth } from "@/components/cloth";
import { pictures } from "@/lib/pictures";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="missing">
      <div className="missing__cloth" aria-hidden="true">
        <Cloth picture={pictures["hero-cloth"]} sizes="100vw" align={[1, 0.5]} />
      </div>
      <div className="wrap">
        <h1 className="title-large">We can’t find that page.</h1>
        <p className="lead mt-6 max-w-[30rem]">
          The link may be old, or the address may have a typo.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
          <Link href="/" prefetch={false} className="button">
            Go to the home page
          </Link>
          <Link href="/support" className="link">
            <span>Contact support</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
