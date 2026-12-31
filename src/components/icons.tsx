import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

/** One icon family with one stroke weight. Every icon is decorative. */
function Base({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const Menu = (props: IconProps) => (
  <Base {...props}>
    <path d="M4 8.5h16M4 15.5h16" />
  </Base>
);

export const Close = (props: IconProps) => (
  <Base {...props}>
    <path d="m6 6 12 12M18 6 6 18" />
  </Base>
);

export const Plus = (props: IconProps) => (
  <Base {...props}>
    <path d="M12 5v14M5 12h14" />
  </Base>
);

export const Check = (props: IconProps) => (
  <Base strokeWidth={2.4} {...props}>
    <path d="m5.5 12.5 4.3 4.3 8.7-9.6" />
  </Base>
);

export const Sun = (props: IconProps) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3v1.6M12 19.4V21M3 12h1.6M19.4 12H21M5.6 5.6l1.2 1.2M17.2 17.2l1.2 1.2M18.4 5.6l-1.2 1.2M6.8 17.2l-1.2 1.2" />
  </Base>
);

export const Moon = (props: IconProps) => (
  <Base {...props}>
    <path d="M20 14.4A8.4 8.4 0 0 1 9.6 4a8.4 8.4 0 1 0 10.4 10.4Z" />
  </Base>
);

export const Restart = (props: IconProps) => (
  <Base {...props}>
    <path d="M5 12a7 7 0 1 0 2.2-5.1M5 4.5V8.4h3.9" />
  </Base>
);

export const Play = (props: IconProps) => (
  <Base fill="currentColor" {...props}>
    <path d="M8.5 6v12l9.5-6-9.5-6Z" />
  </Base>
);

export const Pause = (props: IconProps) => (
  <Base strokeWidth={3} {...props}>
    <path d="M9 7v10M15 7v10" />
  </Base>
);

export const Alert = (props: IconProps) => (
  <Base strokeWidth={2} {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5M12 16.25v.01" />
  </Base>
);
