import { expect, test } from "@playwright/test";

const MOCK_ANSWER = {
  answer: {
    claims: [
      {
        text: "Savepoints records decisions in Notion.",
        attribution: "evidence_supported",
        citations: [
          {
            evidence_id: "E1",
            unit_id: "u1",
            source_label: "Savepoints case study",
            source_url: "https://michaeltruong.ai/projects/savepoints",
          },
        ],
      },
    ],
    answer_text: "Savepoints records decisions in Notion.",
    citations: [
      {
        evidence_id: "E1",
        unit_id: "u1",
        source_label: "Savepoints case study",
        source_url: "https://michaeltruong.ai/projects/savepoints",
      },
    ],
    support_level: "full",
    abstained: false,
  },
  usage: {
    model: "gpt-test",
    prompt_tokens: 10,
    completion_tokens: 5,
    total_tokens: 15,
  },
};

test.describe("PR #188 functional verification (mocked generate)", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("**/api/assistant/generate", async (route) => {
      const postData = route.request().postDataJSON() as { question?: string };
      const question = postData.question ?? "";

      if (question.includes("FAIL")) {
        await route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({
            error: { code: "unavailable", message: "Simulated failure." },
          }),
        });
        return;
      }

      await new Promise((resolve) => setTimeout(resolve, 800));
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(MOCK_ANSWER),
      });
    });
  });

  test("stateless POST, single-flight, clear, cancel, error parity @ desktop", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });

    const posts: string[] = [];
    page.on("request", (request) => {
      if (
        request.method() === "POST" &&
        request.url().includes("/api/assistant/generate")
      ) {
        posts.push(request.postData() ?? "");
      }
    });

    await page.goto("/assistant");

    const composer = page.getByLabel("Your question");
    await expect(page.getByLabel("Your question")).toBeVisible();

    await composer.fill("What is Savepoints?");
    await composer.press("Enter");
    await composer.fill("Second should not send");
    await expect(page.getByRole("button", { name: "Cancel" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Send" })).toHaveCount(0);

    await expect(
      page.locator(".assistant-message--assistant").first(),
    ).toContainText("Savepoints records decisions", { timeout: 15_000 });

    expect(posts).toHaveLength(1);
    expect(JSON.parse(posts[0] ?? "{}")).toEqual({
      question: "What is Savepoints?",
    });

    await composer.fill("Turn two question");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.locator(".assistant-message--assistant")).toHaveCount(2);
    expect(posts).toHaveLength(2);
    expect(JSON.parse(posts[1] ?? "{}")).toEqual({
      question: "Turn two question",
    });
    expect(posts[1]).not.toContain("What is Savepoints");

    await page.getByRole("button", { name: "Clear conversation" }).click();
    await expect(page.getByText("What is Savepoints?")).toHaveCount(0);

    await composer.fill("After clear");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(
      page.locator(".assistant-message--assistant").first(),
    ).toContainText("Savepoints records decisions", { timeout: 15_000 });

    await composer.fill("FAIL please");
    await page.getByRole("button", { name: "Send" }).click();
    const errorTurn = page.locator(".assistant-message--assistant").last();
    await expect(errorTurn.getByText("Something went wrong")).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("FAIL please")).toBeVisible();
    await expect(errorTurn.locator(".assistant-usage")).toHaveCount(0);

    await composer.fill("Recovered question");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(
      page.locator(".assistant-message--assistant").last(),
    ).toContainText("Savepoints records decisions", { timeout: 15_000 });

    expect(pageErrors).toEqual([]);
  });

  test("in-flight clear and cancel @ mobile width", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });
    await page.setViewportSize({ width: 375, height: 812 });
    const posts: string[] = [];
    page.on("request", (request) => {
      if (
        request.method() === "POST" &&
        request.url().includes("/api/assistant/generate")
      ) {
        posts.push(request.postData() ?? "");
      }
    });

    await page.goto("/assistant");
    const composer = page.getByLabel("Your question");
    await composer.fill("Slow turn");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByText("Searching evidence")).toBeVisible();

    await page.getByRole("button", { name: "Clear conversation" }).click();
    await expect(page.getByText("Slow turn")).toHaveCount(0);
    await page.waitForTimeout(1_200);
    await expect(page.locator(".assistant-message--assistant")).toHaveCount(0);

    await composer.fill("Fresh after clear");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByText("Searching evidence")).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();

    await composer.fill("After cancel");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(
      page.locator(".assistant-message--assistant").last(),
    ).toContainText("Savepoints records decisions", { timeout: 20_000 });

    const bodies = posts.map(
      (body) => JSON.parse(body) as { question: string },
    );
    expect(
      bodies.every((body) => Object.keys(body).join() === "question"),
    ).toBe(true);
    expect(bodies.map((body) => body.question)).toContain("Fresh after clear");
    expect(bodies.map((body) => body.question)).toContain("After cancel");
    expect(pageErrors).toEqual([]);
  });
});
