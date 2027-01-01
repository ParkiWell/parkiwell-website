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

/* Motion Coach: the steps of an exercise, and the parts of a report. */

export const Person = (props: IconProps) => (
  <Base {...props}>
    <circle cx="12" cy="5.25" r="2.25" />
    <path d="M4 7.5 9 11h6l5-3.5M9 11v5.25h6V11M9.75 16.25V21M14.25 16.25V21" />
  </Base>
);

export const Ring = (props: IconProps) => (
  <Base {...props}>
    <path d="M16 4.5a8.5 8.5 0 1 0 4 4.6M8.5 11.75l3 3 8-9" />
  </Base>
);

export const Repeat = (props: IconProps) => (
  <Base {...props}>
    <path d="M4 11.5V10a3.5 3.5 0 0 1 3.5-3.5H20M17 3.5l3 3-3 3M20 12.5V14a3.5 3.5 0 0 1-3.5 3.5H4M7 20.5l-3-3 3-3" />
  </Base>
);

export const Flag = (props: IconProps) => (
  <Base {...props}>
    <path d="M6 21V4M6 4.75c4-2.25 7 2 12 0v8.5c-5 2-8-2.25-12 0" />
  </Base>
);

export const Page = (props: IconProps) => (
  <Base {...props}>
    <rect x="5" y="3.5" width="14" height="17" rx="2.5" />
    <path d="M8.75 8.5h6.5M8.75 12h6.5M8.75 15.5h3.5" />
  </Base>
);

export const Compare = (props: IconProps) => (
  <Base {...props}>
    <rect x="3.5" y="5" width="7" height="14" rx="2" />
    <rect x="13.5" y="5" width="7" height="14" rx="2" />
  </Base>
);

export const Bars = (props: IconProps) => (
  <Base {...props}>
    <path d="M4.5 6.5h12M4.5 12h15M4.5 17.5h9" />
  </Base>
);

export const Similar = (props: IconProps) => (
  <Base {...props}>
    <circle cx="9" cy="12" r="5.5" />
    <circle cx="15" cy="12" r="5.5" />
  </Base>
);

/* Where information goes, and what a part of the app needs. */

export const Device = (props: IconProps) => (
  <Base {...props}>
    <rect x="6.5" y="2.75" width="11" height="18.5" rx="2.75" />
    <path d="M10.75 18.25h2.5" />
  </Base>
);

export const Cloud = (props: IconProps) => (
  <Base {...props}>
    <path d="M7 18.5a4 4 0 0 1-.6-7.95 5.75 5.75 0 0 1 11.1 1.2A3.4 3.4 0 0 1 17.25 18.5Z" />
  </Base>
);

export const Film = (props: IconProps) => (
  <Base {...props}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="M10.25 9.25v5.5l4.5-2.75-4.5-2.75Z" />
  </Base>
);

export const Share = (props: IconProps) => (
  <Base {...props}>
    <path d="M12 14.5V3.5M8.5 6.75 12 3.25l3.5 3.5M7.5 10.5h-1a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1" />
  </Base>
);

export const Camera = (props: IconProps) => (
  <Base {...props}>
    <rect x="2.75" y="6" width="12.5" height="12" rx="2.75" />
    <path d="m15.25 10.75 6-3v8.5l-6-3" />
  </Base>
);

export const Account = (props: IconProps) => (
  <Base {...props}>
    <circle cx="12" cy="8" r="3.75" />
    <path d="M4.75 20.25a7.25 7.25 0 0 1 14.5 0" />
  </Base>
);

export const Signal = (props: IconProps) => (
  <Base {...props}>
    <path d="M3 9.25a13 13 0 0 1 18 0M6.25 12.75a8.25 8.25 0 0 1 11.5 0M9.4 16.1a3.75 3.75 0 0 1 5.2 0M12 19.25v.01" />
  </Base>
);

export const Voice = (props: IconProps) => (
  <Base {...props}>
    <path d="M4 9.75v4.5h3.25L12 18.5v-13L7.25 9.75ZM15.5 9.25a4 4 0 0 1 0 5.5M18.25 6.5a7.75 7.75 0 0 1 0 11" />
  </Base>
);

export const Body = (props: IconProps) => (
  <Base {...props}>
    <circle cx="5" cy="15.5" r="2" />
    <circle cx="12" cy="7" r="2" />
    <circle cx="19" cy="15.5" r="2" />
    <path d="m6.3 13.95 4.4-5.4M13.3 8.55l4.4 5.4" />
  </Base>
);

/** The marks that the app puts beside a dose, for the list of what they mean. */
export const DoseMark = ({
  status,
}: {
  status: "taken" | "scheduled" | "skipped" | "missing";
}) => (
  <Base className={`dose-mark dose-mark--${status}`} strokeWidth={2.2}>
    {status === "taken" && (
      <>
        <circle cx="12" cy="12" r="11" fill="currentColor" stroke="none" />
        <path d="m7.5 12.4 3.1 3.1 6-6.6" stroke="var(--mark-check)" />
      </>
    )}
    {status === "scheduled" && <circle cx="12" cy="12" r="5" />}
    {status === "skipped" && (
      <>
        <circle cx="12" cy="12" r="10" strokeWidth={1.8} />
        <path d="M8.5 12h7" />
      </>
    )}
    {status === "missing" && (
      <circle cx="12" cy="12" r="10" strokeWidth={1.8} />
    )}
  </Base>
);
