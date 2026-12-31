import Link from "next/link";
import { AppDemo } from "@/components/app-demo";
import { PreloadArt } from "@/components/art";
import { Crop } from "@/components/crop";
import { FeatureIntro, Related } from "@/components/feature-parts";
import { Signup } from "@/components/signup";
import { features } from "@/content/features";
import { screens } from "@/content/screens";
import { pageMetadata } from "@/lib/metadata";
import { pictures } from "@/lib/pictures";

export const metadata = pageMetadata(features.practice);

const phoneSizes = "18rem";

const kinds = ["Practice videos", "Motion Coach exercises", "Motion Coach routines"];

const comparison = [
  {
    question: "What you do",
    answers: [
      "Follow a movement or speech video",
      "Do one exercise with the guide",
      "Do several exercises with rests in between",
    ],
  },
  {
    question: "Camera",
    answers: ["Not needed, but you can record yourself during a movement video", "Counts and compares your movement", "Counts and compares your movement"],
  },
  {
    question: "Feedback",
    answers: ["None", "While you move, and a report", "While you move, and results for each exercise"],
  },
  {
    question: "Recording",
    answers: ["Only if you record yourself, and deleted when you leave the page", "Kept on your phone until you close the report", "None"],
  },
  {
    question: "Internet",
    answers: ["Needed, because videos play from YouTube", "Not needed", "Not needed"],
  },
];

export default function PracticePage() {
  return (
    <article>
      <header className="opening">
        <PreloadArt picture={screens.practice.picture} sizes={phoneSizes} />
        <div className="wrap">
          <FeatureIntro
            feature="practice"
            heading="Practice speech and movement at your own pace."
          >
            Explore guided movement and speech videos, set optional goals, and
            keep a record of the sessions you complete.
          </FeatureIntro>
          <AppDemo
            start={["practice"]}
            offers={["coach"]}
            coachHref={features.coach.path}
            pose={{ turn: -11, tilt: 2, sweep: 12, lean: 0.5 }}
            sizes={phoneSizes}
          />
        </div>
      </header>

      <section className="passage passage--first">
        <div className="wrap">
          <h2 className="title">Three ways to practice</h2>
          <table className="compare">
            <thead>
              <tr>
                <td />
                {kinds.map((kind) => (
                  <th key={kind} scope="col">
                    {kind}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.map(({ question, answers }) => (
                <tr key={question}>
                  <th scope="row">{question}</th>
                  {answers.map((answer, index) => (
                    <td key={kinds[index]} data-label={question}>
                      {answer}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="aside">
            You can also log a walk, a class, or another kind of movement.{" "}
            <Link href={features.coach.path} prefetch={false} className="inline-link">
              Read more about Motion Coach
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2 className="title">Find a video that fits</h2>
          <div className="prose">
            <p>
              Movement videos cover strength, balance, and mobility. Filter them
              by length, or show only the ones you can do seated or with a chair.
              Speech videos include guided voice practice, along with talks and
              introductions to learn from.
            </p>
            <p>
              Each video names its source, such as the Parkinson’s Foundation.
              The videos play from YouTube, which may show ads or collect
              information when a video loads.
            </p>
          </div>
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture split--turned">
          <div className="prose">
            <h2 className="title">Look back at your practice</h2>
            <p>
              A calendar shows the days you practiced, with a list of every
              session below it. Motion Coach sessions link to their results.
            </p>
            <h3 className="heading">Weekly goals are optional</h3>
            <p>
              Choose how many movement and speech sessions you’d like to complete
              each week, and change a goal or turn it off whenever you like.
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
        items={[
          {
            feature: "coach",
            reason: "Exercise with feedback from your phone’s camera.",
          },
          {
            feature: "medications",
            reason: "Keep your dose times and history in the same app.",
          },
        ]}
      />
      <Signup />
    </article>
  );
}
