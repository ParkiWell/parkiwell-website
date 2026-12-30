export const site = {
  name: "ParkiWell",
  title: "Parkinson's Medication, Symptom, and Exercise App",
  description:
    "Keep track of Parkinson's medications, symptoms, and daily practice in one place, and exercise with feedback from your phone's camera. Coming to iPhone and Android.",
  url: "https://parkiwell.com",
  email: "jcscen@gmail.com",
  locale: "en_US",
} as const;

/** Links in the header. The ones with a fragment are sections of the home page. */
export const nav = [
  { href: "/#motion-coach", label: "Motion Coach" },
  { href: "/features", label: "Features" },
  { href: "/#privacy", label: "Privacy" },
  { href: "/support", label: "Support" },
] as const;

export const legalNotice =
  "ParkiWell is a personal record-keeping and exercise practice tool. It is not a medical device and does not provide medical advice, diagnosis, or treatment. Talk to your care team about your health.";

/** Browser interface colors, the same as `--bg` in each theme. */
export const themeColor = { light: "#f8faff", dark: "#0a1225" } as const;
