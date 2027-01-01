"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Alert, Check } from "@/components/icons";
import { launchLabel, site } from "@/lib/site";

const problems = {
  empty: "Enter your email address.",
  invalid: "Enter a complete email address, such as name@example.com.",
  busy: "Too many attempts. Wait a minute, then try again.",
  offline:
    "We couldn’t connect. Check your internet connection, then try again.",
  unavailable: (
    <>
      We couldn’t sign you up. Try again, or email{" "}
      <a href={`mailto:${site.email}`}>{site.email}</a> and we’ll add you.
    </>
  ),
} as const;

/** The outcomes that the server can name in an address. See `/api/launch-list`. */
const redirected = ["invalid", "busy", "unavailable"] as const;

type Problem = keyof typeof problems;
type State = "idle" | "sending" | "done" | Problem;

const isProblem = (state: string): state is Problem =>
  Object.hasOwn(problems, state);

const added = {
  title: "You’re on the list.",
  text: "We’ll email you when ParkiWell is available to download.",
};

/**
 * The launch list form.
 *
 * With JavaScript it submits in place. Without it, the browser posts the form,
 * and the server redirects to `/#launch-ok` or to the name of a problem. Each
 * of those messages is in the page already, and CSS shows the one that the
 * address names.
 */
export function LaunchList() {
  const [state, setState] = useState<State>("idle");
  const fieldId = useId();
  const confirmation = useRef<HTMLParagraphElement>(null);
  const field = useRef<HTMLInputElement>(null);

  // The form is replaced on success, so move focus to what replaced it. After
  // a mistake, return to the field that needs a correction.
  useEffect(() => {
    if (state === "done") confirmation.current?.focus();
    if (state === "invalid" || state === "empty") field.current?.focus();
  }, [state]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    // Leave and come back, so that a repeated mistake is announced again.
    setState("idle");
    if (!email) {
      setTimeout(() => setState("empty"));
      return;
    }
    setState("sending");

    let response: Response;
    try {
      response = await fetch("/api/launch-list", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({
          email,
          company: String(data.get("company") ?? ""),
          openFor: performance.now(),
        }),
      });
    } catch {
      setState("offline");
      return;
    }

    // An answer that isn't JSON comes from something other than the endpoint.
    const answer = await response.json().catch(() => null);
    const outcome = String(answer?.state);
    if (outcome === "ok") setState("done");
    else setState(isProblem(outcome) ? outcome : "unavailable");
  }

  if (state === "done") {
    return (
      <div className="launch launch--done">
        <p ref={confirmation} tabIndex={-1} role="status" className="heading">
          <Check />
          {added.title}
        </p>
        <p>{added.text}</p>
      </div>
    );
  }

  const problem = isProblem(state) ? state : null;

  return (
    <div className="launch">
      {state === "idle" && (
        <>
          <div id="launch-ok" className="launch__outcome">
            <p className="heading">
              <Check />
              {added.title}
            </p>
            <p>{added.text}</p>
          </div>
          {redirected.map((name) => (
            <p
              key={name}
              id={`launch-${name}`}
              className="launch__outcome launch__note"
            >
              <Alert />
              <span>{problems[name]}</span>
            </p>
          ))}
        </>
      )}
      <form
        action="/api/launch-list"
        method="post"
        onSubmit={submit}
        noValidate
        className="launch__form"
      >
        <label htmlFor={fieldId}>Email address</label>
        <input
          ref={field}
          id={fieldId}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="name@example.com"
          aria-describedby={
            problem ? `${fieldId}-note ${fieldId}-use` : `${fieldId}-use`
          }
          aria-invalid={state === "invalid" || state === "empty" || undefined}
        />
        {problem && (
          <p id={`${fieldId}-note`} role="alert" className="launch__note">
            <Alert />
            <span>{problems[problem]}</span>
          </p>
        )}
        {/* Hidden from people and screen readers. Only a script fills it in. */}
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="launch__trap"
        />
        {/* Disabling the button would take the keyboard away from it. */}
        <button
          type="submit"
          aria-disabled={state === "sending" || undefined}
          className="button"
        >
          {state === "sending" ? "Signing up…" : launchLabel}
        </button>
        <p id={`${fieldId}-use`} className="small launch__use">
          We’ll only use your address to write to you about ParkiWell. We delete
          it when you ask, or within 12 months after the launch. The{" "}
          <Link href="/privacy" prefetch={false} className="inline-link">
            Privacy Policy
          </Link>{" "}
          has the details.
        </p>
      </form>
    </div>
  );
}
