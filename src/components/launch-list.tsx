"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Alert, Check } from "@/components/icons";
import { site } from "@/lib/site";

const problems = {
  invalid: "Enter a complete email address, such as name@example.com.",
  busy: "There were several tries in a row. Wait a minute and try again.",
  unavailable: `We couldn’t add your address. Email ${site.email} and we’ll add you to the list.`,
} as const;

type Problem = keyof typeof problems;
type State = "idle" | "sending" | "done" | Problem;

const isProblem = (state: string): state is Problem =>
  Object.hasOwn(problems, state);

const added = {
  title: "You’re on the list.",
  text: "We’ll email you when ParkiWell is ready to download.",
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
  // When the form appeared. A form sent without a script has no value for
  // this and skips the timing check.
  const openedAt = useRef(0);
  const confirmation = useRef<HTMLParagraphElement>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  // The form is replaced on success, so move focus to what replaced it. After
  // a mistake, return to the field that needs a correction.
  useEffect(() => {
    if (state === "done") confirmation.current?.focus();
    if (state === "invalid") field.current?.focus();
  }, [state]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setState("sending");

    try {
      const response = await fetch("/api/launch-list", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({
          email: String(data.get("email") ?? ""),
          company: String(data.get("company") ?? ""),
          startedAt: openedAt.current,
        }),
      });
      const answer = String((await response.json()).state);
      if (answer === "ok") setState("done");
      else setState(isProblem(answer) ? answer : "unavailable");
    } catch {
      // The request failed, or the answer was not JSON.
      setState("unavailable");
    }
  }

  if (state === "done") {
    return (
      <div className="launch">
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
          {Object.entries(problems).map(([name, message]) => (
            <p
              key={name}
              id={`launch-${name}`}
              className="launch__outcome launch__note"
            >
              <Alert />
              {message}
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
          aria-describedby={problem ? `${fieldId}-note` : undefined}
          aria-invalid={state === "invalid" || undefined}
        />
        {problem && (
          <p id={`${fieldId}-note`} role="alert" className="launch__note">
            <Alert />
            {problems[problem]}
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
        <button type="submit" disabled={state === "sending"} className="button">
          {state === "sending" ? "Adding you" : "Join the launch list"}
        </button>
      </form>
    </div>
  );
}
