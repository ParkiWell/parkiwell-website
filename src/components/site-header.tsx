"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Close, Menu, Moon, Sun } from "@/components/icons";
import { Mark } from "@/components/mark";
import { SectionLink } from "@/components/section-link";
import { nav } from "@/lib/site";
import { readTheme, subscribeToTheme, switchTheme } from "@/lib/theme";

/** Distance from the top of the window to the middle of the header, in pixels. */
const HEADER_LINE = 40;

/**
 * What is under the header: whether the page has moved, and the color scope of
 * the section there. A section names its scope with `data-scope`, and the
 * header takes the same colors.
 */
function useBackdrop(pathname: string) {
  const [raised, setRaised] = useState(false);
  const [scope, setScope] = useState("");

  useEffect(() => {
    const update = () => {
      const sections = document.querySelectorAll<HTMLElement>("[data-scope]");
      const under = Array.from(sections).find((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= HEADER_LINE && bottom > HEADER_LINE;
      });
      setRaised(window.scrollY > 16);
      setScope(under?.dataset.scope ?? "");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  return { raised, scope };
}

const isSection = (href: string): href is `/#${string}` =>
  href.startsWith("/#");

function ThemeButton() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    readTheme,
    () => "light" as const,
  );
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={`Use ${next} appearance`}
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        void switchTheme(next, {
          x: box.left + box.width / 2,
          y: box.top + box.height / 2,
        });
      }}
    >
      {theme === "dark" ? <Sun /> : <Moon />}
    </button>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { raised, scope } = useBackdrop(pathname);
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(pathname);
  // Close the menu on every navigation, including Back and Forward.
  if (page !== pathname) {
    setPage(pathname);
    setOpen(false);
  }
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    // Keep the keyboard and screen readers out of the page behind the menu.
    const behind = document.querySelectorAll("main, footer");
    behind.forEach((element) => element.setAttribute("inert", ""));
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const wide = window.matchMedia("(min-width: 60rem)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      behind.forEach((element) => element.removeAttribute("inert"));
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const close = () => setOpen(false);
  const links = nav.map(({ href, label }) => (
    <li key={href}>
      {isSection(href) ? (
        <SectionLink href={href} onClick={close}>
          {label}
        </SectionLink>
      ) : (
        <Link
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          onClick={close}
        >
          {label}
        </Link>
      )}
    </li>
  ));

  return (
    <header
      className={`site-header ${scope}`}
      data-raised={raised || undefined}
      data-open={open || undefined}
    >
      <div className="wrap">
        <div className="site-header__bar">
          {/* Prefetching the home page would also download its first picture. */}
          <Link
            href="/"
            prefetch={false}
            className="brand"
            onClick={close}
          >
            <Mark />
            ParkiWell
          </Link>
          <nav aria-label="Main" className="site-nav">
            <ul className="flex">{links}</ul>
          </nav>
          <ThemeButton />
          <SectionLink href="/#get" className="button button--small">
            Join the launch list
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
        <nav
          id="site-menu"
          aria-label="Menu"
          className="site-menu"
          hidden={!open}
        >
          <ul>
            {links}
            <li>
              <SectionLink href="/#get" onClick={close}>
                Join the launch list
              </SectionLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
