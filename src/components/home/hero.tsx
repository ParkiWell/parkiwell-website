import { Art, PreloadArt } from "@/components/art";
import { SectionLink } from "@/components/section-link";
import { pictures } from "@/lib/pictures";

/** From this width the hero is one scene, with the text inside it. */
const WIDE = "(min-width: 68.75rem)";
const NARROW = "(max-width: 68.74rem)";

const clothSizes = "(min-aspect-ratio: 16/10) 100vw, 160vh";
const phoneSizes = "clamp(68rem, 160vh, 118rem)";
const smallSizes = "(min-width: 56rem) 49vw, min(100vw, 46rem)";

export function Hero() {
  return (
    <section className="hero">
      <PreloadArt
        picture={pictures["hero-phone"]}
        sizes={phoneSizes}
        media={WIDE}
      />
      <PreloadArt
        picture={pictures["hero-small"]}
        sizes={smallSizes}
        media={NARROW}
      />
      <div className="hero__cloth" aria-hidden="true">
        <Art picture={pictures["hero-cloth"]} alt="" sizes={clothSizes} />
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
      <div className="hero__phone">
        <Art
          picture={pictures["hero-phone"]}
          alt="ParkiWell on a phone. Home shows a dose that is ready to record, with shortcuts for symptoms and exercise below it."
          sizes={phoneSizes}
        />
      </div>
      <div className="hero__small">
        <Art
          picture={pictures["hero-small"]}
          alt="ParkiWell on a phone. Home shows a dose that is ready to record, with shortcuts for symptoms and exercise below it."
          sizes={smallSizes}
        />
      </div>
    </section>
  );
}
