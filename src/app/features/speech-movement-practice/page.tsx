import Link from "next/link";
import { Crop } from "@/components/crop";
import { FeatureIntro, Related } from "@/components/feature-parts";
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
            heading="Choose how you’d like to practice."
          >
            Follow a guided video, do one exercise with Motion Coach, or work
            through a short routine. You can switch between them whenever you
            like.
          </FeatureIntro>
          <Crop
            picture={pictures.ways}
            alt="Ways to practice in the app: Motion Coach exercises, Motion Coach routines, movement videos, and speech videos."
          />
        </div>
      </header>

      <section className="passage passage--first" aria-labelledby="ways-title">
        <div className="wrap">
          <h2 id="ways-title" className="sr-only">
            Compare ways to practice
          </h2>
          <WaysToPractice />
          <p className="aside">
            Motion Coach has seated and standing exercises.{" "}
            <Link
              href={features.coach.path}
              prefetch={false}
              className="inline-link"
            >
              {features.coach.link}
            </Link>
          </p>
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture">
          <div className="prose">
            <h2 className="title">Find a video that fits</h2>
            <p>
              Movement videos cover strength, balance, and mobility. Filter them
              by length, or show only the ones you can do seated or with a
              chair. Speech videos include guided voice practice, plus talks
              that introduce a topic.
            </p>
            <h3 className="heading">Where the videos come from</h3>
            <p>
              Each video names its source, such as the Parkinson’s Foundation.
              The videos are general, so ask your care team which ones suit you.
            </p>
            <p>
              They play from YouTube, which may show ads. YouTube receives
              technical information as soon as the preview pictures load.
            </p>
          </div>
          <Crop
            picture={pictures.filters}
            alt="The search field for movement videos, with filters for under 15 minutes, 15 to 30 minutes, over 30 minutes, seated or chair, and Motion Coach available."
          />
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture">
          <div className="prose">
            <h2 className="title">Look back at your practice</h2>
            <p>
              A calendar shows the days you practiced, with a list of every
              session below it. Motion Coach sessions link to their results. You
              can also log a walk, a class, or another activity.
            </p>
            <h3 className="heading">Weekly goals are optional</h3>
            <p>
              Choose how many movement and speech sessions you’d like to
              complete each week. You can change a goal or turn it off at any
              time.
            </p>
            <p>
              Motion Coach exercises that you do on the same day count as one
              movement session, and speech talks don’t count.
            </p>
          </div>
          <Crop
            picture={pictures.calendar}
            alt="A calendar of four weeks with seven practice days filled in."
          />
        </div>
      </section>

      <Related
        feature="coach"
        reason="See the live feedback and the exercise report."
        help={{
          id: "without-camera",
          question: "Exercise without the camera",
        }}
      />
      <Signup />
    </article>
  );
}
