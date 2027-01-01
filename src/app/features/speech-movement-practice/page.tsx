import Link from "next/link";
import { Crop } from "@/components/crop";
import { FeatureIntro } from "@/components/feature-parts";
import { SectionLink } from "@/components/section-link";
import { Signup } from "@/components/signup";
import { WaysToPractice } from "@/components/ways-to-practice";
import { features } from "@/content/features";
import { pageMetadata } from "@/lib/metadata";
import { pictures } from "@/lib/pictures";

export const metadata = pageMetadata(features.practice);

export default function PracticePage() {
  return (
    <article>
      <header className="opening">
        <div className="wrap split split--picture split--turned">
          <FeatureIntro
            feature="practice"
            heading="Ways to practice movement and speech"
          >
            Some days a video may suit you better than exercising with the
            camera. ParkiWell has guided videos, single exercises, and short
            routines, and keeps a history of everything you complete.
          </FeatureIntro>
          <Crop
            picture={pictures.ways}
            alt="Exercises and videos in the app: movement videos, Motion Coach exercises, Motion Coach routines, and speech videos."
          />
        </div>
      </header>

      <section className="passage passage--first" aria-labelledby="ways-title">
        <div className="wrap">
          <h2 id="ways-title" className="sr-only">
            Comparison of videos, exercises, and routines
          </h2>
          <WaysToPractice />
          <div className="aside">
            <div className="aside__links">
              <Link
                href={features.coach.path}
                prefetch={false}
                className="link"
              >
                <span>{features.coach.link}</span>
              </Link>
              <SectionLink href="/support#without-camera" className="link">
                <span>How to exercise without the camera</span>
              </SectionLink>
            </div>
          </div>
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture">
          <div className="prose">
            <h2 className="title">Movement and speech videos</h2>
            <p>
              Movement videos are between 10 and 44 minutes long. You can filter
              them by length and show only those you can do seated or with a
              chair. Speech videos include guided voice practice as well as
              educational videos about speech and Parkinson’s.
            </p>
            <h3 className="heading">Sources and privacy</h3>
            <p>
              The videos come from organizations such as the Parkinson’s
              Foundation, LSVT Global, and Power for Parkinson’s, and each one
              names its source. They’re general resources that weren’t selected
              for your individual condition, so ask your care team which ones
              are suitable.
            </p>
            <p>
              They play from YouTube, which may show ads. YouTube receives
              technical information when a video or its preview picture loads.
            </p>
          </div>
          <Crop
            picture={pictures.filters}
            alt="Filters for movement videos, with three ranges of duration and a choice for videos that can be done seated or with a chair."
          />
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture">
          <div className="prose">
            <h2 className="title">Practice history and weekly goals</h2>
            <p>
              The calendar marks the days you practiced over the last four
              weeks, with each session listed below it. You can also add walks,
              classes, and other physical activity.
            </p>
            <h3 className="heading">Weekly goals</h3>
            <p>
              Weekly goals are optional. You can set one for movement and one
              for speech, and change or remove them at any time.
            </p>
            <p>
              Each completed video, routine, or added activity counts as one
              session. Single Motion Coach exercises are grouped by day, so
              several on the same day count as one session. Educational videos
              don’t count toward a goal.
            </p>
          </div>
          <Crop
            picture={pictures.calendar}
            alt="A calendar of the last four weeks with 12 practice days filled in."
          />
        </div>
      </section>

      <Signup />
    </article>
  );
}
