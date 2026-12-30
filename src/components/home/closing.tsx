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
      "ParkiWell isn’t in the App Store or on Google Play yet. Join the launch list and we’ll email you when you can download it. It will be available in the United States.",
  },
  {
    question: "What does it cost?",
    answer:
      "ParkiWell is free and has no ads of its own. Practice videos play from YouTube, which may show ads.",
  },
  {
    question: "Does it work without an internet connection?",
    answer:
      "Yes. Your records are stored on your device, so you can add to them and look back at any time. If you have an account, changes are backed up when you reconnect. Practice videos play from YouTube and need a connection.",
  },
  {
    question: "Does Motion Coach record me?",
    answer:
      "A single exercise is recorded on your phone so you can watch it with your report, and the recording is deleted when you close the report. Routines aren’t recorded. Video is never uploaded.",
  },
  {
    question: "Is ParkiWell a medical device?",
    answer:
      "No. ParkiWell keeps records and guides practice. It doesn’t diagnose or treat any condition, and a movement match score doesn’t measure your health. Talk to your care team about medical decisions.",
  },
  {
    question: "Can a family member or care partner use it?",
    answer:
      "Yes. You can keep records for someone you care for if you have their permission. ParkiWell is for adults aged 18 and older.",
  },
];

export function Faq() {
  return (
    <section id="questions" className="faq" aria-labelledby="faq-title">
      <div className="wrap faq__grid">
        <div>
          <h2 id="faq-title" className="title">
            Questions
          </h2>
          <Link href="/support" className="link mt-3">
            <span>Get help from support</span>
          </Link>
        </div>
        <Questions items={questions} />
      </div>
    </section>
  );
}

export function Closing() {
  return (
    <section
      data-scope="cobalt"
      className="cobalt closing"
      aria-labelledby="closing-title"
    >
      <div className="closing__scene" aria-hidden="true">
        <div className="closing__cloth">
          <LiveCloth
            picture={pictures["closing-cloth"]}
            sizes="(min-width: 60rem) 100vw, 60rem"
          />
        </div>
        <LiveMark sizes="(min-width: 60rem) 29vw, 18rem" />
      </div>
      <div id="get" className="wrap closing__copy">
        <h2 id="closing-title" className="title-large">
          Hear when it’s ready.
        </h2>
        <p className="lead">
          Leave your email address, and we’ll write when you can download
          ParkiWell for iPhone or Android.
        </p>
        <div className="closing__form">
          <LaunchList />
        </div>
      </div>
    </section>
  );
}
