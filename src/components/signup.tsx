import { LaunchList } from "@/components/launch-list";

/** The sign-up form at the end of a page that isn't the home page. */
export function Signup() {
  return (
    <section id="get" className="signup" aria-labelledby="signup-title">
      <div className="wrap">
        <div>
          <h2 id="signup-title" className="title">
            Get notified at launch.
          </h2>
          <p className="lead">
            ParkiWell isn’t available yet. Leave your email and we’ll let you
            know when you can download it for iPhone or Android.
          </p>
        </div>
        <LaunchList />
      </div>
    </section>
  );
}
