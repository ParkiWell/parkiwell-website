import { AppPhone } from "@/components/app-phone";
import { PreloadArt } from "@/components/art";
import { Cloth } from "@/components/cloth";
import { LiveCloth } from "@/components/live-cloth";
import { SectionLink } from "@/components/section-link";
import { screens } from "@/content/screens";
import { pictures } from "@/lib/pictures";

const clothSizes = "(min-aspect-ratio: 16/10) 100vw, 160vh";
const frontSizes = "clamp(68rem, 160vh, 118rem)";
const phoneSizes = "(min-width: 68.75rem) min(38vh, 26rem), 20rem";

export function Hero() {
  return (
    <section className="hero">
      <PreloadArt picture={screens.home.picture} sizes={phoneSizes} />
      <div className="hero__cloth" aria-hidden="true">
        <LiveCloth
          picture={pictures["hero-cloth"]}
          sizes={clothSizes}
          align={[1, 0.6]}
        />
      </div>
      <div className="wrap hero__copy">
        <h1 className="display">
          A calmer way to&nbsp;manage Parkinson’s&nbsp;care.
        </h1>
        <p className="lead">
          Keep track of medications, symptoms, and daily practice in one place.
          Motion Coach gives you feedback on exercises through your phone’s
          camera.
        </p>
        <div className="hero__actions">
          <SectionLink href="/#get" className="button">
            Join the launch list
          </SectionLink>
          <SectionLink href="/#motion-coach" className="link">
            <span>See Motion Coach</span>
          </SectionLink>
        </div>
        <p className="small">
          Coming to iPhone and Android in the United States.
        </p>
      </div>
      <div className="hero__scene">
        <AppPhone
          pose={{ turn: -21, tilt: 3, sweep: 46 }}
          sizes={phoneSizes}
          hint
          className="hero__phone"
        />
        <div className="hero__front" aria-hidden="true">
          <Cloth picture={pictures["hero-front"]} sizes={frontSizes} />
        </div>
        <p className="small hero__hint">
          Press the buttons on the phone, or drag it to turn it.
        </p>
      </div>
    </section>
  );
}
