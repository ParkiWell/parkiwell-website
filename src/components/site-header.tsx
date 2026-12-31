"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Close, Menu, Moon, Sun } from "@/components/icons";
import { Mark } from "@/components/mark";
import { PageLink } from "@/components/page-link";
import { SectionLink } from "@/components/section-link";
import {
  currentIn,
  featurePages,
  launchLabel,
  nav,
  signupHref,
} from "@/lib/site";
import {
  followDevice,
  readTheme,
  subscribeToTheme,
  switchTheme,
} from "@/lib/theme";

function ThemeButton({ labelled = false }: { labelled?: boolean }) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    readTheme,
    () => "light" as const,
  );
  const next = theme === "dark" ? "light" : "dark";
  const label = `Use ${next} appearance`;
  return (
    <button
      type="button"
      className={labelled ? "site-menu__theme" : "icon-button theme-button"}
      aria-label={labelled ? undefined : label}
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        void switchTheme(next, {
          x: box.left + box.width / 2,
          y: box.top + box.height / 2,
        });
      }}
    >
      {labelled && label}
      {theme === "dark" ? <Sun /> : <Moon />}
    </button>
  );
}

/**
 * A glass bar that floats over the page. It has a surface of its own, so it
 * looks the same over every section and never has to follow the scroll position.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(pathname);
  // Close the menu on every navigation, including Back and Forward.
  if (page !== pathname) {
    setPage(pathname);
    setOpen(false);
  }
  const toggle = useRef<HTMLButtonElement>(null);
  const signup = signupHref(pathname);
  const close = () => setOpen(false);

  useEffect(followDevice, []);

  useEffect(() => {
    if (!open) return;
    // Keep the keyboard and screen readers out of the page behind the menu.
    const behind = document.querySelectorAll(
      ".skip-link, main, footer",
    );
    behind.forEach((element) => element.setAttribute("inert", ""));
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      behind.forEach((element) => element.removeAttribute("inert"));
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const link = ({ href, label }: { href: string; label: string }) => (
    <PageLink
      href={href}
      prefetch={href.startsWith("/features/") ? false : undefined}
      aria-current={currentIn(href, pathname)}
      onClick={close}
    >
      {label}
    </PageLink>
  );

  return (
    <header className="site-header" data-open={open || undefined}>
      {/* A press beside the menu closes it, as the Escape key does. */}
      <div className="site-header__shade" onClick={close} aria-hidden="true" />
      <div className="site-header__glass">
        <div className="site-header__bar">
          {/* Prefetching the home page would also download its first picture. */}
          <PageLink href="/" prefetch={false} className="brand" onClick={close}>
            <Mark />
            ParkiWell
          </PageLink>
          <nav aria-label="Main" className="site-nav">
            <ul>
              {nav.map((item) => (
                <li key={item.href}>{link(item)}</li>
              ))}
            </ul>
          </nav>
          <div className="site-header__end">
            <ThemeButton />
            <SectionLink
              href={signup}
              className="button button--small"
              onClick={close}
            >
              Get notified<span className="wide-only">&nbsp;at launch</span>
            </SectionLink>
            <button
              ref={toggle}
              type="button"
              className="icon-button menu-button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen(!open)}
            >
              {open ? <Close /> : <Menu />}
            </button>
          </div>
        </div>
        <nav
          id="site-menu"
          aria-label="Menu"
          className="site-menu"
        >
          <ul>
            {/* There is room here to list every feature under Features. */}
            {nav
              .filter(({ href }) => !href.startsWith("/features/"))
              .map((item) => (
                <li key={item.href}>
                  {link(item)}
                  {item.href === "/features" && (
                    <ul>
                      {featurePages.map((page) => (
                        <li key={page.href}>{link(page)}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
          </ul>
          <ThemeButton labelled />
          <SectionLink href={signup} className="button" onClick={close}>
            {launchLabel}
          </SectionLink>
        </nav>
      </div>
    </header>
  );
}
