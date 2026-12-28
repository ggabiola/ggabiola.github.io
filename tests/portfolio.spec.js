const { test, expect } = require("@playwright/test");

const DESKTOP = { width: 1280, height: 900 };
const MOBILE = { width: 390, height: 844 };
const GUTTER = 16;

// Keep the suite independent of Google Fonts and the image host.
test.beforeEach(async ({ page, baseURL }) => {
  await page.route(
    (url) => url.origin !== new URL(baseURL).origin,
    (route) => route.abort(),
  );
});

async function open(page, { viewport = DESKTOP, theme = "dark" } = {}) {
  await page.setViewportSize(viewport);
  await page.addInitScript(
    (value) => localStorage.setItem("theme", value),
    theme,
  );
  await page.goto("/");
}

/** WCAG contrast of an element's text against the navbar over the page. */
function navbarContrast(page, selector) {
  return page.evaluate((target) => {
    const parse = (color) => {
      const [r, g, b, a = 1] = color.match(/[\d.]+/g).map(Number);
      return { rgb: [r, g, b], a };
    };
    const luminance = (rgb) => {
      const [r, g, b] = rgb.map((value) => {
        const c = value / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const style = (query) => getComputedStyle(document.querySelector(query));
    const bar = parse(style(".navbar").backgroundColor);
    const body = parse(style("body").backgroundColor);
    const background = bar.rgb.map(
      (value, i) => value * bar.a + body.rgb[i] * (1 - bar.a),
    );
    const [light, dark] = [
      luminance(parse(style(target).color).rgb),
      luminance(background),
    ].sort((a, b) => b - a);
    return (light + 0.05) / (dark + 0.05);
  }, selector);
}

for (const theme of ["light", "dark"]) {
  test(`navbar text is readable in the ${theme} theme`, async ({ page }) => {
    await open(page, { theme });
    for (const selector of [".nav-logo", '.nav-link[data-section="about"]']) {
      // The navbar background fades in when the theme is applied.
      await expect
        .poll(() => navbarContrast(page, selector))
        .toBeGreaterThanOrEqual(4.5);
    }
  });
}

test("open mobile menu covers the page below the navbar", async ({ page }) => {
  await open(page, { viewport: MOBILE });
  await page.locator("#nav-toggle").click();
  const menu = page.locator("#nav-menu");
  await expect
    .poll(async () => {
      const box = await menu.boundingBox();
      return { x: box.x, bottom: box.y + box.height, width: box.width };
    })
    .toEqual({ x: 0, bottom: MOBILE.height, width: MOBILE.width });
});

test("closed mobile menu is hidden and Escape closes it", async ({ page }) => {
  await open(page, { viewport: MOBILE });
  const toggle = page.locator("#nav-toggle");
  const link = page.locator('.nav-link[data-section="about"]');
  await expect(link).toBeHidden();

  await toggle.click();
  await expect(link).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");

  await link.focus();
  await page.keyboard.press("Escape");
  await expect(link).toBeHidden();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
});

test("content keeps a gutter on small screens", async ({ page }) => {
  await open(page, { viewport: MOBILE });
  for (const selector of ["#hero-title", ".contact-form", ".skills-grid"]) {
    const box = await page.locator(selector).boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(GUTTER);
    expect(box.x + box.width).toBeLessThanOrEqual(MOBILE.width - GUTTER);
  }
});

for (const [name, viewport] of Object.entries({ DESKTOP, MOBILE })) {
  test(`section titles clear the navbar (${name})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, { viewport });
    await page.goto("/#skills");
    const navbar = await page.locator("#navbar").boundingBox();
    // The section has arrived once its top edge is level with the navbar.
    await expect
      .poll(async () => (await page.locator("#skills").boundingBox()).y)
      .toBeLessThanOrEqual(navbar.height + 1);
    await page.waitForTimeout(300);
    const title = await page.locator("#skills-title").boundingBox();
    expect(title.y).toBeGreaterThanOrEqual(navbar.height);
  });
}

test("hero code sample renders one line per row", async ({ page }) => {
  await open(page);
  const { overflow, heights, lineHeight } = await page
    .locator(".code-preview")
    .evaluate((el) => ({
      overflow: el.scrollWidth - el.clientWidth,
      heights: [...el.querySelectorAll(".code-line")].map(
        (line) => line.offsetHeight,
      ),
      lineHeight: parseFloat(getComputedStyle(el).lineHeight),
    }));
  expect(overflow).toBe(0);
  for (const height of heights) {
    expect(height).toBeLessThan(lineHeight * 1.5);
  }
});

test("social link text fits its box", async ({ page }) => {
  await open(page);
  const overflows = await page
    .locator(".social-link")
    .evaluateAll((links) => links.map((el) => el.scrollWidth - el.clientWidth));
  expect(overflows).toEqual([0, 0, 0]);
});

test("keyboard focus uses the brand outline", async ({ page }) => {
  await open(page);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const logo = page.locator(".nav-logo");
  await expect(logo).toBeFocused();
  await expect(logo).toHaveCSS("outline-style", "solid");
  await expect(logo).toHaveCSS("outline-width", "2px");
});

test("reduced motion shows content without scrolling effects", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  await expect(page.locator(".contact-form")).toHaveCSS("opacity", "1");
});

test("contact form prepares an email and keeps the message", async ({
  page,
}) => {
  await open(page);
  await page.getByLabel("Name").fill("Ana & Ben");
  await page.getByLabel("Email", { exact: true }).fill("ana@example.com");
  await page.getByLabel("Subject").fill("Hello? #1");
  await page.getByLabel("Message").fill("First line\nSecond & last");
  await page.locator('#contact-form button[type="submit"]').click();

  const status = page.locator("#form-status");
  await expect(status).toContainText("email app");
  await expect(status).not.toContainText("has been sent");

  const url = new URL(await status.locator("a").getAttribute("href"));
  expect(url.protocol).toBe("mailto:");
  expect(url.pathname).toBe(await page.locator("#contact-email").innerText());
  const query = Object.fromEntries(
    url.search
      .slice(1)
      .split("&")
      .map((pair) => pair.split("=").map(decodeURIComponent)),
  );
  expect(query).toEqual({
    subject: "Hello? #1",
    body: "First line\r\nSecond & last\r\n\r\nAna & Ben\r\nana@example.com",
  });
  await expect(page.getByLabel("Message")).toHaveValue(
    "First line\nSecond & last",
  );
});

test("contact form errors name the field and are announced with it", async ({
  page,
}) => {
  await open(page);
  await page.locator('#contact-form button[type="submit"]').click();
  for (const label of ["Name", "Email", "Subject", "Message"]) {
    const field = page.getByLabel(label, { exact: true });
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription(`${label} is required.`);
  }
  await expect(page.locator("#form-status a")).toHaveCount(0);
});

test("page has no placeholder links", async ({ page }) => {
  await open(page);
  await expect(page.locator(".project-card")).toHaveCount(6);
  await expect(page.locator('main a[href="#"]')).toHaveCount(0);

  await page.locator(".view-btn").first().click();
  await expect(page.locator(".modal")).toBeVisible();
  await expect(page.locator('.modal a[href="#"]')).toHaveCount(0);
});

test("social links are labelled and open the right profiles", async ({
  page,
}) => {
  await open(page);
  const profiles = {
    GitHub: "https://github.com/ggabiola",
    Twitter: "https://x.com/gbgabiola",
    LinkedIn: "https://linkedin.com/in/gbgabiola",
  };
  for (const [name, url] of Object.entries(profiles)) {
    await expect(
      page.locator(".socials").getByRole("link", { name, exact: true }),
    ).toHaveAttribute("href", url);
  }
});

for (const close of ["Escape", "button"]) {
  test(`project dialog manages focus when closed by ${close}`, async ({
    page,
  }) => {
    await open(page);
    const trigger = page.locator(".view-btn").nth(1);
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "FinanceMate" });
    const closeButton = dialog.getByRole("button", { name: "Close modal" });
    await expect(closeButton).toBeFocused();

    // Nothing behind the dialog can take focus.
    await page.locator("#theme-toggle").evaluate((el) => el.focus());
    await expect(page.locator("#theme-toggle")).not.toBeFocused();

    if (close === "Escape") await page.keyboard.press("Escape");
    else await closeButton.click();
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
}
