import Link from "next/link";
import { Facts } from "@/components/facts";
import { Camera, Device, Film, Page } from "@/components/icons";
import { TextSize } from "@/components/text-size";

/** What visitors ask about their information, with short answers. */
const answers = [
  {
    icon: Device,
    name: "Where are my health records stored?",
    text: "Your records are encrypted on your device, and you don’t need an account. If you create one, they’re also stored online.",
  },
  {
    icon: Camera,
    name: "Does ParkiWell upload my camera footage?",
    text: "No. Motion Coach processes it on your device.",
  },
  {
    icon: Page,
    name: "What happens if I turn on AI summaries?",
    text: "Anthropic receives your scores and repetition counts, and the fact that ParkiWell is for people with Parkinson’s. It doesn’t receive your name or video.",
  },
  {
    icon: Film,
    name: "Do other companies receive information?",
    text: "Practice videos come from YouTube, and Motion Coach uses Google MediaPipe. Both send Google technical information.",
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
              Larger text and higher contrast
            </h2>
            <p className="lead">
              ParkiWell uses the text size you’ve set on your phone and
              rearranges each screen to make room for it. Buttons and charts
              have labels for screen readers, and animations are reduced if your
              phone is set that way.
            </p>
          </TextSize>
        </div>
      </section>
      <section id="privacy" aria-labelledby="privacy-title">
        <div className="wrap split">
          <div>
            <h2 id="privacy-title" className="title">
              Your health information
            </h2>
            <p className="lead">
              ParkiWell doesn’t sell your personal information and shows no ads
              of its own. The Privacy Policy explains what is stored, who
              receives it, and how to delete it.
            </p>
            <Link href="/privacy" className="link">
              <span>Read the Privacy Policy</span>
            </Link>
          </div>
          <Facts items={answers} />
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
          Why I built ParkiWell
        </h2>
        <div>
          <p className="story">
            I started building ParkiWell after my grandmother was diagnosed with
            Parkinson’s. Managing medications, keeping track of symptoms, and
            following a regular exercise routine can involve a surprising amount
            of information. I wanted to bring those pieces together in an app
            that would be practical to use every day.
          </p>
          <p className="origin__name">Jesse Chen, creator of ParkiWell</p>
        </div>
      </div>
    </section>
  );
}
