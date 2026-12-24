import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  await Promise.all(
    [
      [390, 844],
      [320, 568],
      [430, 932],
    ].map(async ([width, height]) => {
      const context = await browser.newContext({
        viewport: { width, height },
        isMobile: true,
        hasTouch: true,
      });
      await context.addInitScript(() => {
        let seed = 99;
        Math.random = () =>
          (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      });
      let p = await context.newPage();
      const errors = [];
      function watch() {
        p.on("pageerror", (e) => errors.push(e));
        p.setDefaultTimeout(30000);
      }
      watch();
      const url = "http://localhost:4173";
      const shot = async (name) => {
        await p.waitForTimeout(350);
        if (width === 390)
          await p.screenshot({ path: "shots/" + name + ".png" });
        const issues = await p.evaluate(() =>
          [...document.querySelectorAll("button,article,main")]
            .filter(
              (e) =>
                e.scrollWidth > e.clientWidth + 2 ||
                e.getBoundingClientRect().right > innerWidth + 1,
            )
            .map((x) => x.innerText),
        );
        assert.deepEqual(issues, []);
      };
      const click = (t) =>
        p.getByRole("button", { name: t, exact: true }).click();
      const state = () =>
        p.evaluate(() => JSON.parse(localStorage.getItem("orkeit.souq.v1")));
      p.on("requestfailed", (r) => console.log(r.url(), r.failure()));
      await p.goto(url);
      await p.waitForSelector("h1");
      await shot("menu");
      await click("العب");
      await shot("market");
      for (const j of [0, 1])
        for (let k = 0; k < 2; k++)
          await p.locator("article button").nth(j).click();
      if (width === 430) await p.locator("article button").nth(2).click();
      await click("المخزن");
      for (const j of [0, 1])
        await p.locator("article button:last-child").nth(j).click();
      await p.locator(".price button").first().click();
      assert.equal((await state()).sell[0], 80);
      await p.locator(".price button").nth(1).click();
      assert.equal((await state()).sell[0], 85);
      await click("الترقيات");
      await shot("upgrades");
      await p.locator("article button").nth(4).click();
      await click("المهام");
      await p
        .locator("article")
        .filter({ hasText: "هدية الدخول" })
        .getByRole("button")
        .click();
      assert.equal((await state()).cash, width === 430 ? 2820 : 3350);
      await click("الدكان");
      await click("افتح الدكان");
      await shot("shop");
      await p.locator(".item").first().click();
      await p.locator(".wide").click();
      await p.waitForSelector(".customer");
      await p
        .locator(".item")
        .nth((await state()).id)
        .click();
      await shot("deal");
      await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
      const old = await state();
      await p.close();
      await context.setOffline(true);
      p = await context.newPage();
      watch();
      p.on("requestfailed", (r) => console.log(r.url(), r.failure()));
      await p.goto(url);
      console.log(await p.title(), errors);
      await p.getByText(/أكمل/).click();
      assert.equal((await state()).cash, old.cash);
      assert((await state()).deal);
      for (let k = 1; k < 8; k++) {
        if (k === 5) {
          await p.waitForSelector(".inspection .choices");
          await shot("official");
          if (width === 390) {
            await click("أرفض");
            await shot("scale");
            await p.locator(".inspection .wide").click();
          } else await p.locator(".inspection button").first().click();
          assert.equal(
            (await state()).d.expense,
            width === 390 ? (await state()).scalePrice : 100,
          );
        }
        await p.waitForSelector(".customer");
        if (k === 2) await shot("basket");
        if (k === 3) {
          await shot("special");
          assert(![0, 1].includes((await state()).id));
          if (width === 430) await p.locator(".special .wide").click();
          else await p.locator(".special .choices button").first().click();
        } else if (!(await state()).deal)
          await p
            .locator(".item")
            .nth((await state()).id)
            .click();
        const cur = await state();
        if (cur.phase === "open" && cur.extra >= 0 && !cur.deal)
          await p.locator(".item").nth(cur.extra).click();
        if ((await state()).credit) {
          await shot("credit");
          await p
            .locator(".credit button")
            .nth(width === 320 ? 1 : 0)
            .click();
        }
        if ((await state()).deal && (await state()).phase === "open")
          await p.locator(".choices button").first().click();
      }
      await p.waitForSelector(".bill");
      await shot("report");
      assert.equal((await state()).d.happy, width === 320 ? 7 : 8);
      await click("ابدأ اليوم التالي");
      assert.equal((await state()).day, 2);
      const morning = await state();
      assert.equal(morning.debts.length, width === 320 ? 0 : 1);
      await p.locator("article button").first().click();
      await click("الدكان");
      const before = (await state()).cash;
      await click("افتح الدكان");
      if (width !== 320) {
        await shot("repay");
        await p.getByText(/^استلم /).click();
        assert.equal((await state()).cash, before + morning.debts[0].amount);
        assert.equal((await state()).d.sales, 0);
      }
      assert.equal((await state()).person, 8);
      await shot("newcomer");
      assert.deepEqual(errors, []);
      console.log(width, "offline resume, day one passed");
      await context.close();
    }),
  );
} finally {
  await browser.close();
}
