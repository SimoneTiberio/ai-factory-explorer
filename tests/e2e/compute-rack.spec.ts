import { expect, test } from "@playwright/test";

for (const theme of ["dark", "light"] as const) {
  test(`explores the exploded compute rack in ${theme} mode`, async ({
    page,
  }, testInfo) => {
    await page.emulateMedia({
      colorScheme: theme,
      reducedMotion: theme === "dark" ? "reduce" : "no-preference",
    });
    await page.setViewportSize(
      theme === "dark"
        ? { width: 1280, height: 720 }
        : { width: 1920, height: 1080 },
    );
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Factory layers" })
      .getByRole("button", { name: "Compute", exact: true })
      .click();

    const callouts = page.getByRole("group", { name: "Compute scene labels" });
    await expect(callouts.getByRole("button")).toHaveCount(5);
    await expect(callouts.getByRole("button")).toHaveText([
      "Server management",
      "GPU",
      "Power distribution",
      "GPU interconnects",
      "Liquid cooling",
    ]);
    for (const button of await callouts.getByRole("button").all())
      await expect(button).toBeInViewport({ ratio: 1 });

    const guide = page.getByRole("button", { name: "Layer guide" });
    await guide.click();
    const computeLesson = page.getByRole("dialog", {
      name: "Compute",
      exact: true,
    });
    await computeLesson
      .getByRole("button", { name: "CPU servers", exact: true })
      .click();
    await expect(
      page.getByRole("dialog", { name: "CPU servers", exact: true }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(guide).toBeFocused();

    const rackCrumb = page
      .getByRole("navigation", { name: "Breadcrumb" })
      .getByRole("button", { name: "Compute" });
    const tray = page.getByRole("list", {
      name: "GB200 compute tray components",
    });
    const gpu = callouts.getByRole("button", { name: /^GPU — GPU servers$/ });
    await gpu.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("heading", { name: "GPU servers", exact: true }),
    ).toBeVisible();
    await expect(tray.getByRole("listitem")).toHaveCount(8);
    for (const label of await tray.getByRole("listitem").all()) {
      await expect(label).toBeVisible();
      await expect(label).toBeInViewport({ ratio: 1 });
    }
    await expect
      .poll(async () => {
        const topRow = await tray
          .getByRole("listitem")
          .evaluateAll((labels) =>
            labels
              .slice(0, 4)
              .map((label) => label.getBoundingClientRect().top),
          );
        return Math.max(...topRow) - Math.min(...topRow);
      })
      .toBeLessThan(3);
    await page.getByRole("button", { name: "GPU lesson", exact: true }).click();
    await expect(
      page.getByRole("dialog", { name: "GPU servers" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tray).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("gpu-tray.png") });
    await rackCrumb.click();
    await expect(tray).toHaveCount(0);

    const power = callouts.getByRole("button", { name: /^Power distribution/ });
    await power.click();
    await expect(
      page.getByRole("heading", { name: "Rack power distribution" }),
    ).toBeVisible();

    await page.keyboard.press("Escape");
    const cooling = callouts.getByRole("button", { name: /^Liquid cooling/ });
    if (theme === "dark") {
      const canvas = page.getByTestId("stage").locator("canvas");
      await canvas.click({ position: { x: 350, y: 213 } });
      await expect(
        page.getByRole("heading", { name: "GPU servers", exact: true }),
      ).toBeVisible();
      await expect(tray).toBeVisible();
      await rackCrumb.click();
      await canvas.click({ position: { x: 760, y: 225 } });
      await expect(
        page.getByRole("dialog", { name: "Rack liquid cooling" }),
      ).toBeVisible();
      await page.keyboard.press("Escape");
    }
    await cooling.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("heading", { name: "Rack liquid cooling" }),
    ).toBeVisible();

    await page.keyboard.press("Escape");
    await page.screenshot({ path: testInfo.outputPath("compute-rack.png") });
  });
}
