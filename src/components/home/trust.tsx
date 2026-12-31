import Link from "next/link";
import { Facts } from "@/components/facts";
import { Camera, Cloud, Device, Film, Page, Share } from "@/components/icons";
import { TextSize } from "@/components/text-size";

/** Where information goes, from the device outward. */
const places = [
  {
    icon: Device,
    name: "Records are kept on your device",
    text: "They’re encrypted there, and you can export or delete them at any time.",
  },
  {
    icon: Cloud,
    name: "Online backup is optional",
    text: "It needs an account and your consent. Supabase stores the records.",
  },
  {
    icon: Camera,
    name: "Camera images are never uploaded",
    text: "Google MediaPipe works on your device and sends Google only technical data.",
  },
  {
    icon: Film,
    name: "Videos come from YouTube",
    text: "YouTube receives technical information and may show ads.",
  },
  {
    icon: Share,
    name: "You choose what to share",
    text: "A health summary contains only the records you select.",
  },
  {
    icon: Page,
    name: "AI summaries are off until you turn them on",
    text: "Anthropic then receives scores and counts, but not your name or video.",
  },
] as const;

/** Accessibility and privacy, which answer the same question: is it for me? */
export function Trust() {
  return (
    <div className="trust">
      <section id="accessibility" aria-labelledby="access-title">
        <div className="wrap">
          <TextSize>
            <h2 id="access-title" className="title">
              A display that adapts to you.
            </h2>
            <p className="lead">
              ParkiWell follows the text size set on your phone, and its layout
              changes to make room for larger text. It also supports screen
              readers and reduced motion.
            </p>
            <p className="invite">
              Try a larger text size or higher contrast.
            </p>
          </TextSize>
        </div>
      </section>
      <section id="privacy" aria-labelledby="privacy-title">
        <div className="wrap split">
          <div>
            <h2 id="privacy-title" className="title">
              Use ParkiWell without an account.
            </h2>
            <p className="lead">
              Medications, symptoms, practice, and Motion Coach all work without
              one. Create an account later if you want online backup or the
              community.
            </p>
            <p className="trust__promise">
              ParkiWell shows no ads of its own and doesn’t sell your personal
              information.
            </p>
            <Link href="/privacy" className="link">
              <span>Read the Privacy Policy</span>
            </Link>
          </div>
          <Facts items={places} />
        </div>
      </section>
    </div>
  );
}

export function Origin() {
  return (
    <section className="origin" aria-labelledby="origin-title">
      <div className="wrap split">
        <h2 id="origin-title" className="title">
          Why I made ParkiWell
        </h2>
        <div>
          <p className="story">
            I started ParkiWell after my grandmother was diagnosed with
            Parkinson’s. I wanted to make it easier to keep track of
            medications, symptoms, and exercises throughout the day.
          </p>
          <p className="origin__name">Jesse Chen, creator of ParkiWell</p>
        </div>
      </div>
    </section>
  );
}
