import { LaunchList } from "@/components/launch-list";

/** The sign-up form at the end of a page that isn't the home page. */
export function Signup() {
  return (
    <section id="get" className="signup" aria-labelledby="signup-title">
      <div className="wrap">
        <div>
          <h2 id="signup-title" className="title">
            Get an email when ParkiWell launches
          </h2>
          <p className="lead">
            ParkiWell isn’t available yet. It’s coming to iPhone and Android in
            the United States.
          </p>
        </div>
        <LaunchList />
      </div>
    </section>
  );
}
