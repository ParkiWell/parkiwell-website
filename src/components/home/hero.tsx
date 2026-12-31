import { AppDemo } from "@/components/app-demo";
import { PreloadArt } from "@/components/art";
import { LiveCloth } from "@/components/live-cloth";
import { MotionButton } from "@/components/motion-button";
import { SectionLink } from "@/components/section-link";
import { phoneWidth } from "@/components/phone";
import { screens } from "@/content/screens";
import { launchLabel } from "@/lib/site";
import { pictures } from "@/lib/pictures";

export function Hero() {
  return (
    <section className="hero">
      <PreloadArt picture={screens.home.picture} sizes={phoneWidth} />
      <div className="hero__cloth" aria-hidden="true">
        <LiveCloth picture={pictures["hero-cloth"]} align={[1, 0.6]} />
      </div>
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <h1 className="display">
            A calmer way <br />
            to manage <br />
            Parkinson’s care.
          </h1>
          <p className="lead">
            Keep track of medications and symptoms, follow guided exercises, and
            review your records in one place.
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
            Free, and coming to iPhone and Android in the United States.
          </p>
        </div>
        <AppDemo
          turns
          coachHref="/#motion-coach"
          className="hero__demo"
        />
        <MotionButton className="hero__motion" />
      </div>
    </section>
  );
}
