import type { ComponentProps } from "react";

/**
 * A link to a section or an answer, such as `/#get` or `/support#move`, or
 * `#get` for one on the same page.
 *
 * This is a plain anchor because Next's `Link` scrolls only when the fragment
 * changes, so following the same link twice would do nothing. The browser also
 * moves the keyboard position to the section, and `Link` leaves it behind.
 */
export function SectionLink({
  href,
  children,
  ...rest
}: ComponentProps<"a"> & { href: `${string}#${string}` }) {
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}
