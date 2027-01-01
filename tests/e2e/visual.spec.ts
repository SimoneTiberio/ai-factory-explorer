import { expect, test } from "@playwright/test";

for (const theme of ["dark", "light"] as const) {
  test(`renders the factory and datacenter in ${theme} mode`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize(
      theme === "dark"
        ? { width: 1366, height: 768 }
        : { width: 1920, height: 1080 },
    );
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.goto("/");
    const canvas = page.getByTestId("stage").locator("canvas");
    await expect(canvas).toBeVisible();
    await expect
      .poll(() =>
        canvas.evaluate((element: HTMLCanvasElement) =>
          Boolean(element.getContext("webgl2")),
        ),
      )
      .toBe(true);
    const annotation = page
      .locator(".layer-annotations span")
      .filter({ hasText: /^Datacenter$/ });
    await expect(annotation).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("factory.png") });

    if (theme === "dark") {
      const overviewCanvas = (await canvas.boundingBox())!;
      await canvas.click({
        position: {
          x: overviewCanvas.width * 0.5,
          y: overviewCanvas.height * 0.82,
        },
      });
      await expect(
        page.getByRole("heading", { name: "Datacenter", exact: true }),
      ).toBeVisible();
      const rackLabel = page
        .getByRole("group", { name: "Datacenter scene labels" })
        .getByRole("button", { name: "Server racks" });
      await expect
        .poll(() =>
          rackLabel.evaluate((label) =>
            label.parentElement?.style.getPropertyValue("--callout-y"),
          ),
        )
        .not.toBe("");
      await expect
        .poll(async () => (await canvas.boundingBox())?.width)
        .toBeGreaterThan(1100);
      const detailCanvas = (await canvas.boundingBox())!;
      await canvas.click({
        position: {
          x: detailCanvas.width * 0.51,
          y: detailCanvas.height * 0.48,
        },
      });
      await expect(
        page.getByRole("heading", { name: "Server racks", exact: true }),
      ).toBeVisible();
      await page.getByRole("button", { name: "Close explanation" }).click();
    } else {
      await page
        .getByRole("navigation", { name: "Factory layers" })
        .getByRole("button", { name: "Datacenter", exact: true })
        .click();
    }
    const callouts = page.getByRole("group", {
      name: "Datacenter scene labels",
    });
    const legend = page.getByRole("list", { name: "Datacenter route colors" });
    await expect(legend.getByRole("listitem")).toHaveText([
      "Power",
      "Coolant",
      "Fiber",
    ]);
    const labels = callouts.getByRole("button");
    await expect(labels).toHaveCount(8);
    for (const label of await labels.all())
      await expect(label).toBeInViewport();
    const power = callouts.getByRole("button", { name: /^Power supply/ });
    await power.click();
    const card = page.getByRole("dialog", {
      name: "Electrical supply and distribution",
    });
    await expect(card).toBeVisible();
    await expect(
      card.getByRole("region", { name: "Lesson content" }),
    ).toHaveAttribute("tabindex", "0");
    await expect(
      card
        .getByRole("complementary", { name: "Explore more" })
        .getByRole("heading", { name: "Related topics" }),
    ).toBeVisible();
    await expect(card.getByRole("button", { name: "Read more" })).toHaveCount(
      0,
    );
    const viewport = page.viewportSize()!;
    const size = (await card.boundingBox())!;
    expect(size.width / viewport.width).toBeCloseTo(0.8, 2);
    expect(size.height / viewport.height).toBeCloseTo(0.8, 2);
    await expect(
      card.getByRole("heading", { name: "Real-world example" }),
    ).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("datacenter-card.png") });
    await page.keyboard.press("Escape");
    await expect(card).toHaveCount(0);
    await expect(power).toBeFocused();
    const cooling = callouts.getByRole("button", { name: /^Cooling/ });
    await cooling.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("heading", { name: "Cooling and heat rejection" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(cooling).toBeFocused();
    const generator = callouts.getByRole("button", {
      name: /^Backup generator/,
    });
    await generator.click();
    await expect(
      page.getByRole("heading", { name: "Backup generation", exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Close explanation" }).click();
    await page.getByRole("button", { name: "Follow the heat" }).click();
    await expect(page.getByText("Step 1 of 3")).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("datacenter.png") });

    if (theme === "light") {
      await canvas.dispatchEvent("webglcontextlost");
      await expect(
        page.getByText("3D is unavailable.", { exact: false }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Datacenter", exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Next", exact: true }),
      ).toBeEnabled();
    }
  });
}

test("uses one layer menu and previews the 3D layer on keyboard focus", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const lesson = page.getByRole("region", { name: "Contextual explanation" });
  await expect(lesson).toHaveCount(0);
  const diagram = page.getByRole("group", { name: "Factory diagram layers" });
  const graphic = diagram.getByRole("button", {
    name: "Workloads",
    exact: true,
  });
  const workloads = page
    .getByRole("navigation", { name: "Factory layers" })
    .getByRole("button", { name: "Workloads", exact: true });
  await expect(graphic).toBeVisible();
  await workloads.focus();
  await expect(graphic.locator("..")).toHaveAttribute("data-preview", "true");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Workloads", exact: true }),
  ).toBeVisible();
});
