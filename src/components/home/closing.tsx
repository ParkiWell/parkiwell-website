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
      "ParkiWell isn’t available to download yet. Sign up to get notified, and we’ll email you when it’s ready. It will be available for iPhone and Android in the United States.",
  },
  {
    question: "How much does ParkiWell cost?",
    answer:
      "ParkiWell is free and has no ads of its own. Practice videos play from YouTube, which may show ads.",
  },
  {
    question: "Do I need an account?",
    answer:
      "No. You can track medications and symptoms, practice, and use Motion Coach without one. An account adds online backup, community posts, and optional AI summaries of Motion Coach routines.",
  },
  {
    question: "Can I use ParkiWell for someone I care for?",
    answer:
      "Yes, if you have their permission or the legal authority to keep records for them. ParkiWell is for adults aged 18 and older.",
  },
  {
    question: "Does ParkiWell work without an internet connection?",
    answer:
      "Yes. You can record doses, log symptoms, look back at your history, and exercise with Motion Coach while you’re offline. Practice videos, online backup, and the community need a connection. If you have an account, your changes are backed up when you reconnect.",
  },
  {
    question: "Does Motion Coach record me?",
    answer:
      "When you do a single exercise, your phone records it so you can watch it with your report. ParkiWell deletes the recording when you close the report, so save a copy first if you want to keep it. Routines aren’t recorded, and ParkiWell never uploads the video.",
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
      <div className="wrap">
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
        <LiveCloth
          picture={pictures["closing-cloth"]}
        />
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
