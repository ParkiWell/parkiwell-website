"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";

/**
 * A link to a page, for the parts that are on every page.
 *
 * Next does nothing when the address stays the same, so a link to the open
 * page returns to its top instead.
 */
export function PageLink({
  href,
  onClick,
  ...rest
}: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const pathname = usePathname();

  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    const opensElsewhere =
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (pathname !== href || opensElsewhere) return;
    event.preventDefault();
    if (window.location.hash) window.history.replaceState(null, "", href);
    window.scrollTo(0, 0);
  };

  return <Link href={href} onClick={follow} {...rest} />;
}
