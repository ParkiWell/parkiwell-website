import Link from "next/link";
import { LaunchList } from "@/components/launch-list";
import { LiveCloth } from "@/components/live-cloth";
import { LiveMark } from "@/components/live-mark";
import { Questions } from "@/components/questions";
import { pictures } from "@/lib/pictures";

const questions = [
  {
    question: "When can I download ParkiWell?",
    answer:
      "ParkiWell isn’t available yet. Leave your email below, and we’ll let you know when you can download it. It’s coming to iPhone and Android in the United States.",
  },
  {
    question: "How much does ParkiWell cost?",
    answer:
      "ParkiWell is free and has no ads of its own. Practice videos play from YouTube, which may show ads.",
  },
  {
    question: "Can I use ParkiWell for someone I care for?",
    answer:
      "Yes, if you have their permission or the legal authority to keep records for them. ParkiWell is for adults aged 18 and older.",
  },
  {
    question: "Does ParkiWell work without an internet connection?",
    answer:
      "Mostly, yes. You can record doses, log symptoms, look back at your history, and exercise with Motion Coach while you’re offline. Practice videos, online backup, AI summaries, and the community need a connection. If you have an account, your changes are backed up when you reconnect.",
  },
  {
    question: "Does Motion Coach record me?",
    answer:
      "Yes, for a single exercise. Your phone records it so you can watch it with your report, and ParkiWell deletes the recording when you close the report. Save a copy first if you’d like to keep it. Routines aren’t recorded, and ParkiWell never uploads your video.",
  },
  {
    question: "Is ParkiWell a medical device?",
    answer:
      "No. ParkiWell helps you keep records and practice exercises. It doesn’t diagnose or treat any condition, and the movement match score isn’t a measure of your health. Talk with your care team about medical decisions.",
  },
];

export function Faq() {
  return (
    <section id="questions" className="faq" aria-labelledby="faq-title">
      <div className="wrap split">
        <div>
          <h2 id="faq-title" className="title">
            Frequently asked questions
          </h2>
          <Link href="/support" className="link">
            <span>Contact support</span>
          </Link>
        </div>
        <Questions items={questions} />
      </div>
    </section>
  );
}

export function Closing() {
  return (
    <section className="cobalt closing" aria-labelledby="closing-title">
      <div className="closing__cloth" aria-hidden="true">
        <LiveCloth picture={pictures["closing-cloth"]} />
      </div>
      <div className="wrap closing__grid">
        <div id="get" className="closing__copy">
          <h2 id="closing-title" className="page-title">
            Get notified at launch.
          </h2>
          <p className="lead">
            Leave your email and we’ll let you know when ParkiWell is available
            for iPhone and Android.
          </p>
          <LaunchList />
        </div>
        <div className="closing__mark" aria-hidden="true">
          <LiveMark sizes="(min-width: 60rem) 26rem, 11rem" />
        </div>
      </div>
    </section>
  );
}
