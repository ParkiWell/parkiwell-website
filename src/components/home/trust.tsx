import Link from "next/link";
import { TextSize } from "@/components/text-size";

const facts = [
  {
    title: "Stored on your device",
    text: "Your health records are encrypted on your device and available without an internet connection.",
  },
  {
    title: "Optional online backup",
    text: "If you create an account, ParkiWell asks for your consent before it stores your health records online. You can withdraw it in the app, which also deletes your account.",
  },
  {
    title: "You choose what to share",
    text: "A health summary contains only the records you select, and you decide who receives it.",
  },
  {
    title: "Export or delete",
    text: "Save a backup file, delete individual records, or erase everything. Exported files aren’t encrypted, so keep them somewhere safe.",
  },
  {
    title: "What other companies receive",
    text: "Practice videos load from YouTube, which may show ads, and Motion Coach’s body tracking software sends technical data to Google. Neither receives your health records or camera images. If you create an account, Supabase stores your backed-up records for us. If you turn on AI summaries, Anthropic receives your routine scores. ParkiWell shows no ads of its own and doesn’t sell your personal information.",
  },
];

/** Privacy and accessibility, which answer the same question: is it for me? */
export function Trust() {
  return (
    <div className="trust">
      <section id="privacy" aria-labelledby="privacy-title">
        <div className="wrap privacy">
          <div>
            <h2 id="privacy-title" className="title">
              Use ParkiWell without an account.
            </h2>
            <p className="lead">
              Medications, symptoms, practice, and Motion Coach all work without
              one. You can create an account later if you want online backup or
              the community.
            </p>
            <Link href="/privacy" className="link">
              <span>Read the Privacy Policy</span>
            </Link>
          </div>
          <dl>
            {facts.map((fact) => (
              <div key={fact.title}>
                <dt className="heading">{fact.title}</dt>
                <dd>{fact.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section id="accessibility" aria-labelledby="access-title">
        <div className="wrap">
          <TextSize>
            <h2 id="access-title" className="title">
              Readable at the size you prefer.
            </h2>
            <p className="lead">
              ParkiWell follows the text size set on your phone, and its layout
              changes to make room for larger text. Buttons are large, and the
              app supports screen readers and reduced motion.
            </p>
            <p className="invite">
              Change the settings to see how Home adapts.
            </p>
          </TextSize>
        </div>
      </section>
    </div>
  );
}

export function Origin() {
  return (
    <section className="origin" aria-labelledby="origin-title">
      <div className="wrap">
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
