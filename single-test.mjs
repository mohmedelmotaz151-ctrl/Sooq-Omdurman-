import { chromium } from "playwright";
import assert from "node:assert/strict";
let b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  let p = await b.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e));
  await p.route("**/*", (r) =>
    r.request().isNavigationRequest()
      ? r.fulfill({ path: "Souq-Omdurman.html", contentType: "text/html" })
      : r.abort(),
  );
  await p.context().setOffline(true);
  await p.goto("http://localhost/Souq-Omdurman.html");
  await p.getByText("العب", { exact: true }).click();
  await p.waitForSelector("article");
  await p.reload();
  await p.getByText(/أكمل/).click();
  assert.equal(await p.locator("h2").innerText(), "سوق الجملة");
  assert.deepEqual(errors, []);
  console.log("single file offline OK");
} finally {
  await b.close();
}
