import Link from "next/link";
import { MotionButton } from "@/components/motion-button";
import { legalNotice, site } from "@/lib/site";

const links = [
  { href: "/features", label: "Features" },
  { href: "/support", label: "Support" },
  { href: "/privacy", label: "Privacy" },
  { href: "/privacy/washington", label: "Washington health data" },
  { href: "/privacy/nevada", label: "Nevada health data" },
  { href: "/terms", label: "Terms" },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="site-footer__top">
          <Link href="/" prefetch={false} className="brand">
            {site.name}
          </Link>
          <nav aria-label="Footer">
            <ul>
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
              <li>
                <a href={`mailto:${site.email}`}>Contact</a>
              </li>
            </ul>
          </nav>
        </div>
        <p className="small site-footer__notice">{legalNotice}</p>
        <MotionButton />
      </div>
    </footer>
  );
}
