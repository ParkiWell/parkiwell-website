import { expect, test, type Page } from "@playwright/test";
import { screens } from "../src/content/screens";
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
          .filter((element) => element.getBoundingClientRect().height < 44)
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
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    const root = page.locator("html");
    await expect(root).toHaveAttribute("data-theme", "dark");
    await page.getByRole("button", { name: "Use light appearance" }).click();
    await expect(root).toHaveAttribute("data-theme", "light");
    await page.reload();
    await expect(root).toHaveAttribute("data-theme", "light");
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
              "background: var(--bg); color: var(--ink); transition: none";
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
          expect(Math.min(...section.page), section.name).toBeGreaterThan(200);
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

  test("the menu stays closed when a page is opened again", async ({ page, baseURL }) => {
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

  test("a section link works every time", async ({ page }) => {
    test.skip(isMobile(page), "the menu uses the same links");
    await page.goto("/#get", { waitUntil: "networkidle" });
    const link = page
      .locator("header")
      .getByRole("link", { name: "Join the launch list" });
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

  test("the header is readable over every section", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.goto("/");
    const header = page.locator(".site-header");
    const scrollTo = (selector: string) =>
      page.evaluate((target) => {
        const section = document.querySelector(target)!;
        window.scrollTo({
          top: section.getBoundingClientRect().top + window.scrollY + 4,
          behavior: "instant",
        });
      }, selector);
    // The text color, and the page color that the header's glass is mixed from.
    const colors = () =>
      header.evaluate((element) => {
        const probe = document.createElement("i");
        probe.style.cssText =
          "background: var(--bg); color: var(--ink); transition: none";
        element.append(probe);
        const { backgroundColor, color } = getComputedStyle(probe);
        probe.remove();
        return [color, backgroundColor].map((value) =>
          value
            .match(/[\d.]+/g)!
            .slice(0, 3)
            .map(Number),
        );
      });

    for (const [selector, scope] of [
      [".today", /^site-header\s*$/],
      ["#motion-coach", /sky/],
      [".closing", /cobalt/],
    ] as const) {
      await scrollTo(selector);
      await expect(header).toHaveClass(scope);
      const [text, background] = await colors();
      expect(contrast(text, background), selector).toBeGreaterThan(7);
    }

    // The section behind the header is found again when the window changes.
    const { width, height } = page.viewportSize()!;
    await page.setViewportSize({ width, height: Math.round(height * 0.6) });
    await scrollTo("#motion-coach");
    await expect(header).toHaveClass(/sky/);
  });
});

test.describe("the phone in the hero", () => {
  const button = (page: Page, name: string) =>
    page.locator(".hero__phone").getByRole("button", { name, exact: true });

  test("records a dose and takes it back", async ({ page }) => {
    await page.goto("/");
    await button(page, "Mark as taken").click();
    await expect(page.locator(".hero__phone [role=status]")).toHaveText(
      "Home, dose recorded",
    );
    // The other tabs know about it as well.
    await button(page, "Health").click();
    await expect(button(page, "Mark as taken")).toHaveCount(0);
    await button(page, "Home").click();
    await button(page, "Undo").click();
    await expect(button(page, "Mark as taken")).toBeVisible();
  });

  test("works with the keyboard", async ({ page }) => {
    test.skip(isMobile(page), "phones have no Tab key");
    await page.goto("/");
    await button(page, "Log a symptom").focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".hero__phone [role=status]")).toHaveText(
      "Log a symptom",
    );
    // Focus stays on the phone, so Tab goes to the new screen's buttons.
    await page.keyboard.press("Tab");
    await expect(button(page, "Back")).toBeFocused();
  });

  test("turns when it is dragged, without pressing a button", async ({
    page,
  }) => {
    test.skip(isMobile(page), "dragging is tested with a mouse");
    await page.goto("/");
    await page.waitForTimeout(1800);
    const body = page.locator(".hero__phone .phone__body");
    const turn = () =>
      body.evaluate((element) =>
        Number(/rotateY\((-?[\d.]+)/.exec(element.style.transform)![1]),
      );
    const target = (await button(page, "Mark as taken").boundingBox())!;
    const x = target.x + target.width / 2;
    const y = target.y + target.height / 2;
    await page.mouse.move(x, y);
    const before = await turn();
    await page.mouse.down();
    await page.mouse.move(x + 120, y, { steps: 8 });
    await expect.poll(turn).toBeGreaterThan(before + 15);
    await page.mouse.move(x, y, { steps: 8 });
    await page.mouse.up();
    await expect(button(page, "Mark as taken")).toHaveCount(1);
  });

  test("links to screens that exist", () => {
    for (const [name, screen] of Object.entries(screens))
      for (const spot of screen.spots)
        expect(Object.keys(screens), `${name}: ${spot.label}`).toContain(
          spot.to,
        );
  });
});

test.describe("controls that visitors can try", () => {
  test("text size and contrast change the phone", async ({ page }) => {
    await page.goto("/");
    const shown = page.locator(".try__phone [data-shown] img:visible");
    await expect(shown).toHaveAttribute("alt", /standard text\./);
    await page.getByRole("slider", { name: "Text size" }).press("End");
    await expect(shown).toHaveAttribute("alt", /largest text\./);
    await page.getByRole("switch", { name: "Increased contrast" }).click();
    await expect(shown).toHaveAttribute(
      "alt",
      /largest text and increased contrast/,
    );
  });

  test("the severity list selects a level", async ({ page }) => {
    await page.goto("/");
    const list = page.getByRole("group", { name: "Severity of a symptom" });
    await list.getByRole("button", { name: "Very severe" }).click();
    await expect(list.locator("[data-shown] img:visible")).toHaveAttribute(
      "alt",
      /very severe selected/,
    );
  });

  test("background motion can be paused and stays paused", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Pause background motion" }).click();
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Play background motion" }),
    ).toBeVisible();
    // Without motion the plain pictures are shown.
    await page.waitForTimeout(500);
    await expect(page.locator("[data-live]")).toHaveCount(0);
  });
});

test.describe("the Motion Coach demonstration", () => {
  const stage = ".stage__phone";

  test("is a complete picture before it plays", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${baseURL}/`);
    await page.locator(stage).scrollIntoViewIfNeeded();
    await expect(page.locator(`${stage} img:visible`)).toHaveCount(1);
    await context.close();
  });

  test("waits for a click when motion is reduced", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.locator(stage).scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    expect(
      await page
        .locator(`${stage} video`)
        .evaluate((video: HTMLVideoElement) => video.paused),
    ).toBe(true);
    await expect(
      page.getByRole("button", { name: "Play the exercise" }),
    ).toBeVisible();
  });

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
  const play = { name: "Play the exercise" };
  const pause = { name: "Pause the exercise" };

  test("plays in this browser", async ({ page }) => {
    await page.goto("/");
    const plays = await page.evaluate(
      () =>
        document
          .createElement("video")
          .canPlayType('video/mp4; codecs="avc1.64001f"') !== "",
    );
    test.skip(!plays, "this browser build has no H.264 decoder");
    await page.locator(stage).scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", pause)).toBeVisible({
      timeout: 10_000,
    });
  });

  test("keeps the frame when paused", async ({ page }) => {
    await stubPlayback(page);
    await page.goto("/");
    await page.locator(stage).scrollIntoViewIfNeeded();
    await page.getByRole("button", pause).click();
    await expect(page.getByRole("button", play)).toBeVisible();
    await expect(page.locator(`${stage} video`)).toHaveCSS("opacity", "1");

    // Someone who paused the first clip doesn't want the next one to start.
    const bend = page.getByRole("button", { name: "Elbow bends" });
    await bend.click();
    await expect(bend).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(500);
    await expect(page.getByRole("button", play)).toBeVisible();
    await expect(page.locator(`${stage} video`)).toHaveCSS("opacity", "0");
  });

  test("shows the report on the same phone", async ({ page }) => {
    await stubPlayback(page);
    await page.goto("/");
    await expect(page.locator(stage)).toHaveCount(1);
    await page
      .getByRole("button", { name: "When you finish" })
      .filter({ visible: true })
      .first()
      .click();
    const shown = page.locator(`${stage} [data-shown] img:visible`);
    await expect(shown).toHaveAttribute("alt", /exercise report/);
    await page.getByRole("button", { name: "Details" }).click();
    await expect(shown).toHaveAttribute("alt", /end of the report/);
    expect(
      await page
        .locator(`${stage} video`)
        .evaluate((video: HTMLVideoElement) => video.paused),
    ).toBe(true);
  });

  test("stops off screen and continues in view", async ({ page }) => {
    await stubPlayback(page);
    await page.goto("/");
    await page.locator(stage).scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", pause)).toBeVisible();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(page.locator(".stage__play")).toHaveAccessibleName(play.name);
    await page.locator(stage).scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", pause)).toBeVisible();
  });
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
  const faded = await page.$$eval("h1, h2, h3, main p, main img", (elements) =>
    elements
      .filter((element) => element.checkVisibility())
      .filter((element) => getComputedStyle(element).opacity === "0")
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
