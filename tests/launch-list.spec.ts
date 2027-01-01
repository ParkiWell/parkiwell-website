import { expect, test, type Page } from "@playwright/test";

// The suite runs without launch list credentials (see playwright.config.ts),
// so the real endpoint never stores an address. Tests of the form use a
// stubbed response, because the real one also limits requests per minute.

const section = (page: Page) => page.locator("#get");

async function send(page: Page, address: string) {
  await page.goto("/#get", { waitUntil: "networkidle" });
  // The endpoint ignores a form that is sent within 400 ms of loading.
  await page.waitForTimeout(600);
  await section(page).getByRole("textbox").fill(address);
  await section(page)
    .getByRole("button", { name: "Get notified at launch" })
    .click();
}

const stub = (page: Page, status: number, state: string) =>
  page.route("**/api/launch-list", (route) =>
    route.fulfill({ status, json: { state } }),
  );

test.describe("the launch list", () => {
  test("is reachable from the header of any page", async ({ page }) => {
    await page.goto("/support", { waitUntil: "networkidle" });
    await page
      .locator(".site-header__bar")
      .getByRole("link", { name: "Get notified" })
      .click();
    await expect(page).toHaveURL(/\/#get$/);
    await expect(section(page).getByRole("textbox")).toBeInViewport();
  });

  test("is a form that works without JavaScript", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${baseURL}/#get`);
    const form = section(page).locator("form");
    await expect(form).toHaveAttribute("action", "/api/launch-list");
    await expect(form).toHaveAttribute("method", "post");
    await expect(form.getByLabel("Email address")).toHaveAttribute(
      "type",
      "email",
    );
    await context.close();
  });

  test("has a trap that people can't reach", async ({ page }) => {
    await page.goto("/");
    const trap = section(page).locator('input[name="company"]');
    await expect(trap).toBeHidden();
    await expect(trap).toHaveAttribute("tabindex", "-1");
    await expect(trap).toHaveAttribute("aria-hidden", "true");
  });

  // The endpoint drops a form that is sent at once and reports success, so a
  // wrong clock must not make a visitor look that fast.
  test("measures its time without the clock of the device", async ({ page }) => {
    await page.addInitScript(() => {
      const now = Date.now.bind(Date);
      Date.now = () => now() + 600_000;
    });
    await stub(page, 200, "ok");
    const request = page.waitForRequest("**/api/launch-list");
    await send(page, "reader@example.com");
    const { openFor } = (await request).postDataJSON();
    expect(openFor).toBeGreaterThan(400);
    expect(openFor).toBeLessThan(120_000);
  });

  test("explains a mistake and returns to the field", async ({ page }) => {
    await send(page, "not-an-address");
    await expect(section(page).getByRole("alert")).toContainText(
      "Enter a complete email address",
    );
    const field = section(page).getByRole("textbox");
    await expect(field).toBeFocused();
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveValue("not-an-address");
  });

  test("asks for an address when the field is empty", async ({ page }) => {
    await send(page, "");
    await expect(section(page).getByRole("alert")).toContainText(
      "Enter your email address",
    );
    await expect(section(page).getByRole("textbox")).toBeFocused();
  });

  test("keeps the keyboard on the button after a failure", async ({ page }) => {
    await stub(page, 503, "unavailable");
    await page.goto("/#get", { waitUntil: "networkidle" });
    await section(page).getByRole("textbox").fill("reader@example.com");
    const submit = section(page).getByRole("button", {
      name: "Get notified at launch",
    });
    await submit.focus();
    await page.keyboard.press("Enter");
    await expect(section(page).getByRole("alert")).toBeVisible();
    await expect(submit).toBeFocused();
  });

  test("says so when an address was not saved", async ({ page }) => {
    await stub(page, 503, "unavailable");
    await send(page, "reader@example.com");
    await expect(section(page).getByRole("alert")).toContainText(/email .+@.+/);
    await expect(section(page).getByText("You’re on the list")).toHaveCount(0);
    await expect(section(page).getByRole("textbox")).toHaveValue(
      "reader@example.com",
    );
  });

  test("confirms a saved address and announces it", async ({ page }) => {
    await stub(page, 200, "ok");
    await send(page, "reader@example.com");
    const confirmation = section(page).getByRole("status");
    await expect(confirmation).toContainText("You’re on the list");
    await expect(confirmation).toBeFocused();
    await expect(section(page).locator("form")).toHaveCount(0);
  });

  test("asks for a pause after many tries", async ({ page }) => {
    await stub(page, 429, "busy");
    await send(page, "reader@example.com");
    await expect(section(page).getByRole("alert")).toContainText(
      "Too many attempts",
    );
  });

  test("reports a lost connection", async ({ page }) => {
    await page.route("**/api/launch-list", (route) => route.abort());
    await send(page, "reader@example.com");
    await expect(section(page).getByRole("alert")).toContainText(
      "couldn’t connect",
    );
  });

  test("treats an unknown answer as a failure", async ({ page }) => {
    await stub(page, 200, "toString");
    await send(page, "reader@example.com");
    await expect(section(page).getByRole("alert")).toContainText(
      "couldn’t sign you up",
    );
  });

  test("shows the outcome of a form sent without JavaScript", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${baseURL}/#get`);
    await section(page).getByRole("textbox").fill("not-an-address");
    await section(page).getByRole("textbox").press("Enter");
    await expect(page).toHaveURL(/\/#launch-invalid$/);
    await expect(page.locator("#launch-invalid")).toBeInViewport();
    await expect(page.locator("#launch-invalid")).toContainText(
      "Enter a complete email address",
    );
    await expect(page.locator("#launch-ok")).toBeHidden();

    await page.goto(`${baseURL}/#launch-ok`);
    await expect(page.locator("#launch-ok")).toContainText(
      "You’re on the list",
    );
    await expect(section(page).locator("form")).toBeHidden();
    await context.close();
  });
});

test.describe("the launch list endpoint", () => {
  const headers = { accept: "application/json" };

  test("rejects text that is not an address", async ({ request }) => {
    const response = await request.post("/api/launch-list", {
      headers,
      data: { email: "nope", openFor: 60_000 },
    });
    expect(response.status()).toBe(400);
    expect((await response.json()).state).toBe("invalid");
  });

  // The database accepts no address that ends in a single character.
  test("rejects an address that the database would refuse", async ({
    request,
  }) => {
    const response = await request.post("/api/launch-list", {
      headers,
      data: { email: "name@gmail.c", openFor: 60_000 },
    });
    expect(response.status()).toBe(400);
    expect((await response.json()).state).toBe("invalid");
  });

  // A script that is caught gets the same answer as a person.
  test("answers a filled trap like a success", async ({ request }) => {
    const response = await request.post("/api/launch-list", {
      headers,
      data: { email: "bot@example.com", company: "Acme", openFor: 60_000 },
    });
    expect(response.status()).toBe(200);
    expect((await response.json()).state).toBe("ok");
  });

  test("answers an instant submission like a success", async ({ request }) => {
    const response = await request.post("/api/launch-list", {
      headers,
      data: { email: "fast@example.com", openFor: 120 },
    });
    expect((await response.json()).state).toBe("ok");
  });

  test("never reports success without storage", async ({ request }) => {
    const response = await request.post("/api/launch-list", {
      headers,
      data: { email: "reader@example.com", openFor: 60_000 },
    });
    // Other tests share the rate limit, so both refusals are possible.
    expect([429, 503]).toContain(response.status());
    expect((await response.json()).state).not.toBe("ok");
  });

  test("can't be read", async ({ request }) => {
    expect((await request.get("/api/launch-list")).status()).toBe(405);
  });

  test("sends a plain form post back to the list", async ({ request }) => {
    const response = await request.post("/api/launch-list", {
      form: { email: "reader@example.com" },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(303);
    // A relative address keeps visitors on the host they came from.
    expect(response.headers()["location"]).toMatch(
      /^\/#launch-(unavailable|busy)$/,
    );
  });
});
