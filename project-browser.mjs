import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const live = await b.newPage({ viewport: { width: 390, height: 844 } });
  await live.clock.install();
  await live.goto("http://localhost:4173");
  await live.getByRole("button", { name: "العب", exact: true }).click();
  await live.getByRole("button", { name: "المشاريع", exact: true }).click();
  assert(await live.locator('[data-plan="0"] button').first().isDisabled());
  await live.locator('[data-plan="0"]').getByText(/ينقصك/).waitFor();
  await live.addInitScript(() => {
    const key = "orkeit.souq.v1",
      g = JSON.parse(localStorage.getItem(key));
    g.cash = 50000;
    localStorage.setItem(key, JSON.stringify(g));
  });
  await live.reload();
  await live.getByText(/أكمل/).click();
  await live.getByRole("button", { name: "المشاريع", exact: true }).click();
  await live.locator('[data-plan="0"] .siteActions button').first().click();
  const saved = () =>
    live.evaluate(() => JSON.parse(localStorage.getItem("orkeit.souq.v1")));
  for (let i = 1; i <= 5; i++) {
    await live.clock.fastForward(60100);
    await live.waitForTimeout(100);
    assert.equal((await saved()).stock[0], i === 5 ? 1 : 0);
  }
  await live.getByRole("button", { name: "المهام", exact: true }).click();
  await live.locator("article").first().getByRole("button").click();
  assert((await saved()).production.prizes[0]);
  await live.close();
  console.log("live minute timer passed");
  for (const width of [390, 320, 430]) {
    const p = await b.newPage({
      viewport: { width, height: width === 320 ? 568 : 844 },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e);
      console.log(e);
    });
    p.setDefaultTimeout(6000);
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).click();
    const get = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("orkeit.souq.v1")));
    const save = async (game) => {
      await p.addInitScript((g) => {
        if (!sessionStorage.getItem("seed" + g.version)) {
          localStorage.setItem("orkeit.souq.v1", JSON.stringify(g));
          sessionStorage.setItem("seed" + g.version, "1");
        }
      }, game);
      await p.reload();
    };
    const shot = async (name) => {
      await p.waitForTimeout(180);
      if (width === 390) await p.screenshot({ path: "shots/" + name + ".png" });
      const problems = await p.evaluate(() =>
        [
          ...document.querySelectorAll(
            ".site,nav,nav button,.site button,article",
          ),
        ]
          .filter((e) => e.scrollWidth > e.clientWidth + 2)
          .map((e) => e.innerText),
      );
      assert.deepEqual(problems, []);
    };
    await p.goto("http://localhost:4173");
    await click("العب");
    const old = await get();
    old.version = 1;
    delete old.production;
    old.xp = 22;
    old.day = 6;
    old.cash = 500000;
    for (const key of ["stock", "prices", "value", "sell"])
      old[key].length = 18;
    await save(old);
    await p.getByText(/أكمل/).click();
    assert.equal((await get()).version, 3);
    await click("المشاريع");
    const build = (k) =>
      p
        .locator('[data-plan="' + k + '"] .siteActions button')
        .first()
        .click();
    await build(0);
    await build(0);
    await build(1);
    await p.locator('[data-plan="1"] .gold').click();
    await click("مشاريع صناعية");
    await build(16);
    await build(17);
    await shot("construction");
    const state = await get();
    assert.equal(state.production.sites[0].units.length, 2);
    const delta = 35 * 60000 + 20000;
    state.production.clock -= delta;
    for (const s of state.production.sites)
      if (s.job) {
        s.job.start -= delta;
        s.job.end -= delta;
      }
    await save(state);
    await p.waitForSelector(".summary");
    await shot("away");
    await click("تمام");
    await p.getByText(/أكمل/).click();
    await click("المشاريع");
    await shot("projects");
    await click("مشاريع صناعية");
    await shot("factories");
    await click("المخزن");
    await shot("warehouse");
    const g = await get();
    assert.equal(g.stock[0], 14);
    assert.equal(g.stock[18], 1);
    assert.equal(g.stock[6], 6);
    await p.locator("article").first().locator(":scope > button").click();
    await click("الدكان");
    await click("افتح الدكان");
    assert.equal((await get()).id, 18);
    await shot("tahini-sale");
    await p.locator(".item").first().click();
    if ((await get()).deal) await p.locator(".choices button").first().click();
    assert.equal((await get()).stock[18], 0);
    assert((await get()).d.sales > 0);
    assert.deepEqual(errors, []);
    console.log("projects passed", width);
    await p.close();
  }
} finally {
  await b.close();
}
