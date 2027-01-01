import { Mark } from "@/components/mark";
import { MotionButton } from "@/components/motion-button";
import { PageLink } from "@/components/page-link";
import { SectionLink } from "@/components/section-link";
import { footerGroups, legalNotice, site } from "@/lib/site";

const hasFragment = (href: string): href is `${string}#${string}` =>
  href.includes("#");

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__grid">
        <div className="site-footer__about">
          <PageLink href="/" prefetch={false} className="brand">
            <Mark />
            {site.name}
          </PageLink>
          <p className="small">{legalNotice}</p>
          <MotionButton />
        </div>
        <nav aria-label="Footer" className="site-footer__groups">
          {footerGroups.map(({ title, links }) => (
            <div key={title}>
              <h2>{title}</h2>
              <ul>
                {links.map(({ href, label }) => (
                  <li key={href}>
                    {hasFragment(href) ? (
                      <SectionLink href={href}>{label}</SectionLink>
                    ) : (
                      <PageLink href={href} prefetch={false}>
                        {label}
                      </PageLink>
                    )}
                  </li>
                ))}
                {title === "Help" && (
                  <li>
                    <a href={`mailto:${site.email}`}>Email us</a>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
