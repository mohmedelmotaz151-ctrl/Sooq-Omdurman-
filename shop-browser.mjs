import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const width of [390, 320, 430]) {
    const p = await b.newPage({
      viewport: { width, height: width === 320 ? 568 : 844 },
      isMobile: true,
      hasTouch: true,
    });
    p.setDefaultTimeout(4500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.clock.install();
    await p.goto("http://localhost:4173");
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).click();
    const read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("orkeit.souq.v1")));
    await click("العب");
    const seed = await read();
    const load = async (g) => {
      await p.evaluate(
        (x) => sessionStorage.setItem("seed", JSON.stringify(x)),
        g,
      );
      await p.reload();
      await p.getByText(/أكمل/).click();
    };
    await p.addInitScript(() => {
      if (sessionStorage.seed) {
        localStorage["orkeit.souq.v1"] = sessionStorage.seed;
        delete sessionStorage.seed;
      }
    });
    const shot = async (name) => {
      await p.waitForTimeout(200);
      if (width === 390) await p.screenshot({ path: "shots/" + name + ".png" });
      assert.deepEqual(
        await p.evaluate(() =>
          Array.from(
            document.querySelectorAll(
              ".rack,article,main,.storeTop,.counter,.sign,button",
            ),
          )
            .filter(
              (e) =>
                e.scrollWidth > e.clientWidth + 2 ||
                e.getBoundingClientRect().right > innerWidth + 1,
            )
            .map((e) => e.innerText.slice(0, 40)),
        ),
        [],
      );
    };
    seed.day = 8;
    seed.cash = 12750;
    seed.xp = 15;
    seed.shelf = [0, 1];
    seed.stock.fill(12);
    await load(seed);
    await click("الترقيات");
    await shot("development");
    await p.locator(".upgradeCard button").first().click();
    await p.locator(".nextStore button").first().click();
    await shot("expanding");
    assert((await read()).expanding);
    await click("الدكان");
    await click("افتح الدكان");
    assert.equal((await read()).phase, "open");
    await p.clock.fastForward(601000);
    assert.equal((await read()).shop, 2);
    for (let shop = 1; shop <= 5; shop++) {
      const g = {
        ...seed,
        shop,
        day: shop * 4,
        shelf: Array.from({ length: 2 * shop }, (_, i) => i),
        cash: 12500 * shop,
      };
      await load(g);
      await shot("shop-level-" + shop);
      if (shop === 5) {
        await click("الترقيات");
        await p.locator(".upgradeCard").last().scrollIntoViewIfNeeded();
        await shot("equipment");
        await click("الدكان");
        await click("افتح الدكان");
        await shot("large-shop-sale");
      }
    }
    assert.deepEqual(errors, []);
    console.log(width, "shop UI passed");
    await p.close();
  }
} finally {
  await b.close();
}
