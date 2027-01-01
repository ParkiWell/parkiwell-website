import { expect, test, type Page } from "@playwright/test";
import { screens } from "../src/content/screens";
import { session } from "../src/content/session";
import { beginAt, screenOf, step, type Act, type Demo } from "../src/lib/demo";
import { icons } from "../src/lib/brand";
import { collectErrors, contrast, routes } from "./routes";

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 0) < 600;

/** Scroll through the page, so that lazy pictures and scroll effects run. */
async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let top = 0; top < document.body.scrollHeight; top += step) {
      window.scrollTo({ top, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
  });
}

test.describe("every page", () => {
  for (const route of [...routes, "/does-not-exist"]) {
    test(`${route} renders cleanly and fits the screen`, async ({ page }) => {
      const errors = collectErrors(page);
      await page.goto(route);
      await scrollThrough(page);

      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main")).toBeVisible();
      const report = await page.evaluate(() => ({
        overflow:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
        dash: document.body.innerText.includes("\u2014"),
        levels: [...document.querySelectorAll("h1, h2, h3, h4")].map(
          (heading) => Number(heading.tagName[1]),
        ),
      }));
      expect(report.overflow, "no sideways scrolling").toBeLessThanOrEqual(1);
      expect(report.dash, "no em dashes in the copy").toBe(false);
      report.levels.reduce((before, level) => {
        expect(level - before, "no skipped heading level").toBeLessThan(2);
        return level;
      }, 0);

      // The 404 page is supposed to answer with a 404.
      const unexpected = errors.filter(
        (error) => route !== "/does-not-exist" || !/404/.test(error),
      );
      expect(unexpected).toEqual([]);
    });

    test(`${route} has readable text and large targets`, async ({ page }) => {
      await page.goto(route);
      const { small, cramped } = await page.evaluate(() => {
        const shown = (element: Element) =>
          element.checkVisibility({ visibilityProperty: true }) &&
          element.getBoundingClientRect().width > 1;
        const label = (element: Element) =>
          `${element.tagName} ${(element.textContent || element.getAttribute("aria-label") || "").trim().slice(0, 40)}`;

        const walker = document.createTreeWalker(
          document.body,
          NodeFilter.SHOW_TEXT,
        );
        const small = new Set<string>();
        while (walker.nextNode()) {
          const parent = walker.currentNode.parentElement;
          if (!parent || !walker.currentNode.textContent?.trim()) continue;
          if (parent.closest("script, style, noscript") || !shown(parent))
            continue;
          if (parseFloat(getComputedStyle(parent).fontSize) < 16)
            small.add(label(parent));
        }

        // A link inside a sentence is exempt, because its height is the
        // height of the line.
        const cramped = [
          ...document.querySelectorAll("a, button, summary, input"),
        ]
          .filter((element) => shown(element))
          .filter((element) => !element.closest("[aria-hidden='true']"))
          .filter((element) => getComputedStyle(element).display !== "inline")
          .filter(
            (element) =>
              Math.round(element.getBoundingClientRect().height) < 44,
          )
          .filter((element) => !element.classList.contains("skip-link"))
          .map(label);
        return { small: [...small], cramped };
      });
      expect(small, "text of at least 16 pixels").toEqual([]);
      expect(cramped, "controls of at least 44 pixels").toEqual([]);
    });
  }

  // 320 pixels is also what a 1280 pixel window becomes at 400% zoom. Text can
  // be cut off inside a clipped section without making the page scroll, so
  // this measures the text itself.
  test("no text is cut off on the narrowest screens", async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width: 320, height: 640 });
    for (const route of routes) {
      await page.goto(route);
      const cut = await page.evaluate(() => {
        const range = document.createRange();
        const walker = document.createTreeWalker(
          document.querySelector("main")!,
          NodeFilter.SHOW_TEXT,
        );
        const found = new Set<string>();
        while (walker.nextNode()) {
          const parent = walker.currentNode.parentElement!;
          if (!parent.checkVisibility() || parent.closest(".sr-only, table"))
            continue;
          range.selectNodeContents(walker.currentNode);
          const { left, right, width } = range.getBoundingClientRect();
          if (width && (left < -1 || right > window.innerWidth + 1))
            found.add(walker.currentNode.textContent!.trim().slice(0, 60));
        }
        return [...found];
      });
      expect(cut, route).toEqual([]);
    }
  });

  // The contents row of a legal page names the section being read, so it is
  // widest in the middle of a document.
  test("a long section name does not widen a policy", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/privacy/nevada", { waitUntil: "networkidle" });
    const headings = page.locator(".prose--legal h2");
    for (const index of [1, 3, 4]) {
      await headings.nth(index).evaluate(({ id }) => (location.hash = id));
      const name = (await headings.nth(index).textContent())!;
      await expect(page.locator(".legal__menu summary")).toContainText(
        name.replace(/^\d+\.\s*/, "").trim(),
      );
      const right = await page
        .locator(".legal__text")
        .evaluate((text) => text.getBoundingClientRect().right);
      expect(right).toBeLessThanOrEqual(390);
    }
  });

  test("no request leaves this origin", async ({ page }) => {
    const elsewhere: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (/^https?:$/.test(url.protocol) && url.hostname !== "127.0.0.1")
        elsewhere.push(request.url());
    });
    for (const route of ["/", "/features/motion-coach", "/privacy"]) {
      await page.goto(route);
      await scrollThrough(page);
    }
    expect(elsewhere).toEqual([]);
  });
});

test.describe("pictures", () => {
  test("have dimensions and an alt attribute", async ({ page }) => {
    for (const route of ["/", "/features", "/features/motion-coach"]) {
      await page.goto(route);
      const problems = await page.$$eval("img", (images) =>
        images
          .filter(
            (image) =>
              !image.getAttribute("width") ||
              !image.getAttribute("height") ||
              image.getAttribute("alt") === null,
          )
          .map((image) => image.outerHTML),
      );
      expect(problems, route).toEqual([]);
    }
  });

  for (const theme of ["light", "dark"] as const) {
    test(`load only in the ${theme} version`, async ({ page }) => {
      const other = theme === "light" ? "dark" : "light";
      const loaded: string[] = [];
      page.on("request", (request) => loaded.push(request.url()));
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("/");
      await scrollThrough(page);
      await page.waitForLoadState("networkidle");

      const inactive = await page.$$eval(
        `.art--${other} source, .art--${other} img`,
        (elements) =>
          elements.flatMap((element) =>
            [element.getAttribute("srcset"), element.getAttribute("src")]
              .join(" ")
              .match(/\/art\/\S+/g),
          ),
      );
      const pictures = loaded
        .map((url) => new URL(url).pathname)
        .filter((path) => path.startsWith("/art/"));
      expect(pictures.length).toBeGreaterThan(5);
      expect(pictures.filter((path) => inactive.includes(path))).toEqual([]);
    });
  }

  test("appear once without JavaScript", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${baseURL}/`);
    await expect(page.locator(".art--dark:visible")).toHaveCount(0);
    expect(await page.locator(".art--light:visible").count()).toBeGreaterThan(
      5,
    );
    await context.close();
  });
});

test.describe("appearance", () => {
  test("follows the device, switches, and is remembered", async ({ page }) => {
    const root = page.locator("html");
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(root).toHaveAttribute("data-theme", "light");
    // The device can change by itself in the evening.
    await page.emulateMedia({ colorScheme: "dark" });
    /** Narrow screens have the switch in the menu. */
    const openMenu = async () => {
      if (isMobile(page))
        await page.getByRole("button", { name: "Open menu" }).click();
    };
    await expect(root).toHaveAttribute("data-theme", "dark");
    await openMenu();
    await page.getByRole("button", { name: "Use light appearance" }).click();
    await expect(root).toHaveAttribute("data-theme", "light");
    // A choice on this page counts more than the device.
    await page.emulateMedia({ colorScheme: "light" });
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(root).toHaveAttribute("data-theme", "light");
    await page.reload();
    await expect(root).toHaveAttribute("data-theme", "light");
    await openMenu();
    await expect(
      page.getByRole("button", { name: "Use dark appearance" }),
    ).toBeVisible();
  });

  for (const route of ["/", "/features/motion-coach", "/support"]) {
    test(`changes every section of ${route}`, async ({ page }) => {
      await page.goto(route);
      /** The page color and the text color of each section, as numbers. */
      const colors = (theme: string) =>
        page.evaluate((name) => {
          document.documentElement.setAttribute("data-theme", name);
          return [
            ...document.querySelectorAll("main section, main header, footer"),
          ].map((section) => {
            const probe = document.createElement("i");
            probe.style.cssText =
              "background: var(--room-low, var(--page)); color: var(--ink); transition: none";
            section.append(probe);
            const style = getComputedStyle(probe);
            const [page, text] = [style.backgroundColor, style.color].map(
              (value) => value.match(/[\d.]+/g)!.map(Number),
            );
            probe.remove();
            // The footer of the home page continues the closing.
            const isAccent =
              section.classList.contains("cobalt") ||
              (section.tagName === "FOOTER" &&
                !!document.querySelector(".closing"));
            return { name: section.className, isAccent, page, text };
          });
        }, theme);
      const light = await colors("light");
      const dark = await colors("dark");
      expect(light.length).toBeGreaterThan(0);
      light.forEach((section, index) => {
        expect(section.page, section.name).not.toEqual(dark[index].page);
        expect(contrast(section.page, section.text)).toBeGreaterThan(7);
        expect(contrast(dark[index].page, dark[index].text)).toBeGreaterThan(7);
        // Only the closing is a deep color in the light theme.
        if (!section.isAccent)
          expect(Math.min(...section.page), section.name).toBeGreaterThan(170);
        expect(Math.max(...dark[index].page), section.name).toBeLessThan(110);
      });
    });
  }

  // Rebuilding the page on the client would drop the attribute that the theme
  // script sets before the first paint.
  test("survives hydration with reduced motion", async ({ page }) => {
    const errors = collectErrors(page);
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(errors).toEqual([]);
  });
});

test.describe("navigation", () => {
  test("a skip link is the first stop", async ({ page }) => {
    test.skip(isMobile(page), "keyboard behavior is the same on both");
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("the menu holds the keyboard and closes with Escape", async ({
    page,
  }) => {
    test.skip(!isMobile(page), "wide screens show the links in the header");
    await page.goto("/");
    const open = page.getByRole("button", { name: "Open menu" });
    await open.click();
    const menu = page.locator("#site-menu");
    await expect(menu).toBeVisible();
    await expect(page.locator("main")).toHaveAttribute("inert", "");
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(open).toBeFocused();
    await expect(page.locator("main")).not.toHaveAttribute("inert", "");

    await open.click();
    await menu.getByRole("link", { name: "Support" }).click();
    await expect(page).toHaveURL(/\/support$/);
    await expect(menu).toBeHidden();
    await expect(page.locator("main")).not.toHaveAttribute("inert", "");
  });

  test("the menu stays closed when a page is opened again", async ({
    page,
    baseURL,
  }) => {
    test.skip(!isMobile(page), "wide screens show the links in the header");
    await page.goto("/support");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("link", { name: "ParkiWell" }).first().click();
    await expect(page).toHaveURL(`${baseURL}/`);
    await page.goBack();
    await expect(page).toHaveURL(/\/support$/);
    await expect(page.locator("#site-menu")).toBeHidden();
    await expect(page.locator("main")).not.toHaveAttribute("inert", "");
  });

  test("every menu link can be reached on a short screen", async ({ page }) => {
    test.skip(!isMobile(page), "wide screens show the links in the header");
    await page.setViewportSize({ width: 640, height: 300 });
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const last = page.locator("#site-menu a").last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ ratio: 0.9 });
  });

  test("every page can be reached without JavaScript", async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    await page.goto(`${baseURL}/`);
    for (const name of ["Features", "Motion Coach", "Privacy", "Support"])
      await expect(
        page.locator("#site-menu").getByRole("link", { name, exact: true }),
      ).toBeVisible();
    await context.close();
  });

  test("a section link works every time", async ({ page }) => {
    test.skip(isMobile(page), "the menu uses the same links");
    await page.goto("/#get", { waitUntil: "networkidle" });
    const link = page
      .locator("header")
      .getByRole("link", { name: "Get notified at launch" });
    for (let round = 0; round < 2; round += 1) {
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );
      await expect(page.locator("#get")).not.toBeInViewport();
      await link.click();
      await expect(page.locator("#get")).toBeInViewport();
    }
    // The keyboard continues from the section, not from the header.
    await page.keyboard.press("Tab");
    await expect(page.locator("#get").getByRole("textbox")).toBeFocused();
  });

  for (const id of ["motion-coach", "privacy", "questions", "get"]) {
    test(`#${id} rests below the header`, async ({ page }) => {
      await page.goto(`/#${id}`, { waitUntil: "networkidle" });
      const heading = page.locator(`#${id} h2`).first();
      await expect(heading).toBeInViewport();
      await expect
        .poll(() =>
          page.evaluate((target) => {
            const header = document
              .querySelector(".site-header")!
              .getBoundingClientRect();
            const title = document
              .querySelector(`#${target} h2`)!
              .getBoundingClientRect();
            return title.top - header.bottom;
          }, id),
        )
        .toBeGreaterThanOrEqual(0);
    });
  }

  test("a link to an answer opens it", async ({ page }) => {
    const answer = page.locator("#no-reminders");
    await page.goto("/features/medication-reminders", {
      waitUntil: "networkidle",
    });
    await page
      .getByRole("link", { name: /if a reminder doesn’t arrive/ })
      .click();
    await expect(page).toHaveURL(/\/support#no-reminders$/);
    await expect(answer).toHaveAttribute("open", "");
    await expect(answer.locator("summary")).toBeInViewport();

    // The footer leads to another answer on the same page.
    await page
      .locator("footer")
      .getByRole("link", { name: "Delete your account" })
      .click();
    await expect(page.locator("#delete-account")).toHaveAttribute("open", "");
    await expect(page.locator("#delete-account summary")).toBeInViewport();

    // The address stays the same when the link is followed once more.
    await page.locator("#delete-account summary").click();
    await expect(page.locator("#delete-account")).not.toHaveAttribute(
      "open",
      "",
    );
    await page
      .locator("footer")
      .getByRole("link", { name: "Delete your account" })
      .click();
    await expect(page.locator("#delete-account")).toHaveAttribute("open", "");
    await expect(page.locator("#delete-account summary")).toBeInViewport();
  });

  test("every link to a part of a page leads to one", async ({
    page,
    request,
  }) => {
    const targets = new Set<string>();
    for (const route of routes) {
      await page.goto(route);
      for (const href of await page.$$eval("a[href*='#']", (links) =>
        links.map((link) => (link as HTMLAnchorElement).href),
      ))
        targets.add(href);
    }
    for (const href of targets) {
      const { pathname, hash } = new URL(href);
      const html = await (await request.get(pathname)).text();
      expect(html, `${pathname}${hash}`).toContain(`id="${hash.slice(1)}"`);
    }
  });

  // A plain anchor leaves a history entry that the router would ignore.
  test("Back returns to the page before, also after a section link", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page
      .getByRole("link", { name: "Watch the Motion Coach demo" })
      .click();
    await expect(page).toHaveURL(/\/#motion-coach$/);
    await page.getByRole("link", { name: "How Motion Coach works" }).click();
    await expect(page).toHaveURL(/\/features\/motion-coach$/);
    await expect(page.locator("#get")).toHaveCount(1);
    await page.goBack();
    await expect(page).toHaveURL(/\/#motion-coach$/);
    await expect(page.locator(".hero")).toHaveCount(1);
    await expect(page.locator("#motion-coach")).toBeInViewport();
    await page.goBack();
    await expect(page.locator(".hero h1")).toBeInViewport();
  });

  test("a link to the open page returns to its top", async ({ page }) => {
    test.skip(isMobile(page), "the menu uses the same links");
    await page.goto("/features", { waitUntil: "networkidle" });
    await page.evaluate(() => window.scrollTo(0, 1500));
    await page
      .locator("header")
      .getByRole("link", { name: "Features" })
      .click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  for (const [route, name] of [
    ["/features/symptom-tracking", "Features"],
    ["/features/motion-coach", "Motion Coach"],
    ["/privacy/nevada", "Privacy"],
    ["/support", "Support"],
  ] as const) {
    test(`${route} marks ${name} in the navigation`, async ({ page }) => {
      test.skip(isMobile(page), "narrow screens mark it in the menu");
      await page.goto(route);
      const marked = page.locator(".site-nav [aria-current]");
      await expect(marked).toHaveText(name);
    });
  }

  // The header's glass belongs to the theme. Its text never changes color, so
  // no part of a page can make it hard to read.
  test("the header looks the same over every section", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.goto("/");
    const look = () =>
      page.locator(".site-header__glass").evaluate((glass) => {
        const { backgroundColor, color } = getComputedStyle(glass);
        return { backgroundColor, color };
      });
    const first = await look();
    for (const selector of [".day", "#motion-coach", ".closing", "footer"]) {
      await page.evaluate((target) => {
        const { top } = document.querySelector(target)!.getBoundingClientRect();
        window.scrollTo(0, top + window.scrollY + 40);
      }, selector);
      expect(await look(), selector).toEqual(first);
    }
  });

  test("the way to sign up is on the screen of a small phone", async ({
    page,
  }) => {
    test.skip(!isMobile(page), "wide screens always show the button");
    for (const route of ["/", "/features", "/features/motion-coach"]) {
      await page.goto(route);
      await expect(
        page.locator("header").getByRole("link", { name: "Get notified" }),
      ).toBeInViewport();
    }
  });
});

/** What a series of actions leaves behind, without a browser. */
const after = (from: Demo, ...acts: Act[]) => acts.reduce(step, from);

test.describe("the state of the demonstration", () => {
  const log: Act[] = [
    { type: "open", page: "log", draft: "unrated" },
    { type: "rate", level: 4 },
    { type: "save" },
  ];

  test("keeps a dose and a symptom, in either order", () => {
    const doseFirst = after(beginAt("home"), { type: "take" }, ...log);
    expect(doseFirst).toMatchObject({ dose: "taken", symptom: 4 });
    expect(screenOf(doseFirst)).toBe("home-taken-saved");

    const symptomFirst = after(beginAt("home"), ...log, { type: "take" });
    expect(symptomFirst).toMatchObject({ dose: "taken", symptom: 4 });
    expect(screenOf(symptomFirst)).toBe("home-taken");
  });

  test("goes back to where a screen was opened", () => {
    const origins: Demo["path"][] = [["home"], ["practice"], ["symptoms"]];
    for (const origin of origins)
      for (const page of ["motion-coach", "log"] as const) {
        const opened = after(beginAt(...origin), { type: "open", page });
        expect(opened.path.at(-1)).toBe(page);
        expect(step(opened, { type: "back" }).path).toEqual(origin);
      }
  });

  test("undoes one record without the other", () => {
    const both = after(beginAt("home"), { type: "skip" }, ...log);
    expect(step(both, { type: "undo-symptom" })).toMatchObject({
      dose: "skipped",
      symptom: null,
    });
    expect(step(both, { type: "undo-dose" })).toMatchObject({
      dose: "due",
      symptom: 4,
    });
  });

  test("does not save a symptom before it has a severity", () => {
    const open = after(beginAt("home"), log[0], { type: "save" });
    expect(open).toMatchObject({ symptom: null, draft: "unrated" });
    expect(screenOf(open)).toBe("log-unrated");
  });

  test("opens the list again to change a severity", () => {
    const again = after(beginAt("home"), log[0], log[1], { type: "open-list" });
    expect(screenOf(again)).toBe("rate-4");
    const changed = after(again, { type: "rate", level: 2 });
    expect(screenOf(changed)).toBe("log-2");
  });

  test("starts over with nothing recorded", () => {
    const initial = beginAt("home");
    const used = after(initial, { type: "take" }, ...log);
    expect(step(used, { type: "reset", to: initial })).toMatchObject({
      path: ["home"],
      dose: "due",
      symptom: null,
    });
  });

  test("has a picture for every screen it can reach", () => {
    // Follow every button from Home, and from every screen after that.
    const seen = new Map<string, Demo>();
    const queue = [beginAt("home")];
    while (queue.length) {
      const demo = queue.pop()!;
      const key = JSON.stringify([
        demo.path,
        demo.dose,
        demo.draft,
        demo.isListOpen,
        demo.symptom,
        demo.notice,
      ]);
      if (seen.has(key) || demo.path.length > 4) continue;
      seen.set(key, demo);
      const screen = screens[screenOf(demo)];
      expect(screen, key).toBeDefined();
      for (const { act } of screen.spots) if (act) queue.push(step(demo, act));
    }
    const reached = new Set([...seen.values()].map(screenOf));
    expect([...reached].sort()).toEqual(Object.keys(screens).sort());
  });
});

test.describe("the phone in the hero", () => {
  const demo = ".hero__demo";
  const button = (page: Page, name: string) =>
    page.locator(`${demo} .app`).getByRole("button", { name, exact: true });
  const task = (page: Page, name: string) =>
    page.locator(`${demo} .demo__tasks`).getByRole("button", { name });
  const result = (page: Page) => page.locator(`${demo} [role=status]`);
  /** A press right after a change of screen is ignored, so wait like a person. */
  const settle = (page: Page) => page.waitForTimeout(600);

  test("says that its information is a sample", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(demo)).toContainText(
      "This demo uses sample information and doesn’t save anything.",
    );
  });

  test("records a dose, logs a symptom, and starts over", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await button(page, "Mark as taken").click();
    await expect(result(page)).toHaveText(
      "The 9:30 AM dose is recorded as taken.",
    );
    await settle(page);

    await task(page, "Log a symptom").click();
    await settle(page);
    await button(page, "Severe").click();
    await settle(page);
    await button(page, "Save symptom").click();
    await expect(result(page)).toContainText("Saved as severe tremor.");
    await expect(
      page.locator(`${demo} .app-screen[data-current] img:visible`),
    ).toHaveAttribute("alt", /next dose at 1:00 PM.*Tremor saved/);

    // The dose is still recorded in the other tabs.
    await settle(page);
    await button(page, "Health").click();
    await expect(button(page, "Mark as taken")).toHaveCount(0);

    // The new entry has the severity that was chosen, above the capture.
    await settle(page);
    await button(page, "Symptoms").click();
    await expect(page.locator(`${demo} .app-row`)).toBeVisible();
    const above = await page.evaluate(() => {
      const level = (selector: string) =>
        Number(getComputedStyle(document.querySelector(selector)!).zIndex);
      return level(".app-row") - level(".app-screen[data-current]");
    });
    expect(above).toBeGreaterThan(0);

    await page
      .locator(demo)
      .getByRole("button", { name: "Start over" })
      .click();
    await expect(button(page, "Mark as taken")).toBeVisible();
  });

  test("explains a part that the demonstration leaves out", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.locator(`${demo} .app`).click({ position: { x: 90, y: 70 } });
    await expect(result(page)).toContainText("isn’t included in this demo");
  });

  // Hands that shake move between pressing and letting go.
  test("counts a press that moves", async ({ page }) => {
    test.skip(isMobile(page), "tested with a mouse");
    await page.goto("/", { waitUntil: "networkidle" });
    const box = (await button(page, "Mark as taken").boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 14, y + 4, { steps: 4 });
    await page.mouse.up();
    await expect(result(page)).toHaveText(
      "The 9:30 AM dose is recorded as taken.",
    );
  });

  test("ignores the second half of a double tap", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await task(page, "Log a symptom").click();
    await settle(page);
    await button(page, "Mild").click();
    await settle(page);
    // The tab bar of Home appears where the button to save was.
    await button(page, "Save symptom").dblclick();
    await expect(result(page)).toContainText("Saved as mild tremor.");
  });

  // The new screen has no button where the first tap was.
  test("keeps the confirmation after a double tap", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await button(page, "Mark as taken").dblclick();
    await page.waitForTimeout(100);
    await expect(result(page)).toHaveText(
      "The 9:30 AM dose is recorded as taken.",
    );
  });

  test("a double tap does not follow a link", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await button(page, "Practice").click();
    await settle(page);
    await button(page, "View exercise").dblclick();
    await page.waitForTimeout(100);
    expect(new URL(page.url()).hash).toBe("");
  });

  test("a tap counts after a swipe that began on the phone", async ({
    browser,
    browserName,
    baseURL,
  }) => {
    test.skip(browserName !== "chromium", "swipes are sent through DevTools");
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    await page.goto(`${baseURL}/`, { waitUntil: "networkidle" });
    const app = page.locator(`${demo} .app`);
    await app.evaluate((element) => {
      const { top } = element.getBoundingClientRect();
      window.scrollTo(0, top - 200);
    });
    const before = await page.evaluate(() => window.scrollY);

    // The greeting is a part of the screen without a button.
    const box = (await app.boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height * 0.11;
    const devtools = await context.newCDPSession(page);
    const touch = (
      type: "touchStart" | "touchMove" | "touchEnd",
      ...touchPoints: { x: number; y: number }[]
    ) => devtools.send("Input.dispatchTouchEvent", { type, touchPoints });
    await touch("touchStart", { x, y });
    for (let moved = 15; moved <= 150; moved += 15)
      await touch("touchMove", { x, y: y - moved });
    await touch("touchEnd");
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(before + 50);

    await button(page, "Mark as taken").tap();
    await expect(result(page)).toHaveText(
      "The 9:30 AM dose is recorded as taken.",
    );
    await context.close();
  });

  test("announces the severity that was chosen", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await button(page, "Log symptoms").click();
    await settle(page);
    await button(page, "Tremor").click();
    await expect(result(page)).toContainText("Choose how severe the tremor is");
    await settle(page);
    await button(page, "Very severe").click();
    await expect(result(page)).toContainText("Rated as very severe.");
    // The list is folded now, and says what is selected when it opens again.
    await settle(page);
    await button(page, "Change the severity").click();
    await expect(button(page, "Very severe, selected")).toBeVisible();
    await expect(button(page, "Mild")).toBeVisible();
  });

  // Nothing draws an outline on the phone after a press with a pointer.
  test("keeps focus on the phone without an outline", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const app = page.locator(`${demo} .app`);
    await button(page, "Mark as taken").click();
    await expect(app).toBeFocused();
    await expect(app).toHaveCSS("outline-style", "none");
    await page
      .locator(demo)
      .getByRole("button", { name: "Start over" })
      .click();
    await expect(app).toBeFocused();
    await expect(app).toHaveCSS("outline-style", "none");
  });

  test("works with the keyboard", async ({ page }) => {
    test.skip(isMobile(page), "phones have no Tab key");
    await page.goto("/", { waitUntil: "networkidle" });
    await button(page, "Log symptoms").focus();
    await page.keyboard.press("Enter");
    await expect(result(page)).toHaveText("Log symptoms");
    // Focus stays on the phone, so Tab goes to the new screen's buttons.
    await page.keyboard.press("Tab");
    await expect(button(page, "Back")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(button(page, "Mark as taken")).toBeVisible();
    await expect(page.locator(`${demo} .app`)).toBeFocused();
    await page
      .locator(demo)
      .getByRole("button", { name: "Start over" })
      .focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(`${demo} .app`)).toBeFocused();
  });

  test("turns when it is dragged, and stands upright again", async ({
    page,
  }) => {
    test.skip(isMobile(page), "dragging is tested with a mouse");
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    const frame = page.locator(`${demo} .phone__frame`);
    const turn = () =>
      frame.evaluate((element) =>
        Number(/rotateY\((-?[\d.]+)/.exec(element.style.transform)?.[1] ?? 0),
      );
    // The greeting is a part of the screen without a button.
    const phone = (await page.locator(`${demo} .phone`).boundingBox())!;
    const x = phone.x + phone.width / 2;
    const y = phone.y + phone.height * 0.11;
    await page.mouse.move(x, y);
    await page.waitForTimeout(500);
    const before = await turn();
    await page.mouse.down();
    await page.mouse.move(x + 120, y, { steps: 8 });
    await expect.poll(turn).toBeGreaterThan(before + 15);
    await page.mouse.up();
    // Letting go is not a press on what is below.
    await expect(result(page)).toHaveText("");
    await expect.poll(turn).toBe(0);

    // A press near the edge can leave the phone before it becomes a drag.
    await page.mouse.move(x, phone.y + 8);
    await page.mouse.down();
    await page.mouse.move(x, phone.y - 30, { steps: 4 });
    await page.mouse.up();
    await page.mouse.move(x, phone.y + 60, { steps: 6 });
    await page.mouse.move(x + 40, phone.y + 60, { steps: 6 });
    await expect(page.locator(`${demo} .phone`)).not.toHaveAttribute(
      "data-held",
      "",
    );
    await expect.poll(turn).toBe(0);
  });

  test("keeps the old screen until the next one has loaded", async ({
    page,
  }) => {
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route(/\/art\/app-log-unrated-(light|dark)/, async (route) => {
      await held;
      await route.continue();
    });
    await page.goto("/");
    await task(page, "Log a symptom").click();
    await expect(result(page)).toHaveText("Loading the next screen…");
    // The buttons of the new screen would lie on the old picture.
    await expect(page.locator(`${demo} .app-spot`)).toHaveCount(0);
    await expect(
      page.locator(`${demo} .app-screen[data-current] img:visible`),
    ).toHaveAttribute("alt", /^The Home screen of ParkiWell/);
    release();
    await expect(button(page, "Save symptom")).toBeVisible();
    await expect(
      page.locator(`${demo} .app-screen[data-current] img:visible`),
    ).toHaveAttribute("alt", /^The Log symptoms screen/);
  });
});

test.describe("controls that visitors can try", () => {
  test("text size and contrast change the phone", async ({ page }) => {
    await page.goto("/");
    const shown = page.locator(".try__phone [data-shown] img:visible");
    await expect(shown).toHaveAttribute("alt", /standard text\./);
    await page.getByRole("radio", { name: "Largest" }).click();
    await expect(shown).toHaveAttribute("alt", /largest text\./);
    await page.getByRole("switch", { name: "Increase Contrast" }).click();
    await expect(shown).toHaveAttribute(
      "alt",
      /largest text and increased contrast/,
    );
  });

  for (const [width, height] of [
    [768, 1024],
    [1024, 768],
    [1348, 800],
    [1920, 1080],
  ]) {
    test(`the display settings and the phone fit at ${width} pixels`, async ({
      page,
    }) => {
      test.skip(isMobile(page), "the window is resized on a desktop");
      await page.setViewportSize({ width, height });
      await page.goto("/", { waitUntil: "networkidle" });
      const phone = page.locator(".try__phone");
      const controls = page.locator(".try__controls");
      await phone.evaluate((element) => {
        const { top, height } = element.getBoundingClientRect();
        const room = (window.innerHeight + 88 - height) / 2;
        window.scrollTo(0, top + window.scrollY - room);
      });
      await expect(phone).toBeInViewport({ ratio: 1 });
      await expect(controls).toBeInViewport({ ratio: 1 });
      const box = (await phone.boundingBox())!;
      const beside = (await controls.boundingBox())!;
      expect(beside.x + beside.width).toBeLessThan(box.x);
      expect(beside.y).toBeGreaterThan(box.y);
      expect(beside.y + beside.height).toBeLessThan(box.y + box.height);

      // The phone keeps its place and size with every setting.
      for (const contrast of [false, true]) {
        if (contrast) await page.getByRole("switch").click();
        for (const size of [
          "Large",
          "Extra large",
          "Very large",
          "Largest",
          "Standard",
        ]) {
          await page.getByRole("radio", { name: size, exact: true }).click();
          // A picture that arrives further up can round by a part of a pixel.
          const now = (await phone.boundingBox())!;
          for (const side of ["x", "y", "width", "height"] as const)
            expect(Math.abs(now[side] - box[side]), side).toBeLessThan(1);
        }
      }
    });
  }

  test("the display settings come right before the phone on a small screen", async ({
    page,
  }) => {
    test.skip(!isMobile(page), "wide screens show both side by side");
    await page.goto("/", { waitUntil: "networkidle" });
    const controls = (await page.locator(".try__controls").boundingBox())!;
    const phone = (await page.locator(".try__phone").boundingBox())!;
    const gap = phone.y - controls.y - controls.height;
    expect(gap).toBeGreaterThan(0);
    expect(gap).toBeLessThan(48);
  });

  test("the severity list selects a level", async ({ page }) => {
    await page.goto("/features/symptom-tracking", { waitUntil: "networkidle" });
    const list = page.getByRole("group", { name: "Severity of a symptom" });
    await list.getByRole("radio", { name: "Very severe" }).click();
    await expect(list.getByRole("radio", { checked: true })).toHaveCount(1);
    await expect(list.locator("[data-shown] img:visible")).toHaveAttribute(
      "src",
      /app-rate-5-/,
    );
    await expect(page.locator(".rate [role=status]")).toHaveText(
      "Very severe: Makes some daily activities extremely difficult or impossible",
    );
  });

  // One tab stop for the group, and the arrow keys move between the options.
  test("a group of choices works with the keyboard", async ({ page }) => {
    test.skip(isMobile(page), "phones have no arrow keys");
    await page.goto("/", { waitUntil: "networkidle" });
    const group = page.getByRole("group", {
      name: "What would you like to see first on Home?",
    });
    await group.getByRole("radio", { name: "Medications" }).focus();
    await page.keyboard.press("ArrowDown");
    await expect(group.getByRole("radio", { name: "Symptoms" })).toBeChecked();
    await expect(group.getByRole("radio", { checked: true })).toHaveCount(1);
    await page.keyboard.press("Tab");
    await expect(group.locator(":focus")).toHaveCount(0);
  });

  test("Home follows the focus that is chosen", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const group = page.getByRole("group", {
      name: "What would you like to see first on Home?",
    });
    const shown = page.locator(".lead-with [data-shown] img:visible");
    for (const name of ["Symptoms", "Movement", "Speech", "Medications"]) {
      await group.getByRole("radio", { name }).click();
      await expect(shown).toHaveAttribute(
        "alt",
        new RegExp(`with ${name} near the top`, "i"),
      );
    }
  });

  test("background motion can be paused and stays paused", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const footer = page.locator("footer");
    await footer
      .getByRole("button", { name: "Pause background motion" })
      .click();
    await page.reload();
    await expect(
      footer.getByRole("button", { name: "Play background motion" }),
    ).toBeVisible();
    // Without motion the plain pictures are shown.
    await page.waitForTimeout(500);
    await expect(page.locator("[data-live]")).toHaveCount(0);
  });
});

test("every phone stands upright", async ({ page }) => {
  for (const route of [
    "/",
    "/features/motion-coach",
    "/features/medication-reminders",
  ]) {
    await page.goto(route, { waitUntil: "networkidle" });
    // The front of a phone that leans is wider or narrower than its box.
    const phones = await page.locator(".phone").evaluateAll((all) =>
      all.map((phone) => {
        const box = phone.getBoundingClientRect();
        const face = phone
          .querySelector(".phone__face")!
          .getBoundingClientRect();
        return [
          face.x - box.x,
          face.width - box.width,
          face.height - box.height,
        ];
      }),
    );
    expect(phones.length, route).toBeGreaterThan(0);
    for (const difference of phones.flat())
      expect(Math.abs(difference), route).toBeLessThan(0.5);
  }
});

test.describe("the Motion Coach demonstration", () => {
  const phone = (page: Page) => page.locator(".coach__phone");
  const mode = (page: Page, name: "Live exercise" | "Exercise report") =>
    page.getByRole("radio", { name });
  /** The switch covers its own labels, so press them like a visitor does. */
  const choose = (page: Page, name: "Live exercise" | "Exercise report") =>
    page.locator(".mode label", { hasText: name }).click();
  const video = (page: Page, which: "exercise" | "comparison") =>
    page.locator(
      which === "exercise" ? ".stage__exercise video" : ".report__card video",
    );
  const isPaused = (page: Page, which: "exercise" | "comparison") =>
    video(page, which).evaluate((element: HTMLVideoElement) => element.paused);
  const play = { name: "Play the exercise" };
  const pause = { name: "Pause the exercise" };
  /** The step that belongs to what the phone shows. */
  const current = (page: Page) =>
    page.locator(".steps[data-shown] [aria-current]");

  /**
   * Replace playback with a clock. Browser builds without an H.264 decoder can
   * then run these tests too.
   */
  const stubPlayback = (page: Page) =>
    page.addInitScript(() => {
      const started = new WeakMap<object, number>();
      const held = new WeakMap<object, number>();
      const now = () => performance.now() / 1000;
      Object.defineProperties(HTMLMediaElement.prototype, {
        currentTime: {
          get() {
            const from = started.get(this);
            const base = held.get(this) ?? 0;
            return from === undefined ? base : base + now() - from;
          },
          set(value: number) {
            held.set(this, value);
          },
        },
        paused: {
          get() {
            return !started.has(this);
          },
        },
        play: {
          value() {
            if (!started.has(this)) started.set(this, now());
            this.dispatchEvent(new Event("playing"));
            return Promise.resolve();
          },
        },
        pause: {
          value() {
            if (!started.has(this)) return;
            held.set(this, this.currentTime);
            started.delete(this);
            this.dispatchEvent(new Event("pause"));
          },
        },
      });
    });
  test("is complete without JavaScript", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${baseURL}/`);
    await phone(page).scrollIntoViewIfNeeded();
    await expect(phone(page).locator("img:visible")).toHaveCount(1);
    // Nothing can switch the stage, so the steps of both are there to read.
    await expect(page.locator(".steps:visible")).toHaveCount(2);
    await expect(page.locator(".mode")).toBeHidden();
    await context.close();
  });

  test("plays in this browser", async ({ page }) => {
    await page.goto("/");
    const plays = await page.evaluate(
      () =>
        document
          .createElement("video")
          .canPlayType('video/mp4; codecs="avc1.64001f"') !== "",
    );
    test.skip(!plays, "this browser build has no H.264 decoder");
    await phone(page).scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", pause)).toBeVisible({
      timeout: 10_000,
    });
  });

  test("waits for a press when motion is reduced", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await phone(page).scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    expect(await isPaused(page, "exercise")).toBe(true);
    await expect(page.getByRole("button", play)).toBeVisible();
    // The step already agrees with the picture of the first repetition.
    await expect(current(page)).toContainText("Follow the movement");
  });

  test("shows one stage at a time on one phone that stays in place", async ({
    page,
  }) => {
    await stubPlayback(page);
    await page.goto("/", { waitUntil: "networkidle" });
    await page.locator(".mode").scrollIntoViewIfNeeded();
    await expect(phone(page)).toHaveCount(1);
    const section = page.locator("#motion-coach");
    const measure = async () => ({
      phone: await phone(page).boundingBox(),
      section: await section.boundingBox(),
      scroll: await page.evaluate(() => window.scrollY),
    });
    const before = await measure();
    const steps = section.getByRole("list");
    await expect(mode(page, "Live exercise")).toBeChecked();
    await expect(steps).toHaveCount(1);
    await expect(steps).toHaveAccessibleName("Steps of an exercise");

    await choose(page, "Exercise report");
    await expect(mode(page, "Exercise report")).toBeChecked();
    // The steps and the buttons of the other stage are gone after the fade.
    await expect(steps).toHaveCount(1);
    await expect(steps).toHaveAccessibleName("Parts of the report");
    await expect(page.getByRole("button", { name: "Finish" })).toHaveCount(0);
    await expect(phone(page).locator(".report img:visible")).toHaveAttribute(
      "alt",
      /^Exercise report for arm raises: 5 repetitions/,
    );
    expect(await measure()).toEqual(before);

    await choose(page, "Live exercise");
    await expect(steps).toHaveCount(1);
    await expect(steps).toHaveAccessibleName("Steps of an exercise");
    expect(await measure()).toEqual(before);
  });

  test("the switch works with the arrow keys", async ({ page }) => {
    test.skip(isMobile(page), "phones have no arrow keys");
    await page.goto("/features/motion-coach", { waitUntil: "networkidle" });
    await mode(page, "Live exercise").focus();
    await page.keyboard.press("ArrowRight");
    await expect(mode(page, "Exercise report")).toBeChecked();
    await expect(page.locator(".mode label").last()).not.toHaveCSS(
      "outline-style",
      "none",
    );
  });

  test("the steps follow the recording", async ({ page }) => {
    await stubPlayback(page);
    await page.goto("/features/motion-coach", { waitUntil: "networkidle" });
    await phone(page).scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", pause)).toBeVisible();
    const { steps } = session.exercise;
    for (const [index, name] of [
      "Follow the movement",
      "See how far you’re moving",
      "Keep count of repetitions",
      "Finish your exercise",
    ].entries()) {
      await video(page, "exercise").evaluate(
        (element: HTMLVideoElement, second) => {
          element.currentTime = second;
        },
        steps[index],
      );
      await expect(current(page)).toContainText(name);
    }
  });

  test("a step beside the phone plays its part", async ({ page }) => {
    test.skip(isMobile(page), "the steps are text on a small screen");
    await stubPlayback(page);
    await page.goto("/features/motion-coach", { waitUntil: "networkidle" });
    await page.getByRole("button", pause).click();
    await page.locator(".steps[data-shown] li").last().scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    await page
      .getByRole("button", { name: /^Keep count of repetitions/ })
      .click();
    await expect(current(page)).toContainText("Keep count of repetitions");
    expect(await isPaused(page, "exercise")).toBe(false);
    expect(
      await video(page, "exercise").evaluate(
        (element: HTMLVideoElement) => element.currentTime,
      ),
    ).toBeGreaterThanOrEqual(session.exercise.steps[2]);
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
  });

  test("the app’s Finish button opens the report", async ({ page }) => {
    await stubPlayback(page);
    await page.goto("/features/motion-coach", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Finish the exercise" }).click();
    await expect(mode(page, "Exercise report")).toBeChecked();
    // The button is gone, so the keyboard continues from the switch.
    await expect(mode(page, "Exercise report")).toBeFocused();
    await expect(
      page.getByRole("region", { name: "Exercise report" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Practice again" }).click();
    await expect(mode(page, "Live exercise")).toBeFocused();
    await expect(page.getByRole("button", pause)).toBeVisible();
    await expect(current(page)).toContainText("Follow the movement");
  });

  test("a stage that is not shown stops and keeps its place", async ({
    page,
  }) => {
    await stubPlayback(page);
    await page.goto("/features/motion-coach", { waitUntil: "networkidle" });
    await phone(page).scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", pause)).toBeVisible();
    const at = () =>
      video(page, "exercise").evaluate(
        (element: HTMLVideoElement) => element.currentTime,
      );
    await choose(page, "Exercise report");
    await expect.poll(() => isPaused(page, "exercise")).toBe(true);
    const before = await at();
    expect(before).toBeGreaterThan(session.exercise.start);
    await page.waitForTimeout(400);
    expect(await at()).toBe(before);
    await choose(page, "Live exercise");
    await expect.poll(() => isPaused(page, "exercise")).toBe(false);
    expect(await at()).toBeGreaterThanOrEqual(before);
  });

  test("the app’s buttons play the comparison", async ({ page }) => {
    await stubPlayback(page);
    await page.goto("/features/motion-coach", { waitUntil: "networkidle" });
    await choose(page, "Exercise report");
    const at = () =>
      video(page, "comparison").evaluate(
        (element: HTMLVideoElement) => element.currentTime,
      );
    const { starts } = session.report;
    await page.getByRole("button", { name: "Play the comparison" }).click();
    expect(await isPaused(page, "comparison")).toBe(false);
    await page
      .getByRole("button", { name: "Play the next repetition" })
      .click();
    expect(await at()).toBeGreaterThanOrEqual(starts[1]);
    await page
      .getByRole("button", { name: "Play the previous repetition" })
      .click();
    expect(await at()).toBeLessThan(starts[1]);
    await page.getByRole("button", { name: "Pause the comparison" }).click();
    expect(await isPaused(page, "comparison")).toBe(true);
  });

  test("the steps lead through the report", async ({ page }) => {
    await stubPlayback(page);
    await page.goto("/features/motion-coach", { waitUntil: "networkidle" });
    await choose(page, "Exercise report");
    const report = page.getByRole("region", { name: "Exercise report" });
    const top = () => report.evaluate((element) => element.scrollTop);
    expect(await top()).toBe(0);
    await expect(current(page)).toContainText("Session overview");

    const score = page.getByRole("button", { name: /^Match score/ });
    if (isMobile(page)) {
      // The steps are below the phone there, and they are text. A finger
      // scrolls the report, without a press before it.
      await expect(score).toHaveCount(0);
      await expect(report).toHaveCSS("overflow-y", "auto");
      await report.evaluate((element) => {
        element.scrollTop = element.scrollHeight;
      });
      await expect(current(page)).toContainText("Match score");
      return;
    }
    await score.scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    await page.getByRole("button", { name: /^Video comparison/ }).click();
    // The comparison starts to play when it has scrolled into view.
    await expect.poll(() => isPaused(page, "comparison")).toBe(false);
    expect(await top()).toBeGreaterThan(200);
    await score.click();
    await expect.poll(top).toBeGreaterThan(1200);
    await expect(current(page)).toContainText("Match score");
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
  });

  test("keeps the frame when paused", async ({ page }) => {
    await stubPlayback(page);
    await page.goto("/features/motion-coach");
    await phone(page).scrollIntoViewIfNeeded();
    await page.getByRole("button", pause).click();
    await expect(page.getByRole("button", play)).toBeVisible();
    await expect(video(page, "exercise")).toHaveCSS("opacity", "1");
  });

  test("a press on the picture pauses it", async ({ page }) => {
    await stubPlayback(page);
    await page.goto("/", { waitUntil: "networkidle" });
    await phone(page).scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", pause)).toBeVisible();
    await page
      .locator(".stage__exercise")
      .click({ position: { x: 120, y: 160 } });
    await expect(page.getByRole("button", play)).toBeVisible();
  });

  test("a small screen fits the switch and the whole phone", async ({
    page,
  }) => {
    test.skip(!isMobile(page), "wide screens have room for the text beside it");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/features/motion-coach", { waitUntil: "networkidle" });
    await page.locator(".mode").evaluate((element) => {
      const { top } = element.getBoundingClientRect();
      window.scrollTo(0, top + window.scrollY - 84);
    });
    await expect(page.locator(".mode")).toBeInViewport({ ratio: 1 });
    await expect(phone(page)).toBeInViewport({ ratio: 1 });
  });

  test("a phone downloads the recording only after a scroll", async ({
    page,
  }) => {
    test.skip(!isMobile(page), "a wide screen shows the whole phone at once");
    await page.setViewportSize({ width: 390, height: 844 });
    // A browser asks for one file in several parts.
    const clips = new Set<string>();
    page.on("request", (request) => {
      if (request.url().endsWith(".mp4")) clips.add(request.url());
    });
    await page.goto("/features/motion-coach", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    expect([...clips]).toEqual([]);
    await phone(page).scrollIntoViewIfNeeded();
    await expect.poll(() => clips.size).toBe(1);
  });

  test("stops when motion is turned off while it plays", async ({ page }) => {
    await stubPlayback(page);
    await page.goto("/");
    await phone(page).scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", pause)).toBeVisible();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.getByRole("button", play)).toBeVisible();
  });

  test("stops off screen and continues in view", async ({ page }) => {
    await stubPlayback(page);
    await page.goto("/");
    await phone(page).scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", pause)).toBeVisible();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(page.getByRole("button", play)).toBeAttached();
    await phone(page).scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", pause)).toBeVisible();
  });
});

test("names of choices fit their buttons with large text", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/", "/features/motion-coach"]) {
    await page.goto(route, { waitUntil: "networkidle" });
    for (const size of ["150%", "200%"]) {
      await page.evaluate((fontSize) => {
        document.documentElement.style.fontSize = fontSize;
      }, size);
      const wide = await page
        .locator(".segments label:visible, .mode label:visible")
        .evaluateAll((all) =>
          all
            .filter((button) => button.scrollWidth > button.clientWidth + 1)
            .map((button) => button.textContent),
        );
      expect(wide, `${route} at ${size}`).toEqual([]);
    }
  }
});

test("the whole page is there with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  const running = await page.evaluate(
    () =>
      document
        .getAnimations()
        .filter((animation) => animation.playState === "running").length,
  );
  expect(running).toBe(0);
  // Pictures that take turns are transparent until they are chosen.
  const faded = await page.$$eval("h1, h2, h3, main p, main img", (elements) =>
    elements
      .filter((element) => !element.closest(".layer"))
      .filter(
        (element) =>
          element.checkVisibility({ visibilityProperty: true }) &&
          !element.checkVisibility({ opacityProperty: true }),
      )
      .map((element) => element.outerHTML.slice(0, 80)),
  );
  expect(faded).toEqual([]);
});

test("the page scrolls only when the visitor scrolls", async ({ page }) => {
  test.skip(isMobile(page), "wheel input needs a desktop browser");
  await page.goto("/", { waitUntil: "networkidle" });
  await page.mouse.move(400, 400);
  await page.mouse.wheel(0, 1730);
  await page.waitForTimeout(700);
  const rested = await page.evaluate(() => window.scrollY);
  expect(rested).toBeGreaterThan(400);
  await page.waitForTimeout(1200);
  expect(await page.evaluate(() => window.scrollY)).toBe(rested);
});

test("legal pages render markdown with working links", async ({
  page,
  request,
}) => {
  for (const route of ["/privacy", "/privacy/washington", "/terms"]) {
    await page.goto(route);
    await expect(page.locator(".prose h2").first()).toBeVisible();
    expect(await page.locator(".prose script").count()).toBe(0);
    const links = await page.$$eval("main a[href]", (anchors) =>
      anchors.map((anchor) => anchor.getAttribute("href")!),
    );
    expect(
      links.filter((href) => !/^(https?:|mailto:|\/|#)/i.test(href)),
    ).toEqual([]);
    for (const href of new Set(links)) {
      if (href.startsWith("/"))
        expect((await request.get(href)).status(), href).toBe(200);
      if (href.startsWith("#"))
        expect(
          await page.locator(`[id="${href.slice(1)}"]`).count(),
          `${route}${href}`,
        ).toBe(1);
    }
  }
});

test("the contents of a policy mark the section being read", async ({
  page,
}) => {
  await page.goto("/privacy", { waitUntil: "networkidle" });
  const current = () =>
    page.locator(".legal li a[aria-current]").first().getAttribute("href");
  const headings = page.locator(".prose--legal h2");
  const ids = await headings.evaluateAll((all) => all.map(({ id }) => id));

  // A link marks its own section, also when that section is short.
  for (const id of [ids[1], ids[4], ids.at(-2), ids.at(-1)]) {
    await page.evaluate((target) => (location.hash = target!), id);
    await expect.poll(current).toBe(`#${id}`);
  }

  // Slow scrolling marks a section once its heading is below the header.
  await headings.nth(3).evaluate((heading) => {
    const { top } = heading.getBoundingClientRect();
    window.scrollTo(0, top + window.scrollY - 320);
  });
  await expect.poll(current).toBe(`#${ids[2]}`);
  for (let step = 0; step < 32; step += 1)
    await page.evaluate(() => {
      window.scrollBy(0, 8);
      return new Promise(requestAnimationFrame);
    });
  await expect.poll(current).toBe(`#${ids[3]}`);
});

test("security headers are present", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  const csp = headers["content-security-policy"];

  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("media-src 'self'");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).toContain("object-src 'none'");
  // The launch list posts here. An injected form must not reach another site.
  expect(csp).toContain("form-action 'self'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["permissions-policy"]).toContain("camera=()");
  expect(headers["permissions-policy"]).toContain("microphone=()");
  expect(headers["cross-origin-opener-policy"]).toBe("same-origin");
  expect(headers["cross-origin-resource-policy"]).toBe("same-origin");
  expect(headers["x-permitted-cross-domain-policies"]).toBe("none");
  expect(headers["strict-transport-security"]).toContain("includeSubDomains");
  expect(headers["x-powered-by"]).toBeUndefined();
});

// Share cards and favicons are fetched by other origins, so they need a
// different resource policy from the rest of the site.
test("brand images can be embedded and cached", async ({ request }) => {
  const response = await request.get(icons.large);
  expect(response.status()).toBe(200);
  expect(response.headers()["cross-origin-resource-policy"]).toBe(
    "cross-origin",
  );
  expect(response.headers()["cache-control"]).toContain("immutable");
});

test("the image optimizer is off", async ({ request }) => {
  const response = await request.get(
    `/_next/image?url=${encodeURIComponent(icons.large)}&w=640&q=75`,
  );
  expect(response.status()).toBe(404);
});
