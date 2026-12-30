import type { ComponentProps } from "react";

/**
 * A link to a section of the home page, such as `/#get`.
 *
 * This is a plain anchor because Next's `Link` scrolls only when the fragment
 * changes, so following the same link twice would do nothing. The browser also
 * moves the keyboard position to the section, and `Link` leaves it behind.
 */
export function SectionLink({
  href,
  children,
  ...rest
}: ComponentProps<"a"> & { href: `/#${string}` }) {
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}
