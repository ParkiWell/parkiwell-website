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
          <h1 className="display">Keep your Parkinson’s care organized.</h1>
          <p className="lead">
            Record medication doses, track symptoms, and follow guided
            exercises. Look back at your records, or share a health summary with
            your doctor.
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
            Coming to iPhone and Android in the United States. Free to use.
          </p>
        </div>
        <AppDemo turns coachHref="/#motion-coach" className="hero__demo" />
        <MotionButton className="hero__motion" />
      </div>
    </section>
  );
}
