import { expect, test } from "@playwright/test";

const layers = [
  {
    title: "Networking and storage",
    count: 6,
    lesson: "InfiniBand",
    flow: "Trace a data read",
  },
  {
    title: "Compute",
    count: 5,
    lesson: "Server management",
    flow: "Trace parallel work",
  },
  {
    title: "Software stack",
    count: 8,
    lesson: "Slurm",
    flow: "Trace a workload",
  },
  {
    title: "Workloads",
    count: 3,
    lesson: "Fine-tuning",
    flow: "Trace how a model is used",
  },
];

test("opens the full layer scenes, their component lessons and every flow", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Factory layers" });
  for (const layer of layers) {
    await navigation
      .getByRole("button", { name: layer.title, exact: true })
      .click();
    const scene = page.getByRole("group", {
      name: layer.title + " scene labels",
    });
    await expect(scene.getByRole("button")).toHaveCount(layer.count);
    const label = scene.getByRole("button", {
      name: layer.lesson,
      exact: true,
    });
    await label.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("heading", { name: layer.lesson, exact: true }),
    ).toBeVisible();
    const lesson = page.getByRole("dialog", {
      name: layer.lesson,
      exact: true,
    });
    await expect(
      lesson.getByRole("heading", { name: "Real-world example" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(label).toBeFocused();
    await expect(
      page.getByRole("region", { name: "Contextual explanation" }),
    ).toHaveCount(0);
    await page.getByRole("button", { name: layer.flow }).click();
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(page.getByText("Step 2 of", { exact: false })).toBeVisible();
    await page.getByRole("button", { name: "Close flow" }).click();
    await expect(
      page.getByText("Step 2 of", { exact: false }),
    ).not.toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath(layer.title.replaceAll(" ", "-") + ".png"),
    });
  }
  await navigation
    .getByRole("button", { name: "Operations", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Operations", exact: true }),
  ).toBeVisible();
});

test("explores Operations teams, processes, tools and a cross-layer handoff", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Factory layers" });
  await navigation
    .getByRole("button", { name: "Operations", exact: true })
    .click();
  const scene = page.getByRole("group", { name: "Operations scene labels" });
  const groups = page.getByRole("group", { name: "Explore Operations" });
  await expect(scene.getByRole("button")).toHaveCount(7);
  await scene.getByRole("button", { name: /^Facilities$/ }).click();
  await expect(
    page.getByRole("heading", { name: "Facilities", exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("operations-teams.png") });

  await page.keyboard.press("Escape");
  await groups.getByRole("button", { name: "Processes" }).click();
  await expect(scene.getByRole("button")).toHaveCount(4);
  await scene.getByRole("button", { name: /Incident response/ }).click();
  await expect(
    page.getByRole("heading", { name: "Incident response and escalation" }),
  ).toBeVisible();

  await page.keyboard.press("Escape");
  await groups.getByRole("button", { name: "Tools" }).click();
  await expect(scene.getByRole("button")).toHaveCount(5);
  await scene.getByRole("button", { name: "Dashboards", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Dashboards", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Trace a team handoff" }).click();
  await expect(groups.getByRole("button", { name: "Teams" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(
    page.getByText("Reliability asks platform engineering", { exact: false }),
  ).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("operations-handoff.png"),
  });
  await scene.getByRole("button", { name: /^Platform team/ }).click();
  await page.getByRole("button", { name: "GPU servers", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "GPU servers", exact: true }),
  ).toBeVisible();
  await expect(
    navigation.getByRole("button", { name: "Compute", exact: true }),
  ).toHaveAttribute("aria-current", "location");
});
