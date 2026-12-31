import { AppDemo } from "@/components/app-demo";
import { PreloadArt } from "@/components/art";
import { LiveCloth } from "@/components/live-cloth";
import { MotionButton } from "@/components/motion-button";
import { SectionLink } from "@/components/section-link";
import { screens } from "@/content/screens";
import { launchLabel } from "@/lib/site";
import { pictures } from "@/lib/pictures";

const phoneSizes = "(min-width: 64rem) min(34vh, 21.5rem), 17rem";

export function Hero() {
  return (
    <section className="hero">
      <PreloadArt picture={screens.home.picture} sizes={phoneSizes} />
      <div className="hero__cloth" aria-hidden="true">
        <LiveCloth
          picture={pictures["hero-cloth"]}
          align={[1, 0.6]}
        />
      </div>
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <h1 className="display">
            A calmer way <br />
            to manage <br />
            Parkinson’s care.
          </h1>
          <p className="lead">
            ParkiWell brings medication reminders, symptom tracking, and guided
            practice together in one app for people living with Parkinson’s.
          </p>
          <div className="hero__actions">
            <SectionLink href="/#get" className="button">
              {launchLabel}
            </SectionLink>
            <SectionLink href="/#motion-coach" className="link">
              <span>Watch the Motion Coach demo</span>
            </SectionLink>
          </div>
          <p className="small">
            Coming to iPhone and Android in the United States.
          </p>
        </div>
        <AppDemo
          coachHref="/#motion-coach"
          pose={{ turn: -13, tilt: 2, sweep: 16, lean: 0.6 }}
          sizes={phoneSizes}
          className="hero__demo"
        />
        <MotionButton className="hero__motion" />
      </div>
    </section>
  );
}
