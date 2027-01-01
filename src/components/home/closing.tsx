import Link from "next/link";
import { LaunchList } from "@/components/launch-list";
import { LiveCloth } from "@/components/live-cloth";
import { LiveMark } from "@/components/live-mark";
import { Questions, type Question } from "@/components/questions";
import { SectionLink } from "@/components/section-link";
import { features } from "@/content/features";
import { pictures } from "@/lib/pictures";

const questions: Question[] = [
  {
    question: "When can I download ParkiWell?",
    answer:
      "ParkiWell isn’t available yet. It’s coming to iPhone and Android in the United States. If you leave your email address below, we’ll let you know when you can download it.",
  },
  {
    question: "How much does ParkiWell cost?",
    answer:
      "ParkiWell is free to use and has no ads of its own. Practice videos are hosted on YouTube and may contain ads.",
  },
  {
    question: "Do I need an account?",
    answer:
      "No. You can keep records, follow videos, and use Motion Coach without one. An account adds online backup, AI summaries, and the community. It also stores your health records online, so ParkiWell asks for your consent before you create one.",
  },
  {
    question: "Does ParkiWell work without an internet connection?",
    answer:
      "Most of it does. You can record doses, log symptoms, look through your history, and exercise with Motion Coach while you’re offline. Practice videos, online backup, AI summaries, and the community need a connection.",
  },
  {
    question: "Can I use ParkiWell for someone I care for?",
    answer:
      "Yes, if you have their permission or the legal authority to manage their records. ParkiWell keeps records for one person, so it can’t combine theirs with your own. You must be 18 or older to use it.",
  },
  {
    question: "Does Motion Coach record me?",
    answer: (
      <>
        <p>
          A single exercise is recorded on your phone so that you can watch it
          in your report. ParkiWell deletes the recording when you close the
          report, unless you save a copy first. Routines aren’t recorded.
        </p>
        <SectionLink href={`${features.coach.path}#camera`} className="link">
          <span>How Motion Coach handles your camera and results</span>
        </SectionLink>
      </>
    ),
  },
  {
    question: "Can ParkiWell replace medical care?",
    answer:
      "No. ParkiWell helps you keep records and practice exercises. It doesn’t diagnose or treat any condition, and a Motion Coach match score isn’t a measure of your health. Talk with your care team about medical decisions.",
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
            <span>Visit Support</span>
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
            Get an email when ParkiWell launches
          </h2>
          <p className="lead">
            ParkiWell is coming to iPhone and Android in the United States.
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
