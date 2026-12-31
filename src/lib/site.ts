export const site = {
  name: "ParkiWell",
  /** The title of the home page. Other pages use `titleTemplate`. */
  title: "ParkiWell - Daily Support for Parkinson's",
  titleTemplate: "%s - ParkiWell",
  description:
    "Keep track of Parkinson's medications and symptoms, practice movement and speech, and exercise with live feedback. Coming to iPhone and Android.",
  url: "https://parkiwell.com",
  /**
   * The contact address on every page. The documents in `src/content` and the
   * app repeat it, so update them together.
   */
  email: "support@parkiwell.com",
  locale: "en_US",
} as const;

/** The one name for signing up, in every link that leads to the form. */
export const launchLabel = "Get notified at launch";

/** Links in the header. */
export const nav = [
  { href: "/features", label: "Features" },
  { href: "/features/motion-coach", label: "Motion Coach" },
  { href: "/privacy", label: "Privacy" },
  { href: "/support", label: "Support" },
] as const;

/** The pages under Features. The header has room for the first one only. */
export const featurePages = [
  { href: "/features/motion-coach", label: "Motion Coach" },
  { href: "/features/medication-reminders", label: "Medications" },
  { href: "/features/symptom-tracking", label: "Symptoms" },
  { href: "/features/speech-movement-practice", label: "Practice" },
] as const;

export const footerGroups = [
  { title: "Product", links: [nav[0], ...featurePages] },
  {
    title: "Help",
    links: [
      { href: "/support", label: "Support" },
      { href: "/support#delete-account", label: "Delete your account" },
    ],
  },
  {
    title: "Privacy and legal",
    links: [
      { href: "/privacy", label: "Privacy Policy" },
      {
        href: "/privacy/washington",
        label: "Washington Consumer Health Data Privacy Policy",
      },
      {
        href: "/privacy/nevada",
        label: "Nevada Consumer Health Data Privacy Policy",
      },
      { href: "/terms", label: "Terms of Service" },
    ],
  },
] as const;

/**
 * Whether a link in the header leads to the open page, or to the group that
 * the open page belongs to. Motion Coach is a feature with an item of its own,
 * so only that item is marked there.
 */
export function currentIn(href: string, pathname: string) {
  if (href === pathname) return "page" as const;
  const hasOwnItem = nav.some((item) => item.href === pathname);
  return !hasOwnItem && pathname.startsWith(`${href}/`) ? true : undefined;
}

/** The sign-up form on the open page, or the one on the home page. */
export const signupHref = (pathname: string) =>
  pathname === "/" || pathname.startsWith("/features") ? "#get" : "/#get";

export const legalNotice =
  "ParkiWell is a personal record-keeping and exercise practice tool. It is not a medical device and does not provide medical advice, diagnosis, or treatment. Talk with your care team about your health.";

/** Browser interface colors, the same as `--page` in each theme. */
export const themeColor = { light: "#fafbfe", dark: "#0a1122" } as const;
