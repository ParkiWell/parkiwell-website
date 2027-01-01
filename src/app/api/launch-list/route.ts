import { NextResponse, type NextRequest } from "next/server";
import {
  addToLaunchList,
  isConfigured,
  looksLikeAnAddress,
  normalise,
  withinRate,
} from "@/lib/launch-list";

/**
 * Adds an address to the launch list.
 *
 * Answers both a `fetch` from the form and a plain form post from a browser
 * with no JavaScript, so the list works either way.
 *
 * Every failure that is not the visitor's fault reads the same from outside.
 * In particular an address already on the list is reported as success, so this
 * endpoint cannot be used to ask whether a given person signed up.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * A page that was open for less than this was not read by a person.
 *
 * The limit is short because a submission that fails it looks like a success.
 * A browser that fills in a saved address can finish this form in well under a
 * second, and that visitor must not be dropped. The hidden field is the main
 * defense against scripts.
 */
const TOO_FAST_MS = 400;

type Submission = {
  email: string;
  trap: string;
  /**
   * How long the page had been open, in milliseconds. The page measures it,
   * because the clock of a visitor can differ from the one here. A form sent
   * without JavaScript doesn't have it.
   */
  openFor: number | null;
};

async function read(request: NextRequest): Promise<Submission | null> {
  const type = request.headers.get("content-type") ?? "";

  if (type.includes("application/json")) {
    const body = await request.json().catch(() => null);
    if (!body || typeof body.email !== "string") return null;
    return {
      email: body.email,
      trap: typeof body.company === "string" ? body.company : "",
      openFor: typeof body.openFor === "number" ? body.openFor : null,
    };
  }

  if (
    type.includes("application/x-www-form-urlencoded") ||
    type.includes("multipart/form-data")
  ) {
    const form = await request.formData().catch(() => null);
    if (!form) return null;
    return {
      email: String(form.get("email") ?? ""),
      trap: String(form.get("company") ?? ""),
      openFor: null,
    };
  }

  return null;
}

function answer(request: NextRequest, status: number, state: string) {
  const wantsJson = (request.headers.get("accept") ?? "").includes(
    "application/json",
  );
  if (wantsJson) {
    return NextResponse.json({ state }, { status });
  }
  // A form post with no JavaScript: come back to the launch list. The page has
  // a message for each outcome and shows the one that the fragment names.
  //
  // The location is relative on purpose. Rebuilding an absolute URL from the
  // request means trusting a host header behind a proxy, and it sent visitors
  // to whatever hostname the server happened to think it had rather than the
  // one they typed. A relative location is always the host they came from.
  return new NextResponse(null, {
    status: 303,
    headers: { location: `/#launch-${encodeURIComponent(state)}` },
  });
}

export async function POST(request: NextRequest) {
  const submission = await read(request);
  if (!submission) return answer(request, 400, "invalid");

  // Turn away scripts with a field that no person can see and with the time
  // that the page was open. A captcha would ask every visitor for proof.
  const { trap, openFor } = submission;
  if (trap.trim() !== "") return answer(request, 200, "ok");
  if (openFor !== null && openFor < TOO_FAST_MS)
    return answer(request, 200, "ok");

  const email = normalise(submission.email);
  if (!looksLikeAnAddress(email)) return answer(request, 400, "invalid");

  const from =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!withinRate(from)) return answer(request, 429, "busy");

  if (!isConfigured()) return answer(request, 503, "unavailable");

  const outcome = await addToLaunchList(email);
  if (outcome.ok) return answer(request, 200, "ok");
  return answer(request, 503, outcome.reason);
}

export async function GET() {
  // The list is write only from out here. Say so rather than 404, which would
  // read like the endpoint is missing.
  return NextResponse.json({ state: "write-only" }, { status: 405 });
}
